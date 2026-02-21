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

  constructor(private http: HttpClient) {}

  // ── Auth ──────────────────────────────────────────────────────────

  login(data: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.base}/login`, data, { withCredentials: true });
  }

  signUp(data: Partial<User> & { password: string }): Observable<any> {
    return this.http.post(`${this.base}/signUp`, data, { withCredentials: true });
  }

  logout(): Observable<any> {
    return this.http.post(`${this.base}/logout`, {}, { withCredentials: true });
  }

  updatePassword(data: { oldPassword: string; newPassword: string; confirmPassword: string }): Observable<any> {
    return this.http.patch(`${this.base}/updatePassword`, data, { withCredentials: true });
  }

  // ── Profile ───────────────────────────────────────────────────────

  getProfile(): Observable<User> {
    return this.http.get<User>(`${this.base}/profile`, { withCredentials: true });
  }

  editProfile(data: { firstName?: string; lastName?: string; age?: number }): Observable<any> {
    return this.http.patch(`${this.base}/profile/edit`, data, { withCredentials: true });
  }

  // ── Requests ──────────────────────────────────────────────────────

  sendRequest(status: 'interested' | 'ignored', toUserId: string): Observable<any> {
    return this.http.post(`${this.base}/sendRequest/${status}/${toUserId}`, {}, { withCredentials: true });
  }

  reviewRequest(status: 'accepted' | 'rejected', requestId: string): Observable<any> {
    return this.http.patch(`${this.base}/request/review/${status}/${requestId}`, {}, { withCredentials: true });
  }

  // ── User ──────────────────────────────────────────────────────────

  getFeed(page = 1): Observable<{ feed: User[] }> {
    return this.http.get<{ feed: User[] }>(`${this.base}/user/feed?page=${page}`, { withCredentials: true });
  }

  getRequests(): Observable<{ requests: ConnectionRequest[] }> {
    return this.http.get<{ requests: ConnectionRequest[] }>(`${this.base}/user/requests`, { withCredentials: true });
  }

  getConnections(): Observable<{ connections: User[] }> {
    return this.http.get<{ connections: User[] }>(`${this.base}/user/connections`, { withCredentials: true });
  }
}
