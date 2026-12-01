import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal } from '@angular/core';

import { environment } from '../../../environments/environment';
import { UserProfile } from '../models/user.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);

  private readonly profileState = signal<UserProfile | null>(null);
  readonly profile = this.profileState.asReadonly();

  constructor() {
    effect(() => {
      const username = this.authService.currentUsername();
      if (!username) {
        this.profileState.set(null);
        return;
      }
      this.http
        .get<UserProfile>(`${environment.apiUrl}/users/${encodeURIComponent(username)}`)
        .subscribe({
          next: (profile) => this.profileState.set(profile),
          error: () => this.profileState.set(null),
        });
    });
  }

  update(profile: UserProfile): void {
    this.profileState.set(profile);
  }
}