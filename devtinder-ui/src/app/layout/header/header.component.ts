import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit {
  initial = 'U';
  requestCount = 0;

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit(): void {
    this.api.getProfile().subscribe({
      next: (user) => {
        this.initial = user.firstName?.charAt(0).toUpperCase() || 'U';
      }
    });

    this.api.getRequests().subscribe({
      next: ({ requests }) => {
        this.requestCount = requests.length;
      }
    });
  }

  logout(): void {
    this.api.logout().subscribe({
      next: () => this.router.navigateByUrl('/login'),
      error: () => this.router.navigateByUrl('/login')
    });
  }
}
