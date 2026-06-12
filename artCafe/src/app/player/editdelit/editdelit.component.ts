import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthuserService } from '../../services/auth/authuser.service';
import { Category } from '../../services/data/category';
import { SideboardeditComponent } from "./sideboardedit/sideboardedit.component";

import { Audio } from '../../models/audio';
import { AudioService } from '../../services/audio/auduioservice/audio.service';
import { CategoryaudiService } from '../../services/categoryA/categoryaudi.service';







@Component({
  selector: 'app-editdelit',
  standalone: true,
  imports: [CommonModule, FormsModule, SideboardeditComponent],
  templateUrl: './editdelit.component.html',
  styleUrl: './editdelit.component.css'
})
export class EditdelitComponent implements OnInit {
  value: string = '';
  description = '';
  category = '';
  audio: FileList | null = null; 
  loading = false;
  
  categories: Category[] = [];
  audios:any = [];
  
  isSidebarVisible = false;
  isMobile = false; // Используется в шаблоне как isSmallScreen / isMobile
  
  user: any;
  name: any;
  selectedCategory: Category | null = null;
  updatedName = '';
  selected: any | null = null;
  visible = false;
successMessage: any;
errorMessage: any;
isLoading: any;
users: any;
api: any;
detectedFileName: string = ''; // Сюда сохраним имя файла
  currentPage: number = 1;
limit: number = 20; // Сколько треков загрузить

  // Геттер для совместимости с вашим HTML-шаблоном, где написано isSmallScreen
  get isSmallScreen(): boolean {
    return this.isMobile;
  }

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
      // getAll обычно возвращает объект с сервера, берем из него массив audios
      this.audios = data && data.audios ? data.audios : [];
    },
    error: (err) => console.error('Error loading audios', err)
  });
}


onFileChange(event: any) {
  const files = event.target.files;
  if (files && files.length > 0) {
    this.audios = files; // Сохраняем файлы для отправки
    
    // Берем имя первого выбранного файла
    const rawName = files[0].name; 
    
    // Опционально: очищаем расширение ".mp3" из имени, чтобы было красиво
    this.detectedFileName = rawName.replace(/\.mp3$/i, ''); 
    
    // Если текстовое поле ввода СЕЙЧАС пустое, можно сразу подставить имя файла туда
    if (!this.name || !this.name.trim()) {
      this.name = this.detectedFileName;
    }
  }
}

  onFileChangee(event: any): void {
    const files = event.target.files;
    if (files && files.length > 0) {
      this.audio = files;
    }
  }


  onCategorySelected(category: Category): void {
    this.selectedCategory = category;
    this.loadAudioes();
  }

  // ИСПРАВЛЕНО: Теперь закрывает модальное окно корректно
  closeModal() {
    this.visible = false;
    this.selected = null;
  }


handleUpdate() {
  const audioId = this.selected ? this.selected['_id'] : null;

  if (!audioId) {
    this.toastr.error('Audio ID is missing');
    return;
  }

  // ОПРЕДЕЛЯЕМ ИМЯ ПО СЦЕНАРИЯМ:
  let finalName = '';

  if (this.name && this.name.trim()) {
    // Сценарий 1: Пользователь сам написал имя в инпут
    finalName = this.name.trim();
  } else if (this.detectedFileName) {
    // Сценарий 2: Инпут пустой, но выбран новый файл — берем его имя
    finalName = this.detectedFileName;
  } else if (this.selected && this.selected['name']) {
    // Сценарий 3: Ничего не ввели и файл не меняли — оставляем текущее имя из БД
    finalName = this.selected['name'];
  }

  // Если вообще никакого имени не нашлось, выдаем предупреждение
  if (!finalName) {
    this.toastr.warning('Please enter a name or select an audio file');
    return;
  }

  // Формируем FormData для отправки на бэкенд
  const updateData = new FormData();
  updateData.append('name', finalName);

  // Если пользователь выбрал файлы, добавляем их в FormData
  if (this.audios && this.audios.length > 0) {
    for (let i = 0; i < this.audios.length; i++) {
      updateData.append('audioFile', this.audios[i]);
    }
  }

  this.loading = true; // Включаем спиннер на кнопке

  this.audioService
    .update(audioId, updateData)
    .subscribe({
      next: () => {
        this.visible = false;
        this.loading = false;
        this.toastr.success('Audio processed successfully');
        this.name = ''; // Очищаем форму после успеха
        this.detectedFileName = '';
        this.loadAudioes(); 
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.toastr.error('Operation failed');
      }
    });
}




  // ИСПРАВЛЕНО: Свойство переименовано из updatedName в this.value (так как в HTML стоит [(ngModel)]="value")
  handleUpdatee() {
    // Безопасно проверяем id через квадратные скобки из-за требований компилятора
    const audioId = this.selected ? this.selected['_id'] : null;

    if (audioId && this.value.trim()) {
      // ИСПРАВЛЕНО: Создаем FormData, если сервис требует именно этот тип
      const updateData = new FormData();
      updateData.append('name', this.value.trim());

      this.audioService
        .update(audioId, updateData)
        .subscribe({
          next: () => {
            this.visible = false;
            this.toastr.success('Audio updated successfully');
            this.loadAudioes(); 
          },
          error: (err) => {
            console.error(err);
            this.toastr.error('Update failed');
          }
        });
    }
  }







  handleDelete(id: any) {
  
  
      this.audioService.delete(id).subscribe({
        next: () => {
          this.toastr.success('Audio deleted successfully');
          this.loadAudioes(); // ИСПРАВЛЕНО: Обновляем таблицу аудиозаписей
        },
        error: (err) => this.toastr.error('Delete failed')
      });
    
  }

  openEdit(audio: Audio) {
    this.selected = audio; 
    this.value = audio.name; // Записываем имя в переменную value для [(ngModel)] в форме
    this.visible = true;
  }

  toggleSidebar(): void {
    this.isSidebarVisible = !this.isSidebarVisible;
  }

  onSubmit(event: Event) {
    event.preventDefault();
    this.handleUpdate(); // Отправляем форму на редактирование
  }
}

