
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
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


  @Output() categorySelected = new EventEmitter<any>();

  lists: any;
  toastr: any;

  user: any;
  categories: Category[];
  loading: boolean;

 
  

//http://localhost:8080/uploads/avatar/
  apiImg = 'http://localhost:8080/uploads/avatar/'
   apiUrl = 'http://localhost:4200'


   
  constructor(
  public audioService: AudioService,
  private categoryService: CategoryaudiService,
  public authService: AuthuserService
  ) {}
  
  ngOnInit() {

  this.loadCategories();
    this.user = this.authService.getUser();


  
    
    if (this.user) {
      console.log('Role:', this.user);
    } else {
      console.log('No user found or token expired');
    }
  }


  // 2. Метод, который вызывается при клике в HTML
  selectCategory(category: any): void {
    // Отправляем объект выбранной категории в родительский компонент
    this.categorySelected.emit(category);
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

 

}
