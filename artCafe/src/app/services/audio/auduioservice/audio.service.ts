


import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, BehaviorSubject, Subject, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Audios } from '../../../models/audios';

@Injectable({
  providedIn: 'root'
})
export class AudioService {
 
 
  private apiUrl = environment.urlBackend;

  // ИСПРАВЛЕНО: Объявляем переменные для хранения состояния плеера и индексов
  private song = {
    url: '',
    author: '',
    artist: ''
  };
  private playerTrackData$ = new BehaviorSubject<any>(this.song);
  private playerTrackIndex$ = new Subject<number>();

  constructor(private http: HttpClient) { }

  // --- МЕТОДЫ РАБОТЫ С БЭКЕНДОМ (HTTP) ---
getListId(id: string) {
  return this.http.get(`${this.apiUrl}/audios/get-audiolist/${id}`);
}


deleteList(id: string) {
  // Передаем body внутри объекта опций
  return this.http.delete(`${this.apiUrl}/audios/delete-audiolist`, {
    body: { id }
  });
}


 createList(formData:FormData) {
    return this.http.post<any>(`${this.apiUrl}/audios/create-audiolist`, formData);
  }

//get-audiolist
getList() {
  return this.http.get(`${this.apiUrl}/audios/get-audiolist`)
   
}

 mp3List(selectedAudioIds: string[], listId: string) {
  // Объединяем все данные в один объект тела запроса
  const body = {
    selectedAudioIds,
    listId
  };

  // Отправляем один объект на бэкенд
  return this.http.put(`${this.apiUrl}/audios/mp3-list`, body);
}


  deleteCommentById(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/audios/delete-comments/${id}`);
  }

  createCommentsPost(formData: FormData): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/audios/create-comment`, formData);
  }

  getCommentsById(postId: string, skip: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/audios/comments/${postId}?skip=${skip}&limit=5`);
  }

  createAudioPost(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/audios/create`, formData);
  }

  // Получить треки БЕЗ пагинации
  getHttpAudios(): Observable<Audios[]> { // ИСПРАВЛЕНО: Переименовано из get(), чтобы убрать конфликт имен
    return this.http.get<{ audios: Audios[] }>(`${this.apiUrl}/audios/get-audios`)
      .pipe(map(response => response.audios));
  }

  // Получить треки С пагинацией и фильтрами
  getAll(page: number, limit: number, category?: string, name?: string): Observable<any> {
    const queryParams: { [key: string]: string } = {
      currentPage: page.toString(),
      limit: limit.toString()
    };

    if (category?.trim()) queryParams['category'] = category.trim();
    if (name?.trim()) queryParams['name'] = name.trim();

    const params = new HttpParams({ fromObject: queryParams });
    return this.http.get<any>(`${this.apiUrl}/audios/get`, { params });
  }

  getAudiosCategory(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/audios/get/${id}`);
  }
update(id: string, formData: FormData): Observable<any> {
  return this.http.put(`${this.apiUrl}/audios/update-audio/${id}`, formData);
}

  updatee(id: string, formData: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/audios/update-audio/${id}`, formData);
  }

  delete(selectedIds: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/audios/delete-audio`, {
      body: { selectedIds: [selectedIds] } 
    });
  }

  onLikeService(postId: string, userId: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/audio/like/${postId}`, { userId });
  }

  // --- МЕТОДЫ УПРАВЛЕНИЯ ПЛЕЕРОМ (Внутреннее состояние RxJS) ---

  add(data: any, index: number): void {
    this.playerTrackData$.next(data);
    this.addIndex(index);
  }

  addIndex(index: number): void {
    this.playerTrackIndex$.next(index);
  }

  getPlayerData(): BehaviorSubject<any> { // ИСПРАВЛЕНО: Устранен конфликт имени get()
    return this.playerTrackData$;
  }

  getPlayerIndex(): Subject<number> { // ИСПРАВЛЕНО: Переименовано для ясности
    return this.playerTrackIndex$;
  }

  // Обработка ошибок API
  handleError(error: HttpErrorResponse): Observable<never> {
    if (error.error instanceof ErrorEvent) {
      console.error('An error occurred:', error.error.message);
    } else {
      console.error(`Backend returned code ${error.status}, body was: ${error.error}`);
    }
    return throwError(() => new Error('Something bad happened; please try again later.'));
  }
}
