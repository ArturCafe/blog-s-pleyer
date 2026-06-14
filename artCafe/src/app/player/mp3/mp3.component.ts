import { Component, OnInit, HostListener } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { environment } from '../../../environments/environment';
import { SideboardService } from '../../services/sideboard/sideboard.service';
import { SideboardComponent } from './sideboard/sideboard.component';
import { AuthuserService } from '../../services/auth/authuser.service';
import { AudioService } from '../../services/audio/auduioservice/audio.service';
import { Mp3Service } from '../../services/audio/mp3/mp3.service';

@Component({
  selector: 'app-mp3',
  standalone: true,
  imports: [ SideboardComponent, CommonModule, RouterLink],
  templateUrl: './mp3.component.html',
  styleUrl: './mp3.component.css'
})
export class Mp3Component implements OnInit {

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
  selectedAudioIds: string[] = [];
  api: string = environment.urlA; 

  title = 'music-player';
  private readonly serverUrl = environment.urlA;
  state: any;
  currentFile = {
    index: 0
  };
  files: any[] = [];
  index = 0;
  apiUrl: any;
  currentPage: number = 1;
  limit: number = 20; 
  lists: any;
  toastr: any;
  
  selectedCategoryId: string = '';

  
  private touchStartX: number = 0;
  private touchStartY: number = 0;

  constructor(

    public authService: AuthuserService,
    private sideboardService: SideboardService,
      private audioService: AudioService,
  ) { }

  ngOnInit(): void {
   
     this.loadLists();
  
  
    this.user = this.authService.getUser();
    if (!this.user) {
      console.log('No user found or token expired');
    }


    this.checkScreenSize();

  }

 

 loadLists() {
    this.audioService.getList().subscribe({
      next: (res: any) => {
        
        this.lists = res?.audioslist || [];
        console.log(this.lists);
        
      },
      error: (err) => {
        console.error('Error loading lists:', err);
        this.toastr.error('Failed to load lists.');
      }
    });
  }
 


  openEdit(): void {
    this.visible = true;
  }

  closeModal(): void {
    this.visible = false;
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

}