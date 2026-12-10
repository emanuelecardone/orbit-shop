import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  template: `
    <div class="fixed bottom-24 left-6 z-50 flex w-[min(24rem,calc(100vw-3rem))] flex-col gap-3" aria-live="polite" aria-atomic="false">
      @for (toast of toastService.messages(); track toast.id) {
        <div class="toast-enter flex items-center gap-3 rounded-2xl border bg-slate-900/95 px-4 py-3.5 text-sm text-slate-100 shadow-2xl backdrop-blur-xl"
          [class.toast-leave]="toast.leaving"
          [class.border-cyan-300/50]="toast.kind === 'success'"
          [class.shadow-cyan-500/10]="toast.kind === 'success'"
          [class.border-amber-300/50]="toast.kind === 'info'"
          [class.border-fuchsia-300/50]="toast.kind === 'error'"
          role="status">
          <span class="grid size-7 shrink-0 place-items-center rounded-full bg-white/5 text-cyan-200" aria-hidden="true">
            {{ toast.kind === 'success' ? '✓' : toast.kind === 'error' ? '!' : 'i' }}
          </span>
          <p class="flex-1">{{ toast.message | translate:toast.params }}</p>
          <button type="button" (click)="toastService.dismiss(toast.id)" class="rounded p-1 text-slate-400 hover:text-white" [attr.aria-label]="'TOAST.CLOSE' | translate">×</button>
        </div>
      }
    </div>
  `,
  imports: [TranslatePipe],
})
export class ToastComponent {
  readonly toastService = inject(ToastService);
}
