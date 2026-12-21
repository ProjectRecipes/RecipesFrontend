import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

import { AuthService } from './core/services/auth.service';
import { CurrentUserService } from './core/services/current-user.service';
import { NotificationService } from './core/services/notification.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  standalone: false,
})
export class App {
  readonly auth = inject(AuthService);
  readonly currentUser = inject(CurrentUserService);
  readonly notifications = inject(NotificationService);
  readonly defaultAvatarUrl = 'images/default-avatar.svg';

  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  constructor() {
    // Short in-app message for every notification that arrives in real time (US-14.B).
    this.notifications.incoming$.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((notification) => {
      this.snackBar
        .open(notification.message, 'Open', { duration: 6000, panelClass: 'notification-snackbar' })
        .onAction()
        .subscribe(() => this.router.navigate(['/notifications']));
    });
  }
}