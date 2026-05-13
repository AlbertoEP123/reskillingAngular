import { Component } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LoginAuthService } from '../../../core/services/login.auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-logincomponent',
  standalone: true,
  templateUrl: './logincomponent.html',
  styleUrls: ['./logincomponent.css'],
  imports: [ReactiveFormsModule],
})
export class Logincomponent {
  public loginForm = new FormGroup({
    email: new FormControl(''),
    password: new FormControl(''),
  });

  constructor(private router: Router, private serviceAuth: LoginAuthService, private toastError: ToastService) { }

  ngOnInit() {
    this.serviceAuth.logout().subscribe();
    this.loginForm.reset();
  }

  submitLogin() {
    const { email, password } = this.loginForm.value;

    this.serviceAuth.postAuth(email!, password!).subscribe({
      next: () => {
        console.log("login", email, password);
        this.router.navigate(['/home']);
      },
      error: () => {
        this.toastError.error('Credenciales incorrectas');
      }
    });
  }
}