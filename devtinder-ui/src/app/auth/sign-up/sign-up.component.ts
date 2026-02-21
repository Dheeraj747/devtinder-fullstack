import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-sign-up',
  templateUrl: './sign-up.component.html',
  styleUrl: './sign-up.component.css'
})
export class SignUpComponent {
  form = { firstName: '', lastName: '', email: '', password: '', age: undefined as number | undefined };
  confirmPassword = '';
  error   = '';
  success = '';
  loading = false;

  constructor(private api: ApiService, private router: Router) {}

  signUp(): void {
    this.error = '';
    this.success = '';

    const { firstName, lastName, email, password } = this.form;

    if (!firstName || !lastName || !email || !password) {
      this.error = 'Please fill in all required fields.';
      return;
    }
    if (password !== this.confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }

    this.loading = true;

    this.api.signUp(this.form).subscribe({
      next: () => {
        this.loading = false;
        this.success = 'Account created! Redirecting to login…';
        setTimeout(() => this.router.navigateByUrl('/login'), 1800);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.error || 'Sign up failed. Please try again.';
      }
    });
  }

  reset(): void {
    this.form = { firstName: '', lastName: '', email: '', password: '', age: undefined };
    this.confirmPassword = '';
    this.error = '';
    this.success = '';
  }
}
