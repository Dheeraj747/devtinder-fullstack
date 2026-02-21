import { Component, OnInit } from '@angular/core';
import { ApiService, User } from '../../services/api.service';

const GRADIENTS = [
  'linear-gradient(135deg,#e94560,#ff6b35)',
  'linear-gradient(135deg,#3b82f6,#6366f1)',
  'linear-gradient(135deg,#10b981,#059669)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#8b5cf6,#ec4899)',
  'linear-gradient(135deg,#06b6d4,#3b82f6)',
];

@Component({
  selector: 'app-connections',
  templateUrl: './connections.component.html',
  styleUrl: './connections.component.css'
})
export class ConnectionsComponent implements OnInit {
  connections: User[] = [];
  loading = true;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getConnections().subscribe({
      next: ({ connections }) => {
        this.connections = connections;
        this.loading     = false;
      },
      error: () => { this.loading = false; }
    });
  }

  getGradient(i: number): string {
    return GRADIENTS[i % GRADIENTS.length];
  }
}
