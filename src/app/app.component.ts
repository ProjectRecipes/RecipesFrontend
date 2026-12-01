import { Component, inject } from '@angular/core';

import { AuthService } from './core/services/auth.service';
import { CurrentUserService } from './core/services/current-user.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  standalone: false,
})
export class App {
  readonly auth = inject(AuthService);
  readonly currentUser = inject(CurrentUserService);
  readonly defaultAvatarUrl = 'images/default-avatar.svg';
}