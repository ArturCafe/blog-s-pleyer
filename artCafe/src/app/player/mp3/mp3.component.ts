import { Component, OnInit, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { NgClass, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { SideboardService } from '../../services/sideboard/sideboard.service';
import { SideboardComponent } from './sideboard/sideboard.component';
import { AuthuserService } from '../../services/auth/authuser.service';
import { AudioService } from '../../services/audio/auduioservice/audio.service';
import { Mp3Service } from '../../services/audio/mp3/mp3.service';

@Component({
  selector: 'app-mp3',
  standalone: true,
  imports: [NgClass, SideboardComponent, CommonModule, FormsModule],
  templateUrl: './mp3.component.html',
  styleUrl: './mp3.component.css'
})
export class Mp3Component implements OnInit {
   isSidebarVisible: boolean = false;
  isSideBarToogleVisible: boolean = true;
  isSmallScreen: boolean = false;
  isSidebarHidden: boolean = false;
  loading: boolean = true;

  handleSubmit: any;
  user: any = "";

  // Параметры аудиоплеера
  title = 'music-player';
  private readonly serverUrl = environment.urlA;
  state: any;
  currentFile = {
    index: 0
  };
  files: any[] = [];
  index = 0;
  apiUrl: any;

  // ДОБАВЛЕНО: Переменная для хранения ID текущей категории фильтрации
  selectedCategoryId: string = '';

  // Координаты для отслеживания свайпа
  private touchStartX: number = 0;
  private touchStartY: number = 0;

  constructor(
    private router: Router,
    public authService: AuthuserService,
    private sideboardService: SideboardService,
    private mp3Service: Mp3Service,
    private apiService: AudioService 
  ) { }

  ngOnInit(): void {
    // Подписка на видимость боковой панели
   
  
    // Получение текущего пользователя
    this.user = this.authService.getUser();
    if (!this.user) {
      console.log('No user found or token expired');
    }

    // Инициализация адаптивности
    this.checkScreenSize();

    // Инициализация данных аудиоплеера
    this.initAudioPlayer();
  }

  // --- ЛОГИКА ИНТЕРФЕЙСА И ЖЕСТОВ ---

  onTouchStart(event: TouchEvent): void {
    if (!this.isSmallScreen) return; 
    
    // Использован event.touches[0] для фиксации старта касания
    this.touchStartX = event.touches[0].clientX;
    this.touchStartY = event.touches[0].clientY;
  }

  onTouchEnd(event: TouchEvent): void {
    if (!this.isSmallScreen) return;

    // ИСПРАВЛЕНО: Для touchend безопаснее использовать changedTouches[0]
    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;

    const diffX = touchEndX - this.touchStartX;
    const diffY = Math.abs(touchEndY - this.touchStartY);

    // ПРОВЕРКА НА ОТКРЫТИЕ (Свайп слева направо)
    if (this.touchStartX < 60 && diffX > 50 && diffY < 40) {
      this.isSidebarVisible = true;
    }

    // ПРОВЕРКА НА ЗАКРЫТИЕ (Свайп справа налево)
    if (this.isSidebarVisible && diffX < -50 && diffY < 40) {
      this.isSidebarVisible = false;
    }
  }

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

  // ДОБАВЛЕНО: Метод-слушатель клика по категории в сайдбаре
  onCategoryChanged(category: any): void {
    // Сохраняем ID категории (если придет пустой объект, сбросит фильтр на "Все треки")
    this.selectedCategoryId = category?._id || '';
    
    // Автоматически закрываем шторку сайдбара на телефонах, чтобы юзер сразу увидел плеер
    if (this.isSmallScreen) {
      this.isSidebarVisible = false;
    }

    // Останавливаем старый трек перед загрузкой нового списка, чтобы музыка не накладывалась
    this.stop();

    // Сбрасываем текущие индексы воспроизведения на начало плейлиста
    this.index = 0;
    this.currentFile.index = 0;

    // Загружаем отфильтрованные треки
    this.loadAudioTracks();
  }

  // --- ЛОГИКА ПЛЕЕРА ---

  private initAudioPlayer(): void {
    // Первая загрузка треков при открытии страницы
    this.loadAudioTracks();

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

  // ДОБАВЛЕНО: Вынесенный изолированный метод загрузки данных с учетом выбранной категории
  private loadAudioTracks(): void {
    const initialPage = 1;
    const initialLimit = 100;

    this.loading = true;
    
    // ИСПРАВЛЕНО: Теперь передаем третий параметр this.selectedCategoryId в метод getAll вашего сервиса
    this.apiService.getAll(initialPage, initialLimit, this.selectedCategoryId).subscribe({
      next: (data: any) => {
        this.files = data && data.audios ? data.audios : [];
        console.log('Загруженные файлы в плеере:', this.files);
        
        if (this.files.length > 0) {
          this.currentFile.index = this.index;
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Ошибка при инициализации плеера:', error);
        this.loading = false;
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