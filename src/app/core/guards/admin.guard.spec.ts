import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { adminGuard } from './admin.guard';

describe('adminGuard', () => {
  const auth = { isLoggedIn: () => true, isAdmin: () => true };

  const run = () =>
    TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, { url: '/admin' } as RouterStateSnapshot),
    );

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
  });

  it('should allow an admin', () => {
    auth.isLoggedIn = () => true;
    auth.isAdmin = () => true;
    expect(run()).toBe(true);
  });

  it('should send a regular user to the home page', () => {
    auth.isLoggedIn = () => true;
    auth.isAdmin = () => false;
    const result = run() as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/');
  });

  it('should send a guest to the login page', () => {
    auth.isLoggedIn = () => false;
    const result = run() as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/login?returnUrl=%2Fadmin');
  });
});
