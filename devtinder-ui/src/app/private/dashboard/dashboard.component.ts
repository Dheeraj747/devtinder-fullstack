import { Component, ElementRef, OnInit, QueryList, ViewChildren } from '@angular/core';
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
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {

  @ViewChildren('swipeCard', { read: ElementRef }) cards!: QueryList<ElementRef>;

  users: User[] = [];
  loading    = true;
  fetchError = '';
  showLike   = false;
  showPass   = false;

  private startX  = 0;
  private currentX = 0;
  private dragging = false;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getFeed().subscribe({
      next: ({ feed }) => {
        this.users = feed;
        this.loading = false;
      },
      error: () => {
        this.fetchError = 'Could not load feed. Please try again later.';
        this.loading = false;
      }
    });
  }

  getGradient(i: number): string {
    return GRADIENTS[i % GRADIENTS.length];
  }

  // ── Swipe Handlers ────────────────────────────────────────────────

  onStart(event: any, index: number): void {
    if (index !== this.users.length - 1) return;
    this.startX  = this.getX(event);
    this.currentX = this.startX;
    this.dragging = true;
    this.showLike = false;
    this.showPass = false;
  }

  onMove(event: any, index: number): void {
    if (!this.dragging || index !== this.users.length - 1) return;
    const x    = this.getX(event);
    const diff = x - this.startX;
    this.currentX = x;
    if (Math.abs(diff) < 6) return;
    const el = this.topCard();
    if (!el) return;
    el.style.transition = 'none';
    el.style.transform  = `translateX(${diff}px) rotate(${diff / 20}deg)`;
    this.showLike = diff > 90;
    this.showPass = diff < -90;
  }

  onEnd(event: any, index: number): void {
    if (!this.dragging || index !== this.users.length - 1) return;
    this.dragging = false;
    const diff = this.currentX - this.startX;
    const el   = this.topCard();
    if (!el) return;
    el.style.transition = 'transform 0.4s cubic-bezier(.2,.9,.2,1), opacity 0.4s ease';
    if (Math.abs(diff) > 130) {
      const dir    = diff > 0 ? 1 : -1;
      const topUser = this.users[this.users.length - 1];
      el.style.transform = `translateX(${dir * 1100}px) rotate(${dir * 40}deg)`;
      el.style.opacity   = '0';
      // Send actual API request
      if (dir === 1 && topUser._id) {
        this.api.sendRequest('interested', topUser._id).subscribe();
      }
      setTimeout(() => {
        this.users.splice(this.users.length - 1, 1);
        this.showLike = false;
        this.showPass = false;
      }, 380);
    } else {
      el.style.transform = 'translateX(0) rotate(0)';
      this.showLike = false;
      this.showPass = false;
    }
  }

  likeCard(): void {
    const topUser = this.users[this.users.length - 1];
    const el = this.topCard();
    if (!el) return;
    el.style.transition = 'transform 0.4s ease, opacity 0.4s ease';
    el.style.transform  = 'translateX(1100px) rotate(40deg)';
    el.style.opacity    = '0';
    if (topUser?._id) {
      this.api.sendRequest('interested', topUser._id).subscribe();
    }
    setTimeout(() => this.users.pop(), 380);
  }

  passCard(): void {
    const topUser = this.users[this.users.length - 1];
    const el = this.topCard();
    if (!el) return;
    el.style.transition = 'transform 0.4s ease, opacity 0.4s ease';
    el.style.transform  = 'translateX(-1100px) rotate(-40deg)';
    el.style.opacity    = '0';
    if (topUser?._id) {
      this.api.sendRequest('ignored', topUser._id).subscribe();
    }
    setTimeout(() => this.users.pop(), 380);
  }

  private topCard(): HTMLElement | null {
    const arr = this.cards?.toArray();
    return arr?.length ? arr[arr.length - 1].nativeElement : null;
  }

  private getX(e: any): number {
    if (e.touches?.length) return e.touches[0].clientX;
    if (e.changedTouches?.length) return e.changedTouches[0].clientX;
    return e.clientX || 0;
  }
}
