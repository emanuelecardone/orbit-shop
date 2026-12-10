import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideRouter([]), provideTranslateService({ lang: 'en', fallbackLang: 'en' })],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the application shell', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-navbar')).toBeTruthy();
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });

  it('should toggle the compact navigation menu', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const menuButton = compiled.querySelector<HTMLButtonElement>('[aria-controls="mobile-navigation"]');

    expect(menuButton).toBeTruthy();
    expect(compiled.querySelector('#mobile-navigation')).toBeNull();

    menuButton?.click();
    fixture.detectChanges();

    expect(compiled.querySelector('#mobile-navigation')).toBeTruthy();
    expect(menuButton?.getAttribute('aria-expanded')).toBe('true');

    menuButton?.click();
    fixture.detectChanges();

    expect(compiled.querySelector('#mobile-navigation')).toBeNull();
    expect(menuButton?.getAttribute('aria-expanded')).toBe('false');
  });
});
