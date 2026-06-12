import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { AuthuserService } from '../../../services/auth/authuser.service';
import {SideboardService,   } from '../../../services/sideboard/sideboard.service'; // ИСПРАВЛЕНО: имя класса SideboardService
import { FooterComponent } from '../footer/footer.component';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    NgbDropdownModule, FooterComponent, RouterOutlet,
  ],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css'  // ИСПРАВЛЕНО: изменено styleUrls на styleUrl для одиночной строки
})
export class LayoutComponent implements OnInit {

  public user: any = null;
  public isAdmin: boolean = false;
  private http = inject(HttpClient);
  private api = environment.urlBackend;

  constructor(
    public sideboardService:  SideboardService ,// Сервис доступен как public для вызова в HTML
    public authServ: AuthuserService,
    private router: Router
  ) {}

  ngOnInit() {
    this.authServ.user$.subscribe(user => {
      this.user = user;

      if (user) {
        this.isAdmin = user.role === 'admin';
      } else {
        if (this.router.url !== '/register') {
          this.router.navigate(['/login']);
        }
      }
    });
  }

 // Метод для вызова из HTML
  openSidebar(): void {
    this.sideboardService.open();
  }


  handleLogout() {
    this.http.post(`${this.api}/auth/logout`, {}, { withCredentials: true }).subscribe({
      next: () => {
        this.clearLocalStorageAndRedirect();
      },
      error: (err) => {
        console.error('Ошибка при выходе на сервере:', err);
        this.clearLocalStorageAndRedirect();
      }
    });
  }

  private clearLocalStorageAndRedirect() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}
