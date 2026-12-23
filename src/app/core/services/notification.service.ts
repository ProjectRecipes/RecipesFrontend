import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal } from '@angular/core';
import { Observable, Subject, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AppNotification } from '../models/notification.model';
import { AuthService } from './auth.service';

const RECONNECT_DELAYS_MS = [1000, 2000, 5000, 10000, 30000];

/**
 * Notifications of the logged-in user, the number of unread ones shown in the header (US-14.A)
 * and new notifications received in real time over a WebSocket (US-14.B).
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly url = `${environment.apiUrl}/notifications`;

  private readonly unreadState = signal(0);
  readonly unreadCount = this.unreadState.asReadonly();

  /** Emits every notification that arrives in real time. */
  private readonly incomingSubject = new Subject<AppNotification>();
  readonly incoming$ = this.incomingSubject.asObservable();

  private socket: WebSocket | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;

  constructor() {
    // Reload the counter and (re)connect the WebSocket whenever a different user logs in or logs out.
    effect(() => {
      const username = this.authService.currentUsername();
      this.disconnect();
      if (username) {
        this.refreshUnreadCount();
        this.connect();
      } else {
        this.unreadState.set(0);
      }
    });
  }

  getAll(): Observable<AppNotification[]> {
    return this.http.get<AppNotification[]>(this.url);
  }

  refreshUnreadCount(): void {
    if (!this.authService.isLoggedIn()) {
      return;
    }
    this.http.get<{ count: number }>(`${this.url}/unread-count`).subscribe({
      next: ({ count }) => this.unreadState.set(count),
      error: () => this.unreadState.set(0),
    });
  }

  private connect(): void {
    const token = this.authService.getToken();
    if (!token) {
      return;
    }
    const socket = new WebSocket(`${this.wsUrl()}?token=${encodeURIComponent(token)}`);
    this.socket = socket;

    socket.onopen = () => {
      this.reconnectAttempt = 0;
      // Notifications created while the connection was down are counted again.
      this.refreshUnreadCount();
    };
    socket.onmessage = (event: MessageEvent<string>) => {
      const notification = JSON.parse(event.data) as AppNotification;
      this.unreadState.update((count) => count + 1);
      this.incomingSubject.next(notification);
    };
    socket.onclose = () => {
      if (this.socket === socket) {
        this.socket = null;
        this.scheduleReconnect();
      }
    };
  }

  /** Tries again with a growing delay while the user is still logged in. */
  private scheduleReconnect(): void {
    if (!this.authService.isLoggedIn() || this.reconnectTimer) {
      return;
    }
    const delay = RECONNECT_DELAYS_MS[Math.min(this.reconnectAttempt, RECONNECT_DELAYS_MS.length - 1)];
    this.reconnectAttempt++;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  private disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.reconnectAttempt = 0;
    const socket = this.socket;
    this.socket = null;
    socket?.close();
  }

  /** ws://localhost:8080/ws/notifications, built from the API url. */
  private wsUrl(): string {
    return environment.apiUrl.replace(/^http/, 'ws').replace(/\/api\/?$/, '') + '/ws/notifications';
  }

  setRead(notification: AppNotification, read: boolean): Observable<AppNotification> {
    return this.http
      .put<AppNotification>(`${this.url}/${notification.id}/${read ? 'read' : 'unread'}`, {})
      .pipe(tap(() => this.refreshUnreadCount()));
  }
}
