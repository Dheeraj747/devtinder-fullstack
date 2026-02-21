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

  connections:        User[]      = [];
  loading             = true;
  currentUserId       = '';
  selectedConnection: User | null = null;
  chatOpen            = false;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    // Get current user id for chat ownership
    this.api.getProfile().subscribe(profile => {
      this.currentUserId = profile._id!;
    });

    this.api.getConnections().subscribe({
      next: ({ connections }) => {
        this.connections = connections;
        this.loading     = false;
      },
      error: () => { this.loading = false; }
    });
  }

  openChat(user: User): void {
    this.selectedConnection = user;
    this.chatOpen           = true;
  }

  closeChat(): void {
    this.chatOpen           = false;
    // Small delay so close animation plays before clearing user
    setTimeout(() => (this.selectedConnection = null), 300);
  }

  getGradient(i: number): string {
    return GRADIENTS[i % GRADIENTS.length];
  }

  getAvatarBg(user: User, i: number): string {
    return user.photoUrl ? 'transparent' : this.getGradient(i);
  }
}
