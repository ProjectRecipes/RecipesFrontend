import { HttpClient, HttpParams } from '@angular/common/http';
import { Page } from '../../../core/models/page.model';
import { RecipeSummary } from '../../../core/models/recipe.model';
import { Observable } from 'rxjs';
import { Injectable, inject } from '@angular/core';

import { AuthService } from '../../../core/services/auth.service';
import { UserProfile, UpdateProfileRequest } from '../../../core/models/user.model';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly usersUrl = `${environment.apiUrl}/users`;

  getCurrentUsername(): string | null {
    return this.authService.getUsername();
  }

  getProfile(username: string): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.usersUrl}/${encodeURIComponent(username)}`);
  }

  getUserRecipes(username: string, page: number, size: number): Observable<Page<RecipeSummary>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<Page<RecipeSummary>>(
      `${this.usersUrl}/${encodeURIComponent(username)}/recipes`,
      { params },
    );
  }

  updateMyProfile(request: UpdateProfileRequest): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.usersUrl}/me`, request);
  }

  uploadProfileImage(file: File): Observable<UserProfile> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<UserProfile>(`${this.usersUrl}/me/profile-image`, formData);
  }
}
