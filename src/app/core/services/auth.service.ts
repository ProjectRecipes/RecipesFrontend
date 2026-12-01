import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse } from '../models/auth.model';

const TOKEN_KEY = 'accessToken';
const USERNAME_KEY = 'username';
const ROLE_KEY = 'role';
const EXPIRES_AT_KEY = 'expiresAt';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
    private readonly usernameState = signal<string | null>(null);
  readonly currentUsername = this.usernameState.asReadonly();

  constructor() {
    this.usernameState.set(this.getUsername());
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/login`, request)
      .pipe(tap((response) => this.saveSession(response)));
  }

  logout(): void {
    this.clearSession();
    this.router.navigate(['/']);
  }

  handleSessionExpired(): void {
    this.clearSession();
    this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
  }

  getToken(): string | null {
    if (this.isExpired()) {
      this.clearSession();
      return null;
    }
    return localStorage.getItem(TOKEN_KEY);
  }

  getUsername(): string | null {
    return this.getToken() ? localStorage.getItem(USERNAME_KEY) : null;
  }

  getRole(): string | null {
    return this.getToken() ? localStorage.getItem(ROLE_KEY) : null;
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }

  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }

  private saveSession(response: LoginResponse): void {
    localStorage.setItem(TOKEN_KEY, response.accessToken);
    localStorage.setItem(USERNAME_KEY, response.username);
    localStorage.setItem(ROLE_KEY, response.role);
    localStorage.setItem(EXPIRES_AT_KEY, String(Date.now() + response.expiresIn));
    this.usernameState.set(response.username);
  }

  private clearSession(): void {
    [TOKEN_KEY, USERNAME_KEY, ROLE_KEY, EXPIRES_AT_KEY].forEach((key) =>
      localStorage.removeItem(key),
    );
    this.usernameState.set(null);
  }

  private isExpired(): boolean {
    const expiresAt = localStorage.getItem(EXPIRES_AT_KEY);
    return expiresAt !== null && Date.now() > Number(expiresAt);
  }
}
