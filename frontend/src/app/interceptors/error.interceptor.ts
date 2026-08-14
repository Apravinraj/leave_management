import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(
    private authService: AuthService,
    private toastService: ToastService,
    private router: Router
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = 'An unexpected error occurred. Please try again.';

        if (error.error) {
          if (typeof error.error === 'string') {
            errorMessage = error.error;
          } else if (error.error.message) {
            errorMessage = error.error.message;
          }
        }

        switch (error.status) {
          case 401:
            this.authService.logout();
            this.toastService.showWarning('Session Expired', 'Your session has expired. Please log in again.');
            this.router.navigate(['/login']);
            break;

          case 403:
            this.toastService.showError('Access Denied', errorMessage || 'You do not have permission to perform this action.');
            break;

          case 404:
            this.toastService.showWarning('Not Found', errorMessage || 'The requested resource was not found.');
            break;

          case 400:
          case 409:
          case 422:
            this.toastService.showError('Request Failed', errorMessage);
            break;

          case 500:
            this.toastService.showError('Server Error', 'A server-side error occurred. Please try again later.');
            break;

          case 0:
            this.toastService.showError('Network Error', 'Unable to connect to server. Please check your internet connection.');
            break;

          default:
            this.toastService.showError('Error', errorMessage);
            break;
        }

        return throwError(() => error);
      })
    );
  }
}
