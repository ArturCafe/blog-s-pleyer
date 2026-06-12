
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Post } from '../../models/post';
import { Posts } from '../../models/posts';
import { environment } from '../../../environments/environment';



@Injectable({ providedIn: 'root' })

export class PostService {
 

  constructor(private http: HttpClient) { }

 // private apiUrl = 'http://localhost:8080/api';
  //private api = 'http://localhost:8080/api/v1';
private apiUrl = environment.urlBackend;

  deleteCommentById(id: string) {
  // Запрос будет типа: /comments/123?skip=5&limit=5
  return this.http.delete<any>(`${this.apiUrl}/posts/delete-comments/${id}`);
}


 getPostById(id: 
  string): Observable<{}> {
    return this.http.get<{ post: Post }>(`${this.apiUrl}/posts/get-post/${id}`);
  }

  /////
 createCommentsPost(formData: FormData): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/posts/create-comment`, formData);
  }

 ////////////////////////////
 
getCommentsByPostId(postId: string, skip: number) {
  // Запрос будет типа: /comments/123?skip=5&limit=5
  return this.http.get<any>(`${this.apiUrl}/posts/comments/${postId}?skip=${skip}&limit=5`);
}



  createVideoPost(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/posts/create-videopost`, formData);
  }

  createPhotoPost( formData: FormData): Observable<any> {

    
    return this.http.post<any>(`${this.apiUrl}/posts/create-photopost`, formData);
  }

getAll(offset: number, limit: number, category?: string, name?: string): Observable<any> {
    // Формируем объект с параметрами
    const queryParams: { [key: string]: string } = {
      currentPage: (Math.floor(offset / limit) + 1).toString(),
      limit: limit.toString()
    };

    // Добавляем фильтры только если в них есть реальный текст
    if (category?.trim()) queryParams['category'] = category;
    if (name?.trim()) queryParams['name'] = name;

    // Передаем объект напрямую в HttpParams
    const params = new HttpParams({ fromObject: queryParams });

    return this.http.get<any>(`${this.apiUrl}/posts/get-posts`, { params });
}


/*
  getAll(offset: number, limit: number,categoryId?: string, name?: string): Observable<any> {
   
    const params = new HttpParams()
      .set('currentPage', (offset / limit + 1).toString())  // Calculate page number
      .set('limit', limit.toString())
        .set('category', categoryId || '')                    // Optional category filter
      .set('name', name || '');                              // Optional search term for name

    return this.http.get<any>(`${this.apiUrl}/posts/get-posts`, { params });
  }
*/


  getPostsCategory(categoryId: string, page: number = 1,


    limit: number = 10): Observable<Posts> {
    console.log(categoryId);

    return this.http.get<Posts>(
      `${this.apiUrl}/posts/getcategory-posts/${categoryId}?page=${page}&limit=${limit}`
    );
  }


  updatePost(id: string, formData: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/posts/update-post/${id}`, formData);
  }

  updateVideo(id: string, formData: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/posts/update-video/${id}`, formData);
  }


  deletePost(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/posts/delete-post/${id}`);
  }

  // Metoda pentru ștergerea posturilor multiple
  deletePosts(selectedIds: string[]): Observable<any> {
    return this.http.delete(`${this.apiUrl}/posts/delete-posts`, {
      body: { selectedIds }
    });
  }

onLikeService(postId: string, userId: string) {
  return this.http.put<Post>(`${this.apiUrl}/posts/like-post/${postId}`, 
    { userId });
}

  

}
