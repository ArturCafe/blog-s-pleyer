import { Component, HostListener, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'; 
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 
import { AuthuserService } from '../../services/auth/authuser.service';
import { Category } from '../../services/data/category';
import { SideboardeditComponent } from "../editdelit/sideboardedit/sideboardedit.component";
import { AudioService } from '../../services/audio/auduioservice/audio.service';
import { CategoryaudiService } from '../../services/categoryA/categoryaudi.service';

@Component({
  selector: 'app-category-audi',
  standalone: true,
  imports: [CommonModule, FormsModule, SideboardeditComponent], 
  templateUrl: './category-audi.component.html',
  styleUrl: './category-audi.component.css'
})
export class CategoryAudiComponent implements OnInit {
createPost() {
throw new Error('Method not implemented.');
}

  value: string = '';
  description = '';
  category = '';
  audio: FileList | null = null; 
  loading = false;
  
  categories: Category[] = [];
  audios: any[] = [];
  
  isSidebarVisible = false;
  isMobile = false; 
  
  user: any;
  name: any;

  updatedName = '';
  selected: any | null = null;
  visible = false;
  postId: any; // В данном контексте это ID текущей выбранной категории
  
  successMessage: any;
  errorMessage: any;
  isLoading = false;
  api: any;

  get isSmallScreen(): boolean {
    return this.isMobile;
  }

  constructor(
    private audioService: AudioService,
    private categoryService: CategoryaudiService,
    private authService: AuthuserService,
    private toastr: ToastrService,
    private router: Router,
    private route: ActivatedRoute 
  ) {}

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.isMobile = window.innerWidth < 768;
  }

  ngOnInit(): void {

    this.loadCategories()

    this.isMobile = window.innerWidth < 768;
  
    // ИСПРАВЛЕНО: Подписываемся на изменение параметров маршрута.
    // Теперь при клике по сайдбару список треков будет обновляться автоматически.
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.postId = id;  
        this.loadAudios(this.postId);
      }
    });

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
    next: (data) => this.categories = data, // Сюда мгновенно запишется локальный JSON
    error: () => this.toastr.error('Error loading categories')
  });
}
  loadAudios(categoryId: string) {
    if (!categoryId) return;
    this.isLoading = true;

    this.audioService.getAudiosCategory(categoryId).subscribe({
      next: (response: any) => {
        this.audios = response.audios || response.data || response || []; 
        console.log('Данные с сервера:', response);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading audios', err);
        this.isLoading = false;
      }
    });
  }

  onFileChange(event: any): void {
    const files = event.target.files;
    if (files && files.length > 0) {
      this.audio = files;
    }
  }

  closeModal() {
    this.visible = false;
    this.selected = null;
  }
handleUpdate() {
  const audioId = this.selected ? this.selected['_id'] : null;

  // Проверяем, что ID есть и текстовое поле не пустое
  if (audioId && this.value.trim()) {
    this.loading = true; // Включаем спиннер загрузки

    const updateData = new FormData();
    
    // ВАЖНО: Добавляем текстовое поле. Fastify примет его как строку 
    // и автоматически обернет в объект { value: "текст" }
    updateData.append('name', this.value.trim());

    // Если в форме был выбран новый аудиофайл (через input type="file"),
    // добавляем его в FormData с тем же именем поля, что ожидает бэкенд
    if (this.audio && this.audio.length > 0) {
      updateData.append('audioUrl', this.audio[0], this.audio[0].name);
    }

    // Отправляем запрос через ваш сервис
    this.audioService.update(audioId, updateData).subscribe({
      next: (response: any) => {
        this.visible = false; // Закрываем модальное окно
        this.toastr.success('Audio updated successfully');
        
        // Сбрасываем выбранный файл в инпуте
        this.audio = null; 
        
        // Перезагружаем список треков текущей категории, чтобы увидеть обновленное имя
        this.loadAudios(this.postId); 
        this.loading = false;
      },
      error: (err) => {
        console.error('Ошибка при обновлении аудио на фронтенде:', err);
        this.toastr.error('Update failed. Check console for details.');
        this.loading = false;
      }
    });
  } else {
    this.toastr.warning('Please enter a valid name');
  }
}

  handleUpdatee() {
    const audioId = this.selected ? this.selected['_id'] : null;

    if (audioId && this.value.trim()) {
      const updateData = new FormData();
      updateData.append('name', this.value.trim());

      this.audioService
        .update(audioId, updateData)
        .subscribe({
          next: () => {
            this.visible = false;
            this.toastr.success('Audio updated successfully');
            this.loadAudios(this.postId); // Обновляем список текущей категории
          },
          error: (err) => {
            console.error(err);
            this.toastr.error('Update failed');
          }
        });
    }
  }

  handleDelete(id: any) {
    if (!id) return;

    this.audioService.delete(id).subscribe({
      next: () => {
        this.toastr.success('Audio deleted successfully');
        // ИСПРАВЛЕНО: Передаем `this.postId` (ID категории), чтобы обновить текущий список,
        // а не `id` удаленного трека, который возвращал пустой массив.
        this.loadAudios(this.postId); 
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Delete failed');
      }
    });
  }

  openEdit(audio: any) {
    this.selected = audio; 
    this.value = audio.name; 
    this.visible = true;
  }

  toggleSidebar(): void {
    this.isSidebarVisible = !this.isSidebarVisible;
  }

  onSubmit(event: Event) {
    event.preventDefault();
    this.handleUpdate(); 
  }
}
