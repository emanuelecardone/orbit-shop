import { DOCUMENT, registerLocaleData } from '@angular/common';
import localeIt from '@angular/common/locales/it';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

export type AppLanguage = 'en' | 'it';
export type AppTheme = 'dark' | 'light';

const LANGUAGE_STORAGE_KEY = 'orbit-shop-language';
const THEME_STORAGE_KEY = 'orbit-shop-theme';

registerLocaleData(localeIt, 'it-IT');

@Injectable({ providedIn: 'root' })
export class AppPreferencesService {
  private readonly document = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly translate = inject(TranslateService);
  readonly language = signal<AppLanguage>('en');
  readonly theme = signal<AppTheme>('dark');
  readonly locale = computed(() => this.language() === 'it' ? 'it-IT' : 'en-US');

  initialize(): Promise<void> {
    const language = this.readLanguage();
    const theme = this.readTheme();
    this.language.set(language);
    this.theme.set(theme);
    this.applyTheme(theme);
    return firstValueFrom(this.translate.use(language)).then(() => this.applyLanguage(language));
  }

  setLanguage(language: AppLanguage): void {
    if (language === this.language()) return;
    this.translate.use(language).subscribe(() => {
      this.language.set(language);
      this.document.defaultView?.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
      this.applyLanguage(language);
    });
  }

  setTheme(theme: AppTheme): void {
    this.theme.set(theme);
    this.document.defaultView?.localStorage.setItem(THEME_STORAGE_KEY, theme);
    this.applyTheme(theme);
  }

  private applyTheme(theme: AppTheme): void {
    this.document.documentElement.dataset['theme'] = theme;
    this.meta.updateTag({ name: 'theme-color', content: theme === 'dark' ? '#050816' : '#f8fafc' });
  }

  private applyLanguage(language: AppLanguage): void {
    this.document.documentElement.lang = language;
    this.title.setTitle(this.translate.instant('APP.TITLE'));
    this.meta.updateTag({ name: 'description', content: this.translate.instant('APP.DESCRIPTION') });
  }

  private readLanguage(): AppLanguage {
    const stored = this.document.defaultView?.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === 'en' || stored === 'it') return stored;
    return this.document.defaultView?.navigator.language.toLowerCase().startsWith('it') ? 'it' : 'en';
  }

  private readTheme(): AppTheme {
    return this.document.defaultView?.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
  }
}
