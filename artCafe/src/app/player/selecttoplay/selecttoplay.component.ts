import { Component, OnInit, HostListener, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { SideboardService } from '../../services/sideboard/sideboard.service';
import { SideboardComponent } from './sideboard/sideboard.component';
import { AuthuserService } from '../../services/auth/authuser.service';
import { AudioService } from '../../services/audio/auduioservice/audio.service';
import { Mp3Service } from '../../services/audio/mp3/mp3.service';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { PaginationComponent } from "../../components/pagination/pagination.component";

@Component({
  selector: 'app-selecttoplay',
  standalone: true,
  imports: [SideboardComponent, CommonModule, FormsModule, PaginationComponent],
  templateUrl: './selecttoplay.component.html',
  styleUrl: './selecttoplay.component.css'
})
export class SelecttoplayComponent implements OnInit, OnDestroy {

 
  currentPage: number = 1;
  limit: number = 5;
  totalPosts: number = 0;
  totalPage: number = 0;

  isLoading = false;
  category = null
  user: any = null;

  audios: any[] = [];
  lists: any[] = [];

  selectedAudioIds: string[] = [];

  activeIndex = 0;

  api: string = environment.urlA;
successMessage: any;
errorMessage: any;
selectedCategoryId: string = '';


  private destroy$ = new Subject<void>();
  isSidebarVisible: boolean;


  constructor(
    private router: Router,
    private audioService: AudioService,
    public authService: AuthuserService,
    private sideboardService: SideboardService,
    private mp3Service: Mp3Service,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {


 
    this.user = this.authService.getUser();

    this.loadLists();
    this.loadAudioes();
  }

  // ---------------- SELECTION LOGIC ----------------

  toggleSelect(audio: any): void {
    audio.selected = !audio.selected;

    if (audio.selected) {
      if (!this.selectedAudioIds.includes(audio._id)) {
        this.selectedAudioIds.push(audio._id);
      }
    } else {
      this.selectedAudioIds = this.selectedAudioIds.filter(
        id => id !== audio._id
      );
    }
  }

  toggleAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    this.audios.forEach(a => a.selected = checked);

    this.selectedAudioIds = checked
      ? this.audios.map(a => a._id)
      : [];
  }

  isAllSelected(): boolean {
    return this.audios.length > 0 &&
      this.audios.every(a => a.selected);
  }

  getSelectedCount(): number {
    return this.selectedAudioIds.length;
  }

  toggleAllWithButton(): void {
    const shouldSelectAll = !this.isAllSelected();

    this.audios.forEach(a => a.selected = shouldSelectAll);

    this.selectedAudioIds = shouldSelectAll
      ? this.audios.map(a => a._id)
      : [];
  }

  // ---------------- API ----------------

  loadLists(): void {
    this.audioService.getList().subscribe({
      next: (res: any) => {
        this.lists = res?.audioslist ?? [];
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Failed to load lists');
      }
    });
  }



// 2. Этот метод вызывается автоматически при клике в сайдбаре
onCategoryChanged(category: any): void {
  // Запоминаем ID кликнутой категории
  this.selectedCategoryId = category?._id || '';
  
  // Перезапускаем загрузку треков с учетом фильтра
  this.loadAudioes();
}

// 3. Обновленный метод загрузки
loadAudioes(): void {
  this.isLoading = true;

  // ИСПРАВЛЕНО: Теперь передаем третий параметр (ID категории) в ваш сервис
  this.audioService.getAll(1, 20, this.selectedCategoryId).subscribe({
    next: (data: any) => {
      const received = data?.audios ?? [];

      this.audios = received.map((a: any) => ({
        ...a,
        // ваши дополнительные поля, если нужны
      }));

      this.isLoading = false;
    },
    error: (err) => {
      console.error(err);
      this.isLoading = false;
    }
  });
}


  postList(listId: string): void {

    if (!this.selectedAudioIds.length) {
      this.toastr.warning('No tracks selected');
      return;
    }

    this.audioService.mp3List(this.selectedAudioIds, listId)
      .subscribe({
        next: () => {
          this.toastr.success('Added to playlist');

          this.selectedAudioIds = [];
          this.audios.forEach(a => a.selected = false);

          this.loadLists();
        },
        error: (err) => {
          console.error(err);
          this.toastr.error('Error updating playlist');
        }
      });
  }

  // ---------------- SLIDER ----------------

  nextSlide(): void {
    if (!this.lists.length) return;
    this.activeIndex = (this.activeIndex + 1) % this.lists.length;
  }

  prevSlide(): void {
    if (!this.lists.length) return;
    this.activeIndex =
      (this.activeIndex - 1 + this.lists.length) % this.lists.length;
  }

  setSlide(i: number): void {
    this.activeIndex = i;
  }

  // ---------------- UI ----------------

  toggleSidebar(): void {
    this.isSidebarVisible = !this.isSidebarVisible;
  }


  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }


 onGoTo(page: number): void {
    this.currentPage = page;
   this.loadAudioes();
  }

  onNext(): void {
    if (this.currentPage < this.totalPage) {
      this.currentPage++;
     this.loadAudioes();
    }
  }

  onPrevious(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
   this.loadAudioes();
    }
  }


}
