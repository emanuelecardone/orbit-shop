import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { User } from '../models/product.model';
import { ToastService } from './toast.service';

const USER_STORAGE_KEY = 'orbit-shop-user';
const AUTH_ERROR_KEYS: Record<string, string> = {
  'Utente non trovato con questa email': 'AUTH.INVALID_CREDENTIALS',
  'Password errata': 'AUTH.INVALID_CREDENTIALS',
  'Email già registrata': 'AUTH.EMAIL_REGISTERED',
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  readonly currentUser = signal<User | null>(this.readStoredUser());
  readonly isLoggedIn = computed(() => this.currentUser() !== null);

  login(email: string, password: string): Observable<User> {
    const request = this.http.post<User>(`${environment.apiUrl}/auth/login`, { email, password }).pipe(
      tap(user => this.setUser(user)),
    );
    return this.handleAuthErrors(request);
  }

  register(name: string, email: string, password: string): Observable<User> {
    const request = this.http.post<User>(`${environment.apiUrl}/auth/register`, { name, email, password }).pipe(
      tap(user => this.setUser(user)),
    );
    return this.handleAuthErrors(request);
  }

  getErrorMessage(error: unknown, fallback = 'AUTH.LOGIN_FAILED'): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) return 'AUTH.BACKEND_UNAVAILABLE';
      const message: unknown = error.error?.message;
      if (typeof message === 'string' && message.trim()) {
        return AUTH_ERROR_KEYS[message] ?? 'AUTH.SERVER_ERROR';
      }
    }
    return fallback;
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem(USER_STORAGE_KEY);
    this.toast.show('AUTH.LOGGED_OUT', 'info');
  }

  private setUser(user: User): void {
    this.currentUser.set(user);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    this.toast.show(user.name ? 'AUTH.WELCOME' : 'AUTH.WELCOME_ANONYMOUS', 'success', { name: user.name });
  }

  private handleAuthErrors<T>(request: Observable<T>): Observable<T> {
    return request.pipe(catchError((error: unknown) => {
      this.toast.show(this.getErrorMessage(error), 'error');
      return throwError(() => error);
    }));
  }

  private readStoredUser(): User | null {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      if (!saved) return null;
      const user: unknown = JSON.parse(saved);
      if (typeof user === 'object' && user !== null && 'id' in user && 'name' in user && 'email' in user &&
        typeof user.id === 'number' && typeof user.name === 'string' && typeof user.email === 'string') {
        return { id: user.id, name: user.name, email: user.email };
      }
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
    return null;
  }
}
