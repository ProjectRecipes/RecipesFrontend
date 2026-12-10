import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ChangePasswordRequest, LoginRequest, LoginResponse } from '../models/auth.model';

const SESSION_KEY = 'session';

interface Session {
  token: string;
  username: string;
  role: LoginResponse['role'];
  expiresAt: number;
}

function readSession(): Session | null {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null') as Session | null;
    return session && Date.now() < session.expiresAt ? session : null;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly session = signal<Session | null>(readSession());
  readonly currentUsername = computed(() => this.session()?.username ?? null);

  constructor() {
    window.addEventListener('storage', (event) => {
      if (event.key === SESSION_KEY || event.key === null) {
        this.session.set(readSession());
      }
    });
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/login`, request)
      .pipe(tap((response) => this.saveSession(response)));
  }

  changePassword(request: ChangePasswordRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/change-password`, request)
      .pipe(tap((response) => this.saveSession(response)));
  }

  logout(): void {
    this.clearSession();
    this.router.navigate(['/']);
  }

  handleSessionExpired(): void {
    if (!this.session()) {
      return; 
    }
    this.clearSession();
    this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
  }

  getToken(): string | null {
    return untracked(this.session)?.token ?? null;
  }

  isLoggedIn(): boolean {
    const session = this.session();
    return session !== null && Date.now() < session.expiresAt;
  }

  getUsername(): string | null {
    return this.isLoggedIn() ? this.currentUsername() : null;
  }

  isAdmin(): boolean {
    return this.isLoggedIn() && this.session()?.role === 'ADMIN';
  }

  private saveSession(response: LoginResponse): void {
    const session: Session = {
      token: response.accessToken,
      username: response.username,
      role: response.role,
      expiresAt: Date.now() + response.expiresIn,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    this.session.set(session);
  }

  private clearSession(): void {
    localStorage.removeItem(SESSION_KEY);
    this.session.set(null);
  }
}