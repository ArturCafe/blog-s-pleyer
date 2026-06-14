import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { AuthuserService } from '../../../../services/auth/authuser.service';
import { environment } from '../../../../../environments/environment';



@Component({
  selector: 'app-admin-layout',
  imports: [CommonModule,
    FormsModule,
    NgbDropdownModule,
    RouterOutlet, RouterLink ],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css'
})
export class AdminLayoutComponent implements OnInit {
  
 user: any 
 
   private http = inject(HttpClient);
  constructor(
    private router: Router,
    public authService: AuthuserService,
   
  ) {}
  private api = environment.urlBackend;

  ngOnInit() {
    this.user = this.authService.getUser();
    
  }
  
  handleLogout() {
 
  this.http.post(`${this.api}/auth/logout`, {}, { withCredentials: true }).subscribe({
    next: () => {
      this.clearLocalStorageAndRedirect();
    },
    error: (err) => {
      console.error('Ошибка при выходе на сервере:', err);
      // Даже если сервер ответил ошибкой, пользователя всё равно нужно разлогинить локально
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