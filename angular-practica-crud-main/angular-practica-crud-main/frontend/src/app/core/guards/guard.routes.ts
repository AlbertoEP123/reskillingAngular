import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { LoginAuthService } from '../services/login.auth.service';

@Injectable({
  providedIn: 'root'
})
export class GuardRoute implements CanActivate {

  constructor(
    private authService: LoginAuthService,
    private router: Router
  ) {}

  canActivate(): Observable<boolean> {
    return this.authService.getMe().pipe(
      map(user => {
        return true; 
      }),
      catchError(() => {
        this.router.navigate(['/login']); 
        return [false];
      })
    );
  }
}