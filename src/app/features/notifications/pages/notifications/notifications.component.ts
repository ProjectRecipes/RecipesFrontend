import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

import { AppNotification } from '../../../../core/models/notification.model';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../core/services/notification.service';

/** Chronological list of the user's notifications with read / unread status (US-14). */
@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.scss',
  standalone: false,
})
export class Notifications implements OnInit {
  private readonly notificationService = inject(NotificationService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly notifications = signal<AppNotification[]>([]);
  readonly loading = signal(false);
  readonly unreadCount = computed(() => this.notifications().filter((n) => !n.read).length);

  ngOnInit(): void {
    this.load();

    // New notifications appear at the top of the list without refreshing (US-14.B).
    this.notificationService.incoming$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((notification) => this.notifications.update((list) => [notification, ...list]));
  }

  load(): void {
    this.loading.set(true);
    this.notificationService.getAll().subscribe({
      next: (notifications) => {
        this.notifications.set(notifications);
        this.loading.set(false);
        this.notificationService.refreshUnreadCount();
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Could not load notifications.', 'OK', { duration: 5000 });
      },
    });
  }

  /** Marks the notification as read and opens the related content. */
  open(notification: AppNotification): void {
    const link = this.linkFor(notification);
    if (notification.read) {
      this.navigate(link);
      return;
    }
    this.notificationService.setRead(notification, true).subscribe({
      next: (updated) => {
        this.replace(updated);
        this.navigate(link);
      },
      error: () => this.navigate(link),
    });
  }

  toggleRead(notification: AppNotification, event: Event): void {
    event.stopPropagation();
    this.notificationService.setRead(notification, !notification.read).subscribe({
      next: (updated) => this.replace(updated),
      error: () => this.snackBar.open('Could not update the notification.', 'OK', { duration: 5000 }),
    });
  }

  iconFor(notification: AppNotification): string {
    switch (notification.targetType) {
      case 'CATEGORY_PROPOSAL':
        return 'category';
      case 'REPORT':
        return 'flag';
      case 'PANTRY_ITEM':
        return 'kitchen';
      case 'SHOPPING_LIST':
        return 'shopping_cart';
      case 'RECIPE':
      case 'COMMENT':
        return 'restaurant_menu';
      default:
        return 'notifications';
    }
  }

  hasLink(notification: AppNotification): boolean {
    return this.linkFor(notification) !== null;
  }

  /** Page that belongs to the notification's content, or null when there is no page yet. */
  private linkFor(notification: AppNotification): { path: string; query?: Record<string, string> } | null {
    switch (notification.targetType) {
      case 'CATEGORY_PROPOSAL':
        return this.authService.isAdmin()
          ? { path: '/admin', query: { tab: 'requests' } }
          : { path: '/category-requests' };
      case 'PANTRY_ITEM':
        return { path: '/ingredients' };
      case 'REPORT':
        return this.authService.isAdmin()
          ? { path: '/admin', query: { tab: 'reports' } }
          : { path: '/reports' };
      default:
        return null;
    }
  }

  private navigate(link: { path: string; query?: Record<string, string> } | null): void {
    if (link) {
      this.router.navigate([link.path], { queryParams: link.query });
    }
  }

  private replace(updated: AppNotification): void {
    this.notifications.update((list) => list.map((n) => (n.id === updated.id ? updated : n)));
  }
}
