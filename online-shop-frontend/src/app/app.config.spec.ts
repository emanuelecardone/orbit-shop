import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { retryGetInterceptor } from './app.config';

describe('retryGetInterceptor', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([retryGetInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  it('retries failed GET requests three times with a 2500ms delay', () => {
    const client = TestBed.inject(HttpClient);
    let failed = false;
    client.get('/products').subscribe({ error: () => failed = true });

    for (let attempt = 0; attempt < 3; attempt++) {
      http.expectOne('/products').error(new ProgressEvent('error'));
      vi.advanceTimersByTime(2499);
      expect(http.match('/products')).toHaveLength(0);
      vi.advanceTimersByTime(1);
    }

    http.expectOne('/products').error(new ProgressEvent('error'));
    expect(failed).toBe(true);
  });

  it('does not retry POST requests', () => {
    const client = TestBed.inject(HttpClient);
    let failed = false;
    client.post('/products', {}).subscribe({ error: () => failed = true });

    http.expectOne('/products').error(new ProgressEvent('error'));

    expect(failed).toBe(true);
    expect(http.match('/products')).toHaveLength(0);
  });
});
