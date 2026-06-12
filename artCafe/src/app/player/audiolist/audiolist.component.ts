
import { Component, OnInit, HostListener } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgClass, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { SideboardService } from '../../services/sideboard/sideboard.service';

import { AuthuserService } from '../../services/auth/authuser.service';
import { AudioService } from '../../services/audio/auduioservice/audio.service';
import { Mp3Service } from '../../services/audio/mp3/mp3.service';
import { SideboardComponent } from "./sideboard/sideboard.component";


@Component({
  selector: 'app-audiolist',
  standalone: true,
  imports: [CommonModule, FormsModule, SideboardComponent,  RouterLink],
  templateUrl: './audiolist.component.html',
  styleUrl: './audiolist.component.css'
})
export class AudiolistComponent  implements OnInit  {


  isSidebarVisible: boolean = false;
  isSideBarToogleVisible: boolean = true;
  isSmallScreen: boolean = false;
  isSidebarHidden: boolean = false;
  loading: boolean = true;
  visible: boolean = true;
  successMessage: string = '';
  errorMessage: string = '';
  isLoading: boolean = false;
  handleSubmit: any;
  user: any = "";
  audios: any[] = [];
  selectedAudioIds: string[] = []; // Сюда будут динамически собираться все ID выбранных аудио

  // Параметры аудиоплеера
  title = 'music-player';
  private readonly serverUrl = environment.urlA;
  api: string = environment.urlA; // ИСПРАВЛЕНО: Теперь картинки [src]="api + audio.coverUrl" будут работать
  state: any;
  currentFile = {
    index: 0
  };
  files: any[] = [];
  index = 0;
  apiUrl: any;
  currentPage: number = 1;
  limit: number = 20; // Сколько треков загрузить
  lists: any;
  toastr: any;


  
  constructor(
    private router: Router,
    private audioService: AudioService,
    public authService: AuthuserService,
    private sideboardService: SideboardService,

    private apiService: AudioService 
  ) { }

  ngOnInit(): void {
    // Подписка на видимость боковой панели
 
     this.loadLists();
  }

 loadLists() {
    this.audioService.getList().subscribe({
      next: (res: any) => {
        // Записываем конкретно массив, а не весь JSON-объект целиком
        this.lists = res?.audioslist || [];
        console.log(this.lists);
        
      },
      error: (err) => {
        console.error('Error loading lists:', err);
        this.toastr.error('Failed to load lists.');
      }
    });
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

 
  




  openEdit(): void {
    this.visible = true;
  }

  closeModal(): void {
    this.visible = false;
  }
}



