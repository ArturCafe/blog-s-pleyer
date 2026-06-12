import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Category } from '../../../models/category';
import { environment } from '../../../../environments/environment';
import { AuthuserService } from '../../../services/auth/authuser.service';

import { User } from '../../../models/user';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { SideboardService } from '../../../services/sideboard/sideboard.service';

@Component({
  selector: 'app-sideboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './sideboard.component.html',
  styleUrl: './sideboard.component.css'
})
export class SideboardComponent implements OnInit {

  public selectedCategoryId: string | null = null;
  
  user: User | null = null;
  apiUrl = environment.urlBackend;
  apiImg = 'http://localhost:8080/uploads/avatar/';
  sidenavWidth: string = '0px';

  // ИСПРАВЛЕНО: Берем потоки из общего сервиса, добавляя алиас для совместимости с шаблоном
  isOpen$: Observable<boolean>;
  isSideBarToogleVisible$: Observable<boolean>;

  @Input() categories: Category[] = []; 
  @Output() categorySelected = new EventEmitter<Category>(); 


  constructor(
    public authService: AuthuserService,
    public sideboardService: SideboardService // ИСПРАВЛЕНО: Внедряем общий сервис сайдбара
  ) {
    // Привязываем локальные свойства к общему сервису приложения
   this.isOpen$ = this.sideboardService.isOpen$;
    this.isSideBarToogleVisible$ = this.sideboardService.isOpen$; 
  }
  
  ngOnInit() {
    this.user = this.authService.getUser();

    // Восстанавливаем выбранную категорию из localStorage, если она там была
    const savedCategoryId = localStorage.getItem('selectedCategoryId');
    if (savedCategoryId) {
      this.selectedCategoryId = savedCategoryId;
    }

    if (this.user) {
      console.log('Role:', this.user);
    } else {
      console.log('No user found or token expired');
    }
  } 

   open(): void {
    this.sideboardService.open();
  }

  close(): void {
    this.sideboardService.close();
  }

  toggle(): void {
    this.sideboardService.toggle();
  }

  onCategoryClick(category: Category) {
    if (this.selectedCategoryId === category._id) {
      this.selectedCategoryId = null;
      localStorage.removeItem('selectedCategoryId');
      this.categorySelected.emit(category); 
    } else {
      this.selectedCategoryId = category._id;
      localStorage.setItem('selectedCategoryId', category._id);
      this.categorySelected.emit(category);
    }
 this.close()

  }
}



/*

import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Category } from '../../../models/category';
import { environment } from '../../../../environments/environment';
import { AuthuserService } from '../../../services/auth/authuser.service';
import { User } from '../../../models/user';
import { RouterLink } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-sideboard',
  imports: [CommonModule,  RouterLink ],
  templateUrl: './sideboard.component.html',
  styleUrl: './sideboard.component.css'
})
export class SideboardComponent implements OnInit{

 public selectedCategoryId: string | null = null;
 
  //user: any = "";
  user: User | null = null;
  apiUrl = environment.urlBackend;
    apiImg = 'http://localhost:8080/uploads/avatar/'
  sidenavWidth: string;

    private isOpenSubject = new BehaviorSubject<boolean>(false);
  isOpen$ = this.isOpenSubject.asObservable();

  
  constructor(

  public authService: AuthuserService
  ) {}
  
  ngOnInit() {

    this.user = this.authService.getUser();

  
    if (this.user) {
      console.log('Role:', this.user);
    } else {
      console.log('No user found or token expired');
    }
  } 
// ИСПРАВЛЕНО: Методы открытия и закрытия шторки

  // Переменная состояния сайдбара
 open(): void {
    this.isOpenSubject.next(true);
  }

  close(): void {
    this.isOpenSubject.next(false);
  }

  toggle(): void {
    this.isOpenSubject.next(!this.isOpenSubject.value);
  }



  @Input() categories: Category[] = []; // Input from parent
  @Output() categorySelected = new EventEmitter<Category>(); // Output to parent

 

onCategoryClick(category: Category) {
  // Dacă e deja selectată, o deselectăm
  if (this.selectedCategoryId === category._id) {
    this.selectedCategoryId = null;
    localStorage.removeItem('selectedCategoryId');
    this.categorySelected.emit(category); // ⚠️ Trimitem null pentru resetare
  } else {
    // Altfel, selectăm categoria
    this.selectedCategoryId = category._id;
    localStorage.setItem('selectedCategoryId', category._id);
    this.categorySelected.emit(category);
  }
 
  
}


}
*/