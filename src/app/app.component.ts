import { Component, inject } from '@angular/core';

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
}