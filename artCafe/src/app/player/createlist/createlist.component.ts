import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router'; // ДОБАВЛЕНО
import { ToastrService } from 'ngx-toastr'; // ДОБАВЛЕНО (Укажите ваш пакет, если используете другой)

import { Category } from '../../models/category';
import { CategoryService } from '../../services/category/category.service';
import { AudioService } from '../../services/audio/auduioservice/audio.service';

import { SideboardComponent } from "./sideboard/sideboard.component";
import { AuthuserService } from '../../services/auth/authuser.service';

@Component({
  selector: 'app-createlist',
  standalone: true,
  imports: [SideboardComponent, CommonModule, FormsModule],
  templateUrl: './createlist.component.html',
  styleUrl: './createlist.component.css'
})
export class CreatelistComponent implements OnInit {

  isSidebarVisible = false;
  isSmallScreen = false;
  name: string = '';
  updatedName: string = '';
lists: any[] = []; 
  visible: boolean = false;
  user: any = null;
  loading: boolean = false;
 
  selected: null;

  constructor(
    private categoryService: CategoryService,
    private audioService: AudioService,
    private authService: AuthuserService,   // ИСПРАВЛЕНО: Внедрено через конструктор
    private toastr: ToastrService,     // ИСПРАВЛЕНО: Внедрено через конструктор
    private router: Router             // ИСПРАВЛЕНО: Внедрено через конструктор
  ) {}

  ngOnInit() {
    // 1. Проверяем авторизацию пользователя
    const userPayload = this.authService.getUser();
    if (userPayload) {
      this.user = userPayload;
    } else {
      this.toastr.warning('Session expired. Please login again.');
      this.router.navigate(['/login']);
      return; // Прерываем выполнение, если юзер не залогинен
    }

    // 2. Загружаем категории/плейлисты
    this.loadLists();
  }

  toggleSidebar() {
    this.isSidebarVisible = !this.isSidebarVisible;
  }

   // ИСПРАВЛЕНО: Достаем массив audioslist из ответа сервера
  loadLists() {
    this.audioService.getList().subscribe({
      next: (res: any) => {
        // Записываем конкретно массив, а не весь JSON-объект целиком
        this.lists = res?.audioslist || [];
      },
      error: (err) => {
        console.error('Error loading lists:', err);
        this.toastr.error('Failed to load lists.');
      }
    });
  }


  handleDelete(id: any) {
  
  
      this.audioService.deleteList(id).subscribe({
        next: () => {
          this.toastr.success('Audio deleted successfully');
          this.loadLists(); // ИСПРАВЛЕНО: Обновляем таблицу аудиозаписей
        },
        error: (err) => this.toastr.error('Delete failed')
      });
    
  }

  handleSubmit() {
    // 1. Базовая валидация
    if (!this.name.trim()) {
      this.toastr.warning('Please fill all required fields.');
      return;
    }

    if (!this.user?._id) {
      this.toastr.error('User information missing.');
      return;
    }

    this.loading = true;

    // 2. Сбор данных в FormData
    const formData = new FormData();
    formData.append('name', this.name);
    formData.append('postedBy', this.user._id);

    // 3. Отправка запроса через сервис
    this.audioService.createList(formData).subscribe({
      next: (res) => {
        this.toastr.success('Audio list created successfully');
        this.name = ''; // Очищаем поле ввода
        this.loadLists(); // Обновляем таблицу, чтобы новый список сразу появился
      },
      error: (err) => {
        console.error(err);
        this.toastr.error(err.error?.error || 'Something went wrong');
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }


 

  closeModal() {
    this.visible = false;
    this.selected = null;
  }
}
