import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { User } from '../models/product.model';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  it('shows the localized login-required toast before redirecting to sign in', () => {
    const toast = { show: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { currentUser: signal<User | null>(null) } },
        { provide: ToastService, useValue: toast },
      ],
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    expect(toast.show).toHaveBeenCalledWith('AUTH.LOGIN_TO_SELL', 'info');
    if (!(result instanceof UrlTree)) throw new Error('Expected the guard to redirect to sign in.');
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/login?returnUrl=%2Fsell');
  });
});
