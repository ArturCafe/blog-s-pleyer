import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthuserService } from '../../../services/auth/authuser.service';
import { PostService } from '../../../services/posts/posts.service';
import { SideboardService } from '../../../services/sideboard/sideboard.service';
import { Category } from '../../../services/data/category';
import { CategoryaudiService } from '../../../services/categoryA/categoryaudi.service';

@Component({
  selector: 'app-sideboardedit',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './sideboardedit.component.html',
  styleUrls: ['./sideboardedit.component.css']
})
export class SideboardeditComponent implements OnInit {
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

  

  constructor(
    private categoryService: CategoryaudiService,
  //  private router: RouterLink , // păstrează RouterLink pentru template; dacă ai Router, injectează Router
    public authService: AuthuserService,
    private postService: PostService,
    private sideboardService: SideboardService
  ) { }

  ngOnInit(): void {
  
    this.user = this.authService.getUser();


    this.loadCategories();
   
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
