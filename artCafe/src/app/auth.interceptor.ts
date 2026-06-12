/*

import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token'); // Aici pui cheia folosită la login

  if (token) {
    const cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(cloned);
  }

  return next(req);
};
*/
import { HttpInterceptorFn, HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  const http = inject(HttpClient); // Инжектим HttpClient прямо в функцию

  let cloned = req;

  // 1. Если токен есть, добавляем его в заголовки каждого запроса
  if (token) {
    cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }
const  api = environment.urlBackend;

  // 2. Обрабатываем запрос и перехватываем ошибки
  return next(cloned).pipe(
    catchError((error) => {
      // Если сервер ответил 401 (Unauthorized) и это не сам запрос на обновление токена
      if (error.status === 401 && !req.url.includes(`${api}+/api/auth/refresh`)) {
        
        // Вызываем эндпоинт обновления токенов. 
        // Кука с Refresh токеном отправится автоматически благодаря { withCredentials: true }
        return http.post<{ success: boolean, token: string }>(`${api}+/api/auth/refresh`, {}, { withCredentials: true }).pipe(
          switchMap((response) => {
            if (response && response.token) {
              // Сохраняем новый Access Token в localStorage
              localStorage.setItem('token', response.token);

              // Клонируем ИЗНАЧАЛЬНЫЙ запрос заново, но уже с НОВЫМ токеном
              const retryRequest = req.clone({
                setHeaders: {
                  Authorization: `Bearer ${response.token}`
                }
              });

              // Повторяем запрос пользователя, который ранее упал с ошибкой
              return next(retryRequest);
            }
            
            return throwError(() => error);
          }),
          catchError((refreshError) => {
            // Если даже refresh-токен протух или невалиден — разлогиниваем пользователя
            localStorage.removeItem('token');
            // Здесь можно сделать редирект на страницу логина, например: window.location.href = '/login';
            return throwError(() => refreshError);
          })
        );
      }

      // Если это любая другая ошибка (500, 404, 403), просто прокидываем её дальше
      return throwError(() => error);
    })
  );
};
