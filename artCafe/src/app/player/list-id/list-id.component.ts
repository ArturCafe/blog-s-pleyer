import { Component, HostListener, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AudioService } from '../../services/audio/auduioservice/audio.service';
import { Mp3Service } from '../../services/audio/mp3/mp3.service';
import { AuthuserService } from '../../services/auth/authuser.service';
import { SideboardService } from '../../services/sideboard/sideboard.service';
import { NgClass, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SideboardComponent } from './sideboard/sideboard.component';

@Component({
  selector: 'app-list-id',
  standalone: true, // Гарантируем корректность сборки в Angular 17+
  imports: [NgClass, SideboardComponent, CommonModule, FormsModule],
  templateUrl: './list-id.component.html',
  styleUrl: './list-id.component.css'
})
export class ListIdComponent implements OnInit {
  isSidebarVisible: boolean = false;
  isSideBarToogleVisible: boolean = true;
  isSmallScreen: boolean = false;
  isSidebarHidden: boolean = false;
  loading: boolean = true;

  user: any = "";
  playlistId: string | null = null;
  audioList: any = null; // Сюда запишется имя и метаданные плейлиста
  
  // Параметры аудиоплеера
  title = 'music-player';
  private readonly serverUrl = environment.urlA;
  state: any;
  currentFile = {
    index: 0
  };
  files: any[] = []; // Сюда запишутся сами треки из плейлиста
  index = 0;

  constructor(
    private route: ActivatedRoute,
    public authService: AuthuserService,
    private sideboardService: SideboardService,
    private mp3Service: Mp3Service,
    private apiService: AudioService 
  ) { }

  ngOnInit(): void {
    // 1. Получаем ID из параметров роута
    this.playlistId = this.route.snapshot.paramMap.get('id');
    

  
    // Получение текущего пользователя
    this.user = this.authService.getUser();
    if (!this.user) {
      console.log('No user found or token expired');
    }

    this.checkScreenSize();

    // 2. Запускаем инициализацию плеера на основе полученного ID
    if (this.playlistId) {
      this.initAudioPlayer(this.playlistId);
    } else {
      console.error('No playlist ID provided in URL');
      this.loading = false;
    }
  }

  // --- ЛОГИКА ИНТЕРФЕЙСА ---

  toggleSidebar(): void {
    this.isSidebarVisible = !this.isSidebarVisible;
  }

  @HostListener('window:resize', [])
  onResize(): void {
    this.checkScreenSize();
  }

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    const scrollY = window.scrollY || window.pageYOffset;
    this.isSidebarHidden = scrollY > 200;
  }

  checkScreenSize(): void {
    this.isSmallScreen = window.innerWidth < 768;
    if (!this.isSmallScreen) {
      this.isSidebarVisible = true;
    }
  }

  // --- ЛОГИКА ПЛЕЕРА ---

  // ИСПРАВЛЕНО: Теперь метод принимает playlistId вместо лимитов пагинации
  private initAudioPlayer(id: string): void {
    this.loading = true;

    // ИСПРАВЛЕНО: Передаем ID плейлиста в ваш сервис
    this.apiService.getListId(id).subscribe({
      next: (res: any) => {
        // Сохраняем общие данные плейлиста (имя, автор и т.д.)
        this.audioList = res?.audioList;
        
        // ИСПРАВЛЕНО: Извлекаем массив треков из вложенного поля list
        this.files = res?.audioList?.list || [];
        console.log('Загруженные треки текущего плейлиста:', this.files);
        
        if (this.files.length > 0) {
          this.currentFile.index = this.index;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Ошибка при загрузке треков плейлиста:', error);
        this.loading = false;
      }
    });

    // Отслеживание физического состояния звука из Mp3Service
    this.mp3Service.getState().subscribe(data => {
      this.state = data;
    });

    // Отслеживание изменения индексов через встроенный Subject в AudioService
    this.apiService.getPlayerIndex().subscribe(index => {
      this.index = index;
      this.currentFile.index = index;
      if (this.files && this.files.length > 0 && this.index < this.files.length) {
        this.loadData(this.files[index]);
      }
    });
  }

  isFirstPlaying(): boolean {
    return this.index === 0;
  }

  isLastPlaying(): boolean {
    if (!this.files || this.files.length === 0) return true;
    return this.index === this.files.length - 1;
  }

  openFile(file: any, index: number): void {
    this.index = index;
    this.currentFile.index = index;
    
    const fullTrackUrl = this.buildFullUrl(file.audioUrl);
    this.apiService.add(fullTrackUrl, index);
  }

  loadData(file: any): void {
    if (!file || !file.audioUrl) return;
    const fullTrackUrl = this.buildFullUrl(file.audioUrl);

    this.mp3Service.playStream(fullTrackUrl).subscribe((ev: any) => {
      if (ev && ev.type === 'ended') {
        this.mp3Service.endPlay();
        if (!this.isLastPlaying()) {
          this.next();
        } else {
          this.currentFile.index = 0;
          this.index = 0;
          this.apiService.addIndex(0);
        }
      }
    });
  }

  private buildFullUrl(audioUrl: string): string {
    if (!audioUrl || audioUrl === 'undefined') return '';
    return audioUrl.startsWith('http') 
      ? audioUrl 
      : `${this.serverUrl}/uploads/audios/${audioUrl}`;
  }

  onVolumeChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = parseFloat(input.value);

    if (typeof (this.mp3Service as any).setVolume === 'function') {
      (this.mp3Service as any).setVolume(value);
    } else {
      const svc = this.mp3Service as any;
      const nativeAudio = svc.audio || svc.audioInstance || svc.player || svc.audioObj;
      
      if (nativeAudio) {
        nativeAudio.volume = value;
        if (svc.state) {
          svc.state.volume = value;
          svc.stateChange?.next(svc.state);
        }
      }
    }
  }

  onSliderChangeEnd(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = parseInt(input.value, 10);
    this.mp3Service.seekTo(value);
  }

  play(): void {
    if (!this.state || !this.state.canplay) {
      if (this.files && this.files.length > 0) {
        this.loadData(this.files[this.index]);
      }
    } else {
      this.mp3Service.play();
    }
  }

  pause(): void {
    this.mp3Service.pause();
  }

  stop(): void {
    this.mp3Service.stop();
  }

  previous(): void {
    if (this.index > 0) {
      const newIndex = this.index - 1;
      this.apiService.addIndex(newIndex);
    }
  }

  next(): void {
    if (!this.isLastPlaying()) {
      const newIndex = this.index + 1;
      this.apiService.addIndex(newIndex);
    }
  }
}
