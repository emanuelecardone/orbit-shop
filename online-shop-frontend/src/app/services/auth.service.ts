import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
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
    return this.http.post<User>(`${environment.apiUrl}/auth/login`, { email, password }).pipe(
      tap(user => this.setUser(user)),
    );
  }

  register(name: string, email: string, password: string): Observable<User> {
    return this.http.post<User>(`${environment.apiUrl}/auth/register`, { name, email, password }).pipe(
      tap(user => this.setUser(user)),
    );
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
