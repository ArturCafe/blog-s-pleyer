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
    private authService: AuthuserService,   
    private toastr: ToastrService,     
    private router: Router      
        ){}

  ngOnInit() {
   
    const userPayload = this.authService.getUser();
    if (userPayload) {
      this.user = userPayload;
    } else {
      this.toastr.warning('Session expired. Please login again.');
      this.router.navigate(['/login']);
      return; 
    }

    
    this.loadLists();
  }

  toggleSidebar() {
    this.isSidebarVisible = !this.isSidebarVisible;
  }

  
  loadLists() {
    this.audioService.getList().subscribe({
      next: (res: any) => {
      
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
          this.loadLists(); 
        },
        error: (err) => this.toastr.error('Delete failed')
      });
    
  }

  handleSubmit() {
   
    if (!this.name.trim()) {
      this.toastr.warning('Please fill all required fields.');
      return;
    }

    if (!this.user?._id) {
      this.toastr.error('User information missing.');
      return;
    }

    this.loading = true;

    
    const formData = new FormData();
    formData.append('name', this.name);
    formData.append('postedBy', this.user._id);

   
    this.audioService.createList(formData).subscribe({
      next: (res) => {
        this.toastr.success('Audio list created successfully');
        this.name = ''; 
        this.loadLists(); 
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
