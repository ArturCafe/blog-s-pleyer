import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home/home.component';
import { LoginuserComponent } from '../app/pages/loginuser/loginuser/loginuser.component';
import { RegisterComponent } from '../app/pages/register/register/register.component';
import { NoguarduserGuard } from './guards/noguarduser.guard';


import { GuardadminGuard } from './guards/guardadmin.guard';

import { AdminDasboardComponent } from './admin/pages/admin-dasboard/admin-dasboard.component';
import { CreatecategoryComponent } from './admin/pages/createcategory/createcategory.component';
import { PostIdComponent } from './pages/postId/post-id/post-id.component';
import { LayoutComponent } from './components/layout/layout/layout.component';
import { AdminLayoutComponent } from './admin/components/layout/admin-layout/admin-layout.component';
import { CreatePostComponent } from './admin/pages/create-post/create-post.component';
import { CreateVideoPostsComponent } from './admin/pages/create-video-posts/create-video-posts.component';
import { PostsAdminComponent } from './admin/pages/posts-admin/posts-admin.component';
import { PostsCategoryComponent } from './admin/pages/posts-category/posts-category.component';
import { UsersComponent } from './admin/pages/users/users.component';
import { ContactComponent } from './pages/contact/contact.component';
import { AdminProfilComponent } from './admin/pages/admin-profil/admin-profil.component';
import { AdminPostComponent } from './admin/pages/admin-post/admin-post.component';
import { Mp3Component } from './player/mp3/mp3.component';
import { AudioComponent } from '../app/player/auduio/audio.component';
import { EditdelitComponent } from './player/editdelit/editdelit.component';
import { CategoryAudiComponent } from './player/category-audi/category-audi.component';
import { SelecttoplayComponent } from './player/selecttoplay/selecttoplay.component';
import { AudiolistComponent } from './player/audiolist/audiolist.component';
import { CreatelistComponent } from './player/createlist/createlist.component';
import { ListIdComponent } from './player/list-id/list-id.component';



export const routes: Routes = [
    {
       path: '',component: LayoutComponent ,  // Layout-ul principal pentru ruta de bază
       children: [

            { path: '', component: HomeComponent },  // Pagina Home este încărcată pe calea de bază
            {path:'login',component: LoginuserComponent, canActivateChild:[NoguarduserGuard]},
            {path:'register',component: RegisterComponent, canActivateChild:[NoguarduserGuard]},
            {path:'post/:id',component: PostIdComponent, canActivateChild:[NoguarduserGuard]},
            {path:'contact',component: ContactComponent, canActivateChild:[NoguarduserGuard]},
            {path:'contact/:id',component: ContactComponent, canActivateChild:[NoguarduserGuard]},
           
            {path:'mp3',  component: Mp3Component, canActivateChild:[NoguarduserGuard]},
            
            {path:'create-audio', component: AudioComponent},
            {path:'edite-delite', component: EditdelitComponent},
            {path:'category-audio/:id', component: CategoryAudiComponent},
            {path:'make-playlists', component: SelecttoplayComponent},
            {path:'audio-lists', component: AudiolistComponent},
            {path:'create-lists', component: CreatelistComponent},
            {path:'list/:id', component: ListIdComponent},

         ]    
      
    },
    
   {path:'admin',component: AdminLayoutComponent,/*canActivate:[GuardadminGuard],*/

        children:[
       
           {path:'dashboard', component: AdminDasboardComponent},
           {path:'create-category', component: CreatecategoryComponent},
           {path:'create-post', component: CreatePostComponent},
       
           {path:'create-video-post', component: CreateVideoPostsComponent},
           {path:'admin-posts', component: PostsAdminComponent},
           {path:'category-posts/:id', component: PostsCategoryComponent},
           {path:'post-admin/:id', component: AdminPostComponent},
      
           {path:'profile-admin', component: AdminProfilComponent},
           {path:'users', component: UsersComponent},
          
      ]

   },
     
];
