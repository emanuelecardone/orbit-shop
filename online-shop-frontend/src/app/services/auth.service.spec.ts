import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;
  let toast: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    toast = TestBed.inject(ToastService);
  });

  afterEach(() => http.verify());

  it('shows the server message for failed login and registration requests', () => {
    service.login('user@example.com', 'wrong-password').subscribe({ error: () => undefined });
    http.expectOne(`${environment.apiUrl}/auth/login`).flush(
      { message: 'Password errata' },
      { status: 401, statusText: 'Unauthorized' },
    );

    service.register('User', 'user@example.com', 'password').subscribe({ error: () => undefined });
    http.expectOne(`${environment.apiUrl}/auth/register`).flush(
      { message: 'Email già registrata' },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(toast.messages().map(message => message.message)).toEqual([
      'Password errata',
      'Email già registrata',
    ]);
  });

  it('uses the backend availability message only for status zero errors', () => {
    service.login('user@example.com', 'password').subscribe({ error: () => undefined });
    http.expectOne(`${environment.apiUrl}/auth/login`).error(new ProgressEvent('error'));

    expect(toast.messages()[0]?.message).toBe('Verifica che il backend sia attivo');
    expect(service.getErrorMessage(new HttpErrorResponse({ status: 401, error: {} }))).toBe('Accesso non riuscito.');
  });
});
