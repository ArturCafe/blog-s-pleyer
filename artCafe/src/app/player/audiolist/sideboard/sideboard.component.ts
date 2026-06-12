
import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import {  RouterLink } from '@angular/router';

import { environment } from '../../../../environments/environment';
import { AuthuserService } from '../../../services/auth/authuser.service';
import { Category } from '../../../services/data/category';
import { CategoryaudiService } from '../../../services/categoryA/categoryaudi.service';
import { AudioService } from '../../../services/audio/auduioservice/audio.service';



@Component({
  selector: 'app-sideboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './sideboard.component.html',
  styleUrl: './sideboard.component.css'
})
  export class SideboardComponent   implements OnInit {
 @Input() selectedAudioIds: string[] = []; 

  lists: any;
  toastr: any;


// calculează offset pixeli (în component CSS itemHeight trebuie să se potrivească)
itemHeight = 56; // exemplu: 48px + gap, ajustează la CSS
  currentIndex: number;
  user: any;
  categories: Category[];
  loading: boolean;

get translateY() {
  return this.currentIndex * this.itemHeight;
}
  currentPage = 1;
  limit = 5;
  totalPosts = 0;
  totalPage = 0;

  

//http://localhost:8080/uploads/avatar/
  apiImg = 'http://localhost:8080/uploads/avatar/'
   apiUrl = 'http://localhost:4200'


   
  constructor(
  public audioService: AudioService,
  private categoryService: CategoryaudiService,
  public authService: AuthuserService
  ) {}
  
  ngOnInit() {
    this.loadLists();
  this.loadCategories();
    this.user = this.authService.getUser();


  
    
    if (this.user) {
      console.log('Role:', this.user);
    } else {
      console.log('No user found or token expired');
    }
  }


 loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data: Category[]) => {
        this.categories = data || [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Ошибка при загрузке категорий:', err);
        this.loading = false;
      }
    });
  }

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

postList(listId: string) {
  // 1. Проверяем, выбраны ли треки для добавления
  // ИСПРАВЛЕНО: Добавлен this. для доступа к свойству класса
  if (!this.selectedAudioIds || this.selectedAudioIds.length === 0) {
    this.toastr.warning('No tracks selected to add.');
    return;
  }

  // 2. Отправляем запрос на бэкенд
  this.audioService.mp3List(this.selectedAudioIds, listId).subscribe({
    next: (res: any) => {
      this.toastr.success('Tracks successfully added to the playlist!');
      
      // 3. ИСПРАВЛЕНО: Вместо затирания массива списков, 
      // просто обновляем их актуальное состояние с сервера
      this.loadLists(); 
      
      // Опционально: очищаем массив выбранных треков после успешного добавления
      this.selectedAudioIds = []; 
    },
    error: (err) => {
      console.error('Error adding tracks to list:', err);
      this.toastr.error(err.error?.message || 'Failed to update playlist.');
    }
  });
}


}
