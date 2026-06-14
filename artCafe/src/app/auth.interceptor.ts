
import { HttpInterceptorFn, HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  const http = inject(HttpClient);

  let cloned = req;


  if (token) {
    cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }
const  api = environment.urlBackend;


  return next(cloned).pipe(
    catchError((error) => {
     
      if (error.status === 401 && !req.url.includes(`${api}+/api/auth/refresh`)) {
        

        return http.post<{ success: boolean, token: string }>(`${api}+/api/auth/refresh`, {}, { withCredentials: true }).pipe(
          switchMap((response) => {
            if (response && response.token) {

              localStorage.setItem('token', response.token);

              
              const retryRequest = req.clone({
                setHeaders: {
                  Authorization: `Bearer ${response.token}`
                }
              });

              
              return next(retryRequest);
            }
            
            return throwError(() => error);
          }),
          catchError((refreshError) => {
            
            localStorage.removeItem('token');
            
            return throwError(() => refreshError);
          })
        );
      }

      
      return throwError(() => error);
    })
  );
};
