import { Component } from '@angular/core';
import { ApiService } from './services/api.service';
import { SocketService } from './services/socket.service';

@Component({
  selector: 'app-root',
  template: '<router-outlet></router-outlet>',
})
export class AppComponent {
  constructor(
    private api:    ApiService,
    private socket: SocketService,
  ) {}

  ngOnInit(): void {
    // Every page load/refresh — if cookie session is valid,
    // get a fresh token and reconnect the socket
    this.api.getSocketToken().subscribe({
      next:  ({ token }) => this.socket.connect(token),
      error: () => {}  // not logged in — AuthGuard handles the redirect
    });
  }
}
