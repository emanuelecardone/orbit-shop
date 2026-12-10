import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { describe, expect, it } from 'vitest';
import { PreferencesComponent } from './preferences.component';

describe('PreferencesComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PreferencesComponent],
      providers: [provideTranslateService({ lang: 'en', fallbackLang: 'en' })],
    });
  });

  it('opens and closes the mobile settings panel from the gear button', () => {
    const fixture = TestBed.createComponent(PreferencesComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const panel = element.querySelector<HTMLElement>('#mobile-settings-panel')!;
    const toggle = element.querySelector<HTMLButtonElement>('button[aria-expanded]')!;

    expect(element.firstElementChild?.classList.contains('z-50')).toBe(true);
    expect(panel.classList.contains('hidden')).toBe(true);
    expect(element.querySelectorAll('#mobile-settings-panel button')).toHaveLength(4);

    toggle.click();
    fixture.detectChanges();

    expect(panel.classList.contains('hidden')).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    toggle.click();
    fixture.detectChanges();

    expect(panel.classList.contains('hidden')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
});
