import { HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { LoginAuthService } from '../services/login.auth.service';
 
 
const AUTH_SKIP_PATTERNS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];
 
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authApi = inject(LoginAuthService);
  if (AUTH_SKIP_PATTERNS.some((pattern) => req.url.includes(pattern))) {
    return next(req);
  }
 
  return next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== HttpStatusCode.Unauthorized) {
        return throwError(() => error);
      }
      return authApi.refresh().pipe(
        switchMap(() => next(req)),
        catchError(() => {
          router.navigate(['/login']);
          return throwError(() => error);
        }),
      );
    }),
  );
};