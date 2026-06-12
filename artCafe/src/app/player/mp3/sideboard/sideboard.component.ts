
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {  RouterLink } from '@angular/router';

import { environment } from '../../../../environments/environment';
import { AuthuserService } from '../../../services/auth/authuser.service';



@Component({
  selector: 'app-sideboard',
  imports: [CommonModule, RouterLink],
  templateUrl: './sideboard.component.html',
  styleUrl: './sideboard.component.css'
})
  export class SideboardComponent   implements OnInit {


  user: any = "";
//http://localhost:8080/uploads/avatar/
  apiImg = 'http://localhost:8080/uploads/avatar/'
   apiUrl = 'http://localhost:4200'


   
  constructor(
//home/art/Desktop/FASTFAY/artCafe/src/assets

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
}
