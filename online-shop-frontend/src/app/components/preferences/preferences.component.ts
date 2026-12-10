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
        class="grid size-11 cursor-pointer place-items-center rounded-full border border-white/10 bg-slate-900/90 text-lg text-slate-200 shadow-xl shadow-slate-950/20 backdrop-blur transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 sm:hidden"
        [attr.aria-label]="(mobileSettingsOpen() ? 'PREFERENCES.CLOSE_SETTINGS' : 'PREFERENCES.OPEN_SETTINGS') | translate"
        [attr.aria-expanded]="mobileSettingsOpen()" [attr.aria-controls]="mobileSettingsOpen() ? 'mobile-settings-panel' : null">⚙</button>
    </div>
  `,
})
export class PreferencesComponent {
  readonly preferences = inject(AppPreferencesService);
  readonly mobileSettingsOpen = signal(false);
}
