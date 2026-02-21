import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { SocketService } from '../../services/socket.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  email        = '';
  password     = '';
  error        = '';
  loading      = false;
  showPassword = false;   // toggle password visibility

  constructor(
    private api:    ApiService,
    private socket: SocketService,
    private router: Router,
  ) {}

  login(): void {
    this.error = '';

    if (!this.email || !this.password) {
      this.error = 'Please enter your email and password.';
      return;
    }

    this.loading = true;

    this.api.login({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
        this.loading = false;

        // Connect socket using token returned in login response
        // (make sure your backend returns `token` in the login response body)
        if (res?.token) {
          this.socket.connect(res.token);
        }

        this.router.navigateByUrl('/dashboard');
      },
      error: (err) => {
        this.loading = false;
        this.error   = err.error?.error || 'Login failed. Please try again.';
      }
    });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }
}