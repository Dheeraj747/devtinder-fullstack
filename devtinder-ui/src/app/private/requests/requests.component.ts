import { Component, OnInit } from '@angular/core';
import { ApiService, ConnectionRequest } from '../../services/api.service';

const GRADIENTS = [
  'linear-gradient(135deg,#e94560,#ff6b35)',
  'linear-gradient(135deg,#3b82f6,#6366f1)',
  'linear-gradient(135deg,#10b981,#059669)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#8b5cf6,#ec4899)',
];

type RequestWithLoading = ConnectionRequest & { _loading?: boolean };

@Component({
  selector: 'app-requests',
  templateUrl: './requests.component.html',
  styleUrl: './requests.component.css'
})
export class RequestsComponent implements OnInit {
  requests: RequestWithLoading[] = [];
  loading = true;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getRequests().subscribe({
      next: ({ requests }) => {
        this.requests = requests;
        this.loading  = false;
      },
      error: () => { this.loading = false; }
    });
  }

  getGradient(i: number): string {
    return GRADIENTS[i % GRADIENTS.length];
  }

  review(status: 'accepted' | 'rejected', requestId: string, index: number): void {
    this.requests[index]._loading = true;

    this.api.reviewRequest(status, requestId).subscribe({
      next: () => {
        this.requests.splice(index, 1);
      },
      error: () => {
        this.requests[index]._loading = false;
      }
    });
  }
}
