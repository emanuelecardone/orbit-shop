import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { User } from '../models/product.model';
import { ToastService } from './toast.service';

const USER_STORAGE_KEY = 'orbit-shop-user';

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

  getErrorMessage(error: unknown, fallback = 'Accesso non riuscito.'): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) return 'Verifica che il backend sia attivo';
      const message: unknown = error.error?.message;
      if (typeof message === 'string' && message.trim()) return message;
    }
    return fallback;
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem(USER_STORAGE_KEY);
    this.toast.show('Hai effettuato il logout.', 'info');
  }

  private setUser(user: User): void {
    this.currentUser.set(user);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    this.toast.show(`Benvenuto${user.name ? `, ${user.name}` : ''}!`, 'success');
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
