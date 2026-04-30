import { Component, EventEmitter, Input, Output, OnInit, AfterViewInit, ViewChildren, QueryList, ElementRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { Post } from '../../models/post';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PostService } from '../../services/posts/posts.service';


@Component({
  selector: 'app-content-card',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './content-card.component.html',
  styleUrls: ['./content-card.component.css']
})

export class ContentCardComponent implements OnInit, AfterViewInit {
  @ViewChildren('videoPlayer') videoPlayers!: QueryList<ElementRef<HTMLVideoElement>>;
@Input() posts: Post[] = [];
 
  @Input() api: string = 'http://localhost:8080/'


  @Output() like = new EventEmitter<Post>();

  // ... restul variabilelor tale (posts, apiUrl, etc.)

  ngAfterViewInit(): void {
    const options = {
      root: null, // se referă la viewport (fereastra browserului)
      threshold: 0.5 // 0.5 înseamnă că video-ul se oprește când mai puțin de 50% din el e vizibil
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const video = entry.target as HTMLVideoElement;
        // Dacă video-ul nu mai este în zona vizibilă, îi dăm pauză
        if (!entry.isIntersecting) {
          video.pause();
        }
      });
    }, options);

    // Începem să observăm fiecare video din listă
    this.videoPlayers.changes.subscribe((players: QueryList<ElementRef<HTMLVideoElement>>) => {
      players.forEach(player => observer.observe(player.nativeElement));
    });

    // Inițializare pentru elementele deja existente
    this.videoPlayers.forEach(player => observer.observe(player.nativeElement));
  }
comments: any[] = [];
  post: any;


handleSubmit() {
throw new Error('Method not implemented.');
}

  
//getCommentsByPostId
  constructor(private router: Router,
     public  postService: PostService 

  ) { }

  ngOnInit(): void { }
  stopOthers(currentVideo: HTMLVideoElement) {
  const allVideos = document.querySelectorAll('video');
  allVideos.forEach((video: HTMLVideoElement) => {
    if (video !== currentVideo) {
      video.pause();
    }
  });
}
  loadComments(postId: any): void {

  this.postService.getCommentsByPostId(postId).subscribe({
    next: (response) => {
      this.comments = response.comments;
    },
    error: (err) => {
      console.error('Failed to load comments:', err);
    }
  });
  }
  
  navigateToPost(id: string): void {
    this.router.navigate(['/post', id]);
  }

  toggleForm(post: Post): void {
    post.isFormVisible = !post.isFormVisible;
  }
  
  onLike(post: Post): void {
    this.like.emit(post);
  }

  toggleDescription(post: Post): void {
    // Schimbă starea descrierii (vizibilitate)
    post.isDescriptionVisible = !post.isDescriptionVisible;
  }

}
