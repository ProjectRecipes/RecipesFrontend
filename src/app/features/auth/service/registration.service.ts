import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  AvailabilityResponse,
  MessageResponse,
  RegisterRequest,
} from '../../../core/models/auth.model';

@Injectable({ providedIn: 'root' })
export class RegistrationService {
  private readonly http = inject(HttpClient);
  private readonly authUrl = `${environment.apiUrl}/auth`;

  register(request: RegisterRequest): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.authUrl}/register`, request);
  }

  activate(token: string): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.authUrl}/activate`, null, {
      params: { token },
    });
  }

  isUsernameAvailable(username: string): Observable<boolean> {
    return this.http
      .get<AvailabilityResponse>(`${this.authUrl}/check-username`, { params: { username } })
      .pipe(map((response) => response.available));
  }

  isEmailAvailable(email: string): Observable<boolean> {
    return this.http
      .get<AvailabilityResponse>(`${this.authUrl}/check-email`, { params: { email } })
      .pipe(map((response) => response.available));
  }
}
