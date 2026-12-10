import { Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AppPreferencesService } from '../../services/app-preferences.service';

@Component({
  selector: 'app-preferences',
  imports: [TranslatePipe],
  template: `
    <div class="fixed bottom-6 left-6 z-40">
      <div id="mobile-settings-panel" [class.hidden]="!mobileSettingsOpen()"
        class="absolute bottom-14 left-0 flex flex-col items-center gap-2 rounded-3xl border border-white/10 bg-slate-900/90 p-1.5 shadow-xl shadow-slate-950/20 backdrop-blur-xl sm:static sm:flex sm:flex-row sm:rounded-full">
        <div class="flex rounded-full bg-slate-950/60 p-1" role="group" [attr.aria-label]="'PREFERENCES.THEME' | translate">
          <button type="button" (click)="preferences.setTheme('light')" [attr.aria-label]="'PREFERENCES.LIGHT' | translate"
            [attr.aria-pressed]="preferences.theme() === 'light'"
            class="grid size-9 cursor-pointer place-items-center rounded-full text-sm transition hover:brightness-110"
            [class.bg-cyan-300]="preferences.theme() === 'light'" [class.text-slate-950]="preferences.theme() === 'light'"
            [class.text-slate-400]="preferences.theme() !== 'light'">☀</button>
          <button type="button" (click)="preferences.setTheme('dark')" [attr.aria-label]="'PREFERENCES.DARK' | translate"
            [attr.aria-pressed]="preferences.theme() === 'dark'"
            class="grid size-9 cursor-pointer place-items-center rounded-full text-sm transition hover:brightness-110"
            [class.bg-cyan-300]="preferences.theme() === 'dark'" [class.text-slate-950]="preferences.theme() === 'dark'"
            [class.text-slate-400]="preferences.theme() !== 'dark'">☾</button>
        </div>
        <div class="flex rounded-full bg-slate-950/60 p-1" role="group" [attr.aria-label]="'PREFERENCES.LANGUAGE' | translate">
          <button type="button" (click)="preferences.setLanguage('en')" [attr.aria-label]="'PREFERENCES.ENGLISH' | translate"
            [attr.aria-pressed]="preferences.language() === 'en'"
            class="cursor-pointer rounded-full px-3 py-2 text-xs font-semibold transition hover:brightness-110"
            [class.bg-cyan-300]="preferences.language() === 'en'" [class.text-slate-950]="preferences.language() === 'en'"
            [class.text-slate-400]="preferences.language() !== 'en'">EN</button>
          <button type="button" (click)="preferences.setLanguage('it')" [attr.aria-label]="'PREFERENCES.ITALIAN' | translate"
            [attr.aria-pressed]="preferences.language() === 'it'"
            class="cursor-pointer rounded-full px-3 py-2 text-xs font-semibold transition hover:brightness-110"
            [class.bg-cyan-300]="preferences.language() === 'it'" [class.text-slate-950]="preferences.language() === 'it'"
            [class.text-slate-400]="preferences.language() !== 'it'">IT</button>
        </div>
      </div>
      <button type="button" (click)="mobileSettingsOpen.update(open => !open)"
        class="preferences-settings-button grid size-11 cursor-pointer place-items-center rounded-full border border-cyan-200/40 bg-gradient-to-br from-slate-950 via-cyan-950 to-violet-950 text-cyan-50 shadow-lg shadow-cyan-950/40 backdrop-blur transition hover:-translate-y-0.5 hover:shadow-cyan-500/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 sm:hidden"
        [attr.aria-label]="(mobileSettingsOpen() ? 'PREFERENCES.CLOSE_SETTINGS' : 'PREFERENCES.OPEN_SETTINGS') | translate"
        [attr.aria-expanded]="mobileSettingsOpen()" [attr.aria-controls]="mobileSettingsOpen() ? 'mobile-settings-panel' : null">
        <svg aria-hidden="true" class="block size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M19.14 12.94a7.7 7.7 0 0 0 0-1.88l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.61-.22l-2.39.96a7.3 7.3 0 0 0-1.63-.94l-.36-2.54a.48.48 0 0 0-.49-.41h-3.76a.48.48 0 0 0-.49.41l-.36 2.54a7.3 7.3 0 0 0-1.63.94l-2.39-.96a.5.5 0 0 0-.61.22L2.72 8.84a.5.5 0 0 0 .12.64l2.03 1.58a7.7 7.7 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .61.22l2.39-.96a7.3 7.3 0 0 0 1.63.94l.36 2.54a.48.48 0 0 0 .49.41h3.76a.48.48 0 0 0 .49-.41l.36-2.54a7.3 7.3 0 0 0 1.63-.94l2.39.96a.5.5 0 0 0 .61-.22l1.92-3.32a.5.5 0 0 0-.12-.64z" />
          <circle cx="12" cy="12" r="3.5" />
        </svg>
      </button>
    </div>
  `,
})
export class PreferencesComponent {
  readonly preferences = inject(AppPreferencesService);
  readonly mobileSettingsOpen = signal(false);
}
