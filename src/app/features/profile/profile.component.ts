import { Component, OnInit, inject, HostListener } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable, catchError, map, of, switchMap } from 'rxjs';

import { UserProfile } from '../../core/models/user.model';
import { ProfileService } from './services/profile.service';

import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';

const DEFAULT_AVATAR_URL = 'images/default-avatar.svg';

type ProfileState =
  | { status: 'loaded'; profile: UserProfile; isOwn: boolean }
  | { status: 'not-found'; username: string }
  | { status: 'logged-out' }
  | { status: 'error' };

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
  standalone: false,
})
export class Profile implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly profileService = inject(ProfileService);
  private readonly authService = inject(AuthService);

  readonly defaultAvatarUrl = DEFAULT_AVATAR_URL;
  state$!: Observable<ProfileState>;

  ngOnInit(): void {
    this.state$ = this.route.paramMap.pipe(
      switchMap((params) => {
        const currentUsername = this.profileService.getCurrentUsername();
        const username = params.get('username') ?? currentUsername;
        if (!username) {
          return of<ProfileState>({ status: 'logged-out' });
        }
        return this.profileService.getProfile(username).pipe(
          map((profile): ProfileState => ({
            status: 'loaded',
            profile,
            isOwn: profile.username === currentUsername,
          })),
          catchError((error: HttpErrorResponse) =>
            of<ProfileState>(
              error.status === 404 ? { status: 'not-found', username } : { status: 'error' },
            ),
          ),
        );
      }),
    );
  }
  
  logout(): void {
    this.authService.logout();
  }

  onAvatarError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (!img.src.endsWith(this.defaultAvatarUrl)) {
      img.src = this.defaultAvatarUrl;
    }
  }

  zoomedImageUrl: string | null = null;

  openImage(url: string): void {
    this.zoomedImageUrl = url;
  }

  closeImage(): void {
    this.zoomedImageUrl = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeImage();
  }
}
