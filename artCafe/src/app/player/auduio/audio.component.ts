import { CommonModule } from '@angular/common';
// ИСПРАВЛЕНО: Добавлены ElementRef и ViewChild
import { Component, HostListener, OnInit, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Audio } from '../../models/audio';
import { AudioService } from '../../services/audio/auduioservice/audio.service';
import { AuthuserService } from '../../services/auth/authuser.service';
import { Audios } from '../../models/audios';
import { SideboardComponent } from '../mp3/sideboard/sideboard.component';
import { CategoryaudiService } from '../../services/categoryA/categoryaudi.service';

@Component({
  selector: 'app-audio',
  standalone: true,
  imports: [SideboardComponent, CommonModule, FormsModule],
  templateUrl: './audio.component.html',
  styleUrl: './audio.component.css'
})
export class AudioComponent implements OnInit {

  // ИСПРАВЛЕНО: Получаем доступ к инпуту из шаблона
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  name = '';
  description = '';
  category = '';
  audio: FileList | null = null; 
  loading = false;
  categories = [];
  audios: Audios[] = [];
  isSidebarVisible = false;
  isMobile = false;
  user: any;
  detectedFileName: string = ''; 
  updatedName = '';
  selected: Audio | null = null;
  visible = false;
  successShow: boolean = false;
  currentPage: number = 1;
  limit: number = 20; 

  constructor(
    private audioService: AudioService,
    private categoryService: CategoryaudiService,
    private authService: AuthuserService,
    private toastr: ToastrService,
    private router: Router
  ) {}

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.isMobile = window.innerWidth < 768;
  }

  ngOnInit(): void {
    this.isMobile = window.innerWidth < 768;
    this.loadCategories();
    this.loadAudioes();

    const userPayload = this.authService.getUser();
    if (userPayload) {
      this.user = userPayload;
    } else {
      this.toastr.warning('Session expired. Please login again.');
      this.router.navigate(['/login']);
    }
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => this.categories = data,
      error: () => this.toastr.error('Error loading categories')
    });
  }

  loadAudioes() {
    this.audioService.getAll(this.currentPage, this.limit).subscribe({
      next: (data: any) => {
        this.audios = data && data.audios ? data.audios : [];
      },
      error: (err) => console.error('Error loading audios', err)
    });
  }

  onFileChange(event: any): void {
    const files = event.target.files;
    
    if (files && files.length > 0) {
      this.audio = files; 

      const rawName = files[0].name;
      this.detectedFileName = rawName.replace(/\.mp3$/i, '');

      if (!this.name || !this.name.trim()) {
        this.name = this.detectedFileName;
      }
    }
  }

  createPost(): void {
    if (!this.category || !this.audio || (this.audio instanceof FileList && this.audio.length === 0)) {
      this.toastr.warning('Please select a category and an audio file.');
      return;
    }

    if (!this.user?._id) {
      this.toastr.error('User information missing.');
      return;
    }

    this.loading = true;
    const formData = new FormData();

    const fileList = Array.from(this.audio) as File[];
    
    fileList.forEach((file) => {
      formData.append('audio', file);
    });

    const postName = this.name && this.name.trim() ? this.name : this.detectedFileName;
    
    formData.append('name', postName);
    formData.append('description', this.description || '');
    formData.append('category', this.category);
    formData.append('postedBy', this.user._id);

    this.audioService.createAudioPost(formData).subscribe({
      next: () => {
        this.successShow = true;
        this.name = "";
        this.detectedFileName = "";
        this.category = ""; // Сбрасываем выбранную категорию
        this.audio = null; // Обнуляем переменную файлов в TS

        // ИСПРАВЛЕНО: Начисто очищаем сам HTML-инпут на форме
        if (this.fileInput && this.fileInput.nativeElement) {
          this.fileInput.nativeElement.value = '';
        }

        // Обновляем список треков на странице, чтобы сразу увидеть новый
        this.loadAudioes();

        setTimeout(() => {
          this.successShow = false; 
        }, 2000);
      },
      error: (err) => {
        console.error(err);
        this.toastr.error(err.error?.message || 'Something went wrong');
        this.loading = false;
      },
      complete: () => {
        this.loading = false; 
      }
    });
  }

  openEdit(audio: Audio) {
    this.selected = audio; 
    this.updatedName = audio.name;
    this.visible = true;
  }

  toggleSidebar(): void {
    this.isSidebarVisible = !this.isSidebarVisible;
  }
}
