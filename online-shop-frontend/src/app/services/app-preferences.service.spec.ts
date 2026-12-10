import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppPreferencesService } from './app-preferences.service';
import { ToastService } from './toast.service';

describe('AppPreferencesService', () => {
  let preferences: AppPreferencesService;
  let http: HttpTestingController;
  let toast: ToastService;
  let originalLanguage: PropertyDescriptor | undefined;

  beforeEach(() => {
    localStorage.removeItem('orbit-shop-language');
    localStorage.removeItem('orbit-shop-theme');
    originalLanguage = Object.getOwnPropertyDescriptor(navigator, 'language');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService({
          loader: provideTranslateHttpLoader({ prefix: '/i18n/', suffix: '.json', failOnError: true }),
          fallbackLang: 'en',
        }),
      ],
    });
    preferences = TestBed.inject(AppPreferencesService);
    http = TestBed.inject(HttpTestingController);
    toast = TestBed.inject(ToastService);
  });

  afterEach(() => {
    http.verify();
    localStorage.removeItem('orbit-shop-language');
    localStorage.removeItem('orbit-shop-theme');
    if (originalLanguage) Object.defineProperty(navigator, 'language', originalLanguage);
    else Reflect.deleteProperty(navigator, 'language');
  });

  it('uses Italian for an Italian browser locale and keeps dark mode as the default', async () => {
    Object.defineProperty(navigator, 'language', { configurable: true, value: 'it-IT' });

    const initialized = preferences.initialize();
    http.match('/i18n/en.json').forEach(request => request.flush({}));
    http.expectOne('/i18n/it.json').flush({});
    await initialized;

    expect(preferences.language()).toBe('it');
    expect(preferences.theme()).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(document.documentElement.lang).toBe('it');
    expect(preferences.locale()).toBe('it-IT');
  });

  it('persists manual language and theme choices', async () => {
    const initialized = preferences.initialize();
    http.match('/i18n/en.json').forEach(request => request.flush({}));
    await initialized;

    expect(preferences.language()).toBe('en');
    preferences.setTheme('light');
    preferences.setLanguage('it');
    http.match('/i18n/it.json').forEach(request => request.flush({}));

    expect(preferences.theme()).toBe('light');
    expect(preferences.language()).toBe('it');
    expect(preferences.locale()).toBe('it-IT');
    expect(localStorage.getItem('orbit-shop-theme')).toBe('light');
    expect(localStorage.getItem('orbit-shop-language')).toBe('it');
  });

  it('keeps the most recently selected language when an older load finishes later', async () => {
    const initialized = preferences.initialize();
    http.match('/i18n/en.json').forEach(request => request.flush({}));
    await initialized;

    preferences.setLanguage('it');
    const italianLoad = http.expectOne('/i18n/it.json');
    preferences.setLanguage('en');
    italianLoad.flush({});

    expect(preferences.language()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('orbit-shop-language')).toBe('en');
  });

  it('keeps the current language and reports a translation load failure', async () => {
    const initialized = preferences.initialize();
    http.match('/i18n/en.json').forEach(request => request.flush({}));
    await initialized;

    preferences.setLanguage('it');
    http.expectOne('/i18n/it.json').flush('unavailable', { status: 500, statusText: 'Server Error' });

    expect(preferences.language()).toBe('en');
    expect(toast.messages()[0]?.message).toBe('PREFERENCES.LANGUAGE_CHANGE_FAILED');
  });
});
