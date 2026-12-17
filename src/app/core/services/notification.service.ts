import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AppNotification } from '../models/notification.model';
import { AuthService } from './auth.service';

/** Notifications of the logged-in user and the number of unread ones shown in the header (US-14). */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly url = `${environment.apiUrl}/notifications`;

  private readonly unreadState = signal(0);
  readonly unreadCount = this.unreadState.asReadonly();

  constructor() {
    // Reload the counter whenever a different user logs in or logs out.
    effect(() => {
      const username = this.authService.currentUsername();
      if (username) {
        this.refreshUnreadCount();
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

  setRead(notification: AppNotification, read: boolean): Observable<AppNotification> {
    return this.http
      .put<AppNotification>(`${this.url}/${notification.id}/${read ? 'read' : 'unread'}`, {})
      .pipe(tap(() => this.refreshUnreadCount()));
  }
}
