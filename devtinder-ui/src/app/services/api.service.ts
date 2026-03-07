import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface User {
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  age?: number;
  photoUrl?: string;
}

export interface Message {
  _id: string;
  senderId: string;
  receiverId: string;
  text: string;
  createdAt: string;
}

export interface ConnectionRequest {
  _id: string;
  fromUser: User;
  toUser: User;
  status: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {

  private readonly base = environment.apiUrl;

  // shorthand so we never forget withCredentials
  private readonly opts = { withCredentials: true };

  constructor(private http: HttpClient) { }

  // ── Auth ──────────────────────────────────────────────────────────

  login(data: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.base}/login`, data, this.opts);
  }

  signUp(data: Partial<User> & { password: string }): Observable<any> {
    return this.http.post(`${this.base}/signUp`, data, this.opts);
  }

  logout(): Observable<any> {
    return this.http.post(`${this.base}/logout`, {}, this.opts);
  }

  updatePassword(data: {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Observable<any> {
    return this.http.patch(`${this.base}/updatePassword`, data, this.opts);
  }

  getSocketToken(): Observable<{ token: string }> {
    return this.http.get<{ token: string }>(`${this.base}/auth/token`, this.opts);
  }

  // ── Profile ───────────────────────────────────────────────────────

  getProfile(): Observable<User> {
    return this.http.get<User>(`${this.base}/profile`, this.opts);
  }

  editProfile(data: {
    firstName?: string;
    lastName?: string;
    age?: number;
  }): Observable<any> {
    return this.http.patch(`${this.base}/profile/edit`, data, this.opts);
  }

  uploadPhoto(file: File): Observable<{ photoUrl: string }> {
    const form = new FormData();
    form.append('photo', file);
    // Note: do NOT set Content-Type header manually for FormData
    // the browser sets it automatically with the correct boundary
    return this.http.post<{ photoUrl: string }>(
      `${this.base}/profile/photo`,
      form,
      this.opts
    );
  }

  removePhoto(): Observable<any> {
    return this.http.delete(`${this.base}/profile/photo`, this.opts);
  }

  // ── Requests ──────────────────────────────────────────────────────

  sendRequest(status: 'interested' | 'ignored', toUserId: string): Observable<any> {
    return this.http.post(
      `${this.base}/sendRequest/${status}/${toUserId}`,
      {},
      this.opts
    );
  }

  reviewRequest(status: 'accepted' | 'rejected', requestId: string): Observable<any> {
    return this.http.patch(
      `${this.base}/request/review/${status}/${requestId}`,
      {},
      this.opts
    );
  }

  // ── User ──────────────────────────────────────────────────────────

  getFeed(page = 1): Observable<{ feed: User[] }> {
    return this.http.get<{ feed: User[] }>(
      `${this.base}/user/feed?page=${page}`,
      this.opts
    );
  }

  getRequests(): Observable<{ requests: ConnectionRequest[] }> {
    return this.http.get<{ requests: ConnectionRequest[] }>(
      `${this.base}/user/requests`,
      this.opts
    );
  }

  getConnections(): Observable<{ connections: User[] }> {
    return this.http.get<{ connections: User[] }>(
      `${this.base}/user/connections`,
      this.opts
    );
  }

  // ── Chat ──────────────────────────────────────────────────────────

  getChatHistory(userId: string, page = 1): Observable<{ messages: Message[] }> {
    return this.http.get<{ messages: Message[] }>(
      `${this.base}/chat/${userId}?page=${page}`,
      this.opts
    );
  }
}