import { Component, EventEmitter, Input, Output, OnInit, AfterViewInit, ViewChildren, QueryList, ElementRef, SimpleChanges } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Post } from '../../models/post';
import { PostService } from '../../services/posts/posts.service';
import { ComentaryFormComponent } from '../comentary-form/comentary-form.component';
import { AuthuserService } from '../../services/auth/authuser.service';

@Component({
  selector: 'app-content-card',
  standalone: true,
  imports: [CommonModule, FormsModule, ComentaryFormComponent, RouterLink],
  templateUrl: './content-card.component.html',
  styleUrls: ['./content-card.component.css']
})


export class ContentCardComponent implements OnInit, AfterViewInit {
  [x: string]: any;

  @ViewChildren('videoPlayer') videoPlayers!: QueryList<ElementRef<HTMLVideoElement>>;
  
  @Input() posts: Post[] = [];
  @Input() api: string = 'http://localhost:8080/';
  @Output() like = new EventEmitter<Post>();

  user: any;
  commentarytext: string = '';
  
  // Состояние для пагинации комментариев
  comments: any[] = [];
  currentPage: any = 1;
  hasMore = true;
  loading = false;
  activePostId: string | null = null;
  id: any;
 

  constructor(
     private route: ActivatedRoute,
    private router: Router,
    public authService: AuthuserService,
    public postService: PostService
  ) { }

  ngOnInit(): void {


    const userPayload = this.authService.getUser();
    if (userPayload) {
      this.user = userPayload;
    }

  }


  ngOnChanges(changes: SimpleChanges) {
 
  if (changes['post'] && changes['post'].currentValue) {
    const postData = changes['post'].currentValue;
    
    if (postData._id) {
      
      this.loading = false; 
      this.loadNextPortion(postData, true);
    }
  }
}



loadNextPortion(post: any, reset: boolean = false) {
  if (this.loading) return;

  if (reset) {
    this.id = post._id;
    this.comments = [];
    this.hasMore = true;
    this.activePostId = post._id;
  }

  if (!this.hasMore) return;

  this.loading = true;


  this.postService.getCommentsByPostId(this.id, this.comments.length).subscribe({
    next: (res) => {
      this.comments = [...this.comments, ...res.comments];


      if (res.comments.length < 5) {
        this.hasMore = false;
      }
      this.loading = false;
    },
    error: () => this.loading = false
  });
}

remooveComment(comment: any) {
 
  this.loading = true;

  
  this.postService.deleteCommentById(comment._id).subscribe({
    next: (res) => {
      if (res.success) {
        
        this.comments = this.comments.filter(c => c._id !== comment._id);
        
        
      }
      this.loading = false;
    },
    error: (err) => {
      console.error('Ошибка при удалении:', err);
      this.loading = false;
    }
  });
}


  handleSubmit(post: any) {
    if (!this.commentarytext || !post?._id || !this.user?._id) return;

    const formData = new FormData();
    formData.append('text', this.commentarytext);
    formData.append('commentPost', post._id);
    formData.append('userComment', this.user._id);

    this.postService.createCommentsPost(formData).subscribe({
      next: () => {
        this.commentarytext = '';
      
        this.loadNextPortion(post, true);
      },
      error: (err) => console.error('Failed to submit comment:', err)
    });
  }

  
  toggleForm(post: Post): void {
    post.isFormVisible = !post.isFormVisible;
    if (post.isFormVisible && post._id) {
      this.loadNextPortion(post, true);
    }
  }

  ngAfterViewInit(): void {
    const options = {
      root: null,
      threshold: 0.5
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const video = entry.target as HTMLVideoElement;
        if (!entry.isIntersecting) {
          video.pause();
        }
      });
    }, options);

    this.videoPlayers.changes.subscribe((players: QueryList<ElementRef<HTMLVideoElement>>) => {
      players.forEach(player => observer.observe(player.nativeElement));
    });

    this.videoPlayers.forEach(player => observer.observe(player.nativeElement));
  }

  stopOthers(currentVideo: HTMLVideoElement) {
    const allVideos = document.querySelectorAll('video');
    allVideos.forEach((video: any) => {
      if (video !== currentVideo) {
        video.pause();
      }
    });
  }

  navigateToPost(id: string): void {
    this.router.navigate(['/post', id]);
  }

  onLike(post: Post): void {
    this.like.emit(post);
  }


   showRemove(comment: any): boolean {
 
  if (!this.user || !this.user._id) return false;

 
  const authorId = comment.userComment?._id || comment.userComment;
  const currentUserId = this.user._id;


 
  return currentUserId === authorId ;
}

  toggleDescription(post: Post): void {
    post.isDescriptionVisible = !post.isDescriptionVisible;
  }
}




