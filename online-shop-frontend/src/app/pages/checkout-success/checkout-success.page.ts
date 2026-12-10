import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AppPreferencesService } from '../../services/app-preferences.service';
import { CartService } from '../../services/cart.service';

interface TransactionSummary {
  id: string;
  total: number;
}

@Component({
  selector: 'app-checkout-success-page',
  imports: [CurrencyPipe, RouterLink, TranslatePipe],
  template: `
    <main class="grid min-h-[85vh] place-items-center px-5 pb-16 pt-28">
      <section class="fade-up w-full max-w-xl rounded-3xl border border-emerald-200/20 bg-slate-900/70 p-8 text-center shadow-2xl shadow-emerald-950/20 sm:p-12">
        <div class="mx-auto grid size-16 place-items-center rounded-full border border-emerald-200/30 bg-emerald-200/10 text-3xl text-emerald-200" aria-hidden="true">✓</div>
        <p class="mt-6 text-xs uppercase tracking-[.24em] text-emerald-200">{{ 'SUCCESS.EYEBROW' | translate }}</p>
        <h1 class="mt-3 text-3xl font-semibold text-white">{{ 'SUCCESS.TITLE' | translate }}</h1>
        <p class="mt-3 text-sm leading-6 text-slate-400">{{ 'SUCCESS.INTRO' | translate }}</p>
        @if (transaction(); as receipt) {
          <div class="mt-7 rounded-2xl border border-white/10 bg-slate-950/60 p-5 text-left">
            <div class="flex justify-between gap-4 text-sm"><span class="text-slate-500">{{ 'SUCCESS.TRANSACTION_ID' | translate }}</span><span class="font-mono text-slate-200">{{ receipt.id }}</span></div>
            <div class="mt-3 flex justify-between gap-4 text-sm"><span class="text-slate-500">{{ 'SUCCESS.TOTAL' | translate }}</span><span class="font-semibold text-emerald-200">{{ receipt.total | currency:'EUR':'symbol':'1.2-2':locale() }}</span></div>
          </div>
        }
        <a routerLink="/" class="mt-8 inline-flex rounded-xl bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200">{{ 'SUCCESS.CONTINUE' | translate }}</a>
      </section>
    </main>
  `,
})
export class CheckoutSuccessPage {
  private readonly cart = inject(CartService);
  readonly locale = inject(AppPreferencesService).locale;
  readonly transaction = signal<TransactionSummary | null>(this.readTransaction());

  constructor() {
    this.cart.clear(false);
    sessionStorage.removeItem('orbit-shop-last-transaction');
  }

  private readTransaction(): TransactionSummary | null {
    try {
      const saved = sessionStorage.getItem('orbit-shop-last-transaction');
      if (!saved) return null;
      const value: unknown = JSON.parse(saved);
      if (typeof value === 'object' && value !== null && 'id' in value && typeof value.id === 'string' &&
        'total' in value && typeof value.total === 'number') {
        return { id: value.id, total: value.total };
      }
    } catch {
      return null;
    }
    return null;
  }
}
