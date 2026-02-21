import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment';

export interface ChatMessage {
  _id:        string;
  senderId:   string;
  receiverId: string;
  text:       string;
  createdAt:  string;
}

@Injectable({ providedIn: 'root' })
export class SocketService implements OnDestroy {

  private socket!:         Socket;
  private messageSubject = new Subject<ChatMessage>();
  private connected      = false;

  // Connect with JWT token from login response
  connect(token: string): void {
    // Don't reconnect if already connected
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    // Strip /api from base URL if present — socket connects to root
    const serverUrl = environment.apiUrl.replace('/api', '');

    this.socket = io(serverUrl, {
      auth:         { token },
      withCredentials: true,
      transports:   ['websocket', 'polling'], // fallback to polling if websocket fails
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay:    1000,
    });

    this.socket.on('connect', () => {
      this.connected = true;
      console.log('✅ Socket connected:', this.socket.id);
    });

    this.socket.on('connect_error', (err) => {
      console.error('❌ Socket connect error:', err.message);
      // Most common cause: token missing or expired
      // Make sure your login route returns `token` in the response body
    });

    this.socket.on('receiveMessage', (msg: ChatMessage) => {
      console.log('📨 Message received:', msg);
      this.messageSubject.next(msg);
    });

    this.socket.on('error', (err: any) => {
      console.error('Socket error:', err.message);
    });

    this.socket.on('disconnect', (reason) => {
      this.connected = false;
      console.log('🔴 Socket disconnected:', reason);
    });
  }

  sendMessage(receiverId: string, text: string): void {
    if (!this.socket?.connected) {
      console.error('❌ Cannot send — socket not connected. Is the token being passed to connect()?');
      return;
    }
    console.log('📤 Sending message to:', receiverId);
    this.socket.emit('sendMessage', { receiverId, text });
  }

  onMessage(): Observable<ChatMessage> {
    return this.messageSubject.asObservable();
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.connected = false;
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
