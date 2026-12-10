import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AppPreferencesService } from '../../services/app-preferences.service';
import { fallbackImageForCategory } from '../../models/product-image';
import { ProductService } from '../../services/product.service';
import { ToastService } from '../../services/toast.service';

const CATEGORIES = ['Audio', 'Periferiche', 'Wearable', 'Accessori', 'Fotografia', 'Casa & Ufficio'];

@Component({
  selector: 'app-sell-product-page',
  imports: [CurrencyPipe, TranslatePipe],
  template: `
    <main class="mx-auto min-h-[80vh] max-w-7xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
      <div class="mx-auto max-w-4xl">
        <p class="text-xs font-medium uppercase tracking-[.24em] text-violet-200">{{ 'SELL.EYEBROW' | translate }}</p>
        <h1 class="mt-3 text-3xl font-semibold text-white sm:text-4xl">{{ 'SELL.TITLE' | translate }}</h1>
        <p class="mt-3 max-w-2xl text-sm leading-6 text-slate-400">{{ 'SELL.INTRO' | translate }}</p>

        <form class="mt-8 grid gap-6 rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-violet-950/20 backdrop-blur-md sm:p-8 lg:grid-cols-[1fr_19rem]" (submit)="submit($event)">
          <div class="space-y-5">
            <label class="block text-sm font-medium text-slate-200">{{ 'SELL.NAME' | translate }}
              <input type="text" required maxlength="120" [value]="name()" (input)="name.set(valueFrom($event))"
                [placeholder]="'SELL.NAME_PLACEHOLDER' | translate"
                class="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/10" />
            </label>

            <label class="block text-sm font-medium text-slate-200">{{ 'SELL.DESCRIPTION' | translate }}
              <textarea required rows="5" maxlength="2000" [value]="description()" (input)="description.set(valueFrom($event))"
                [placeholder]="'SELL.DESCRIPTION_PLACEHOLDER' | translate"
                class="mt-2 w-full resize-y rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/10"></textarea>
            </label>

            <div class="grid gap-4 sm:grid-cols-2">
              <label class="block text-sm font-medium text-slate-200">{{ 'SELL.PRICE' | translate }}
                <div class="relative mt-2">
                  <input type="number" required min="0.01" step="0.01" [value]="price()" (input)="price.set(valueFrom($event))"
                    [placeholder]="'SELL.PRICE_PLACEHOLDER' | translate"
                    class="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 pr-10 text-white outline-none focus:border-cyan-300/50" />
                  <span class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">€</span>
                </div>
              </label>
              <label class="block text-sm font-medium text-slate-200">{{ 'SELL.CATEGORY' | translate }}
                <select required [value]="category()" (change)="category.set(valueFrom($event))"
                  class="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300/50">
                  @for (option of categories; track option) {
                    <option [value]="option">{{ ('CATEGORIES.' + option) | translate }}</option>
                  }
                </select>
              </label>
            </div>

            <label class="block text-sm font-medium text-slate-200">{{ 'SELL.IMAGE_URL' | translate }} <span class="font-normal text-slate-500">{{ 'SELL.OPTIONAL' | translate }}</span>
              <input type="url" [value]="imageUrl()" (input)="updateImageUrl($event)"
                [placeholder]="'SELL.IMAGE_PLACEHOLDER' | translate"
                class="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/50" />
              <span class="mt-1.5 block text-xs font-normal text-slate-500">{{ 'SELL.IMAGE_HINT' | translate }}</span>
            </label>

            <label class="block max-w-xs text-sm font-medium text-slate-200">{{ 'SELL.STOCK' | translate }}
              <input type="number" required min="1" step="1" [value]="stock()" (input)="stock.set(valueFrom($event))"
                class="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300/50" />
            </label>

            @if (error()) {
              <p class="rounded-xl border border-rose-300/20 bg-rose-300/5 px-4 py-3 text-sm text-rose-200" role="alert">{{ error() | translate }}</p>
            }
            <button type="submit" [disabled]="submitting()"
              class="w-full rounded-xl bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 px-5 py-3.5 font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/15 disabled:cursor-wait disabled:opacity-50 sm:w-auto">
              {{ (submitting() ? 'SELL.PUBLISHING' : 'SELL.PUBLISH') | translate }}
            </button>
          </div>

          <aside class="lg:sticky lg:top-28 lg:self-start">
            <h2 class="text-sm font-semibold text-slate-200">{{ 'SELL.PREVIEW' | translate }}</h2>
            <div class="mt-3 overflow-hidden rounded-2xl border border-cyan-200/15 bg-slate-950/60">
              <div class="relative aspect-[4/3] overflow-hidden bg-slate-800">
                <img [src]="previewSrc()" [alt]="name().trim() || ('SELL.IMAGE_ALT' | translate)" width="640" height="480"
                  class="size-full object-cover" (error)="handlePreviewError()" [class.hidden]="previewFailed()" />
                @if (previewFailed()) {
                  <div class="absolute inset-0 grid place-items-center bg-gradient-to-br from-slate-800 to-indigo-950 text-5xl text-cyan-200/70" aria-hidden="true">✦</div>
                }
                <span class="absolute left-3 top-3 rounded-full border border-cyan-200/20 bg-slate-950/75 px-3 py-1 text-xs text-cyan-100">{{ ('CATEGORIES.' + category()) | translate }}</span>
              </div>
              <div class="p-4">
                <p class="truncate font-medium text-white">{{ name().trim() || ('SELL.PRODUCT_NAME' | translate) }}</p>
                <p class="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-slate-400">{{ description().trim() || ('SELL.PRODUCT_DESCRIPTION' | translate) }}</p>
                <div class="mt-4 flex items-center justify-between">
                  <span class="font-semibold text-cyan-200">{{ previewPrice() | currency:'EUR':'symbol':'1.2-2':locale() }}</span>
                  <span class="text-xs text-slate-500">{{ 'SELL.AVAILABLE_COUNT' | translate: {count: stock() || 0} }}</span>
                </div>
              </div>
            </div>
            <p class="mt-3 text-xs leading-5 text-slate-500">{{ 'SELL.VISIBLE_HINT' | translate }}</p>
          </aside>
        </form>
      </div>
    </main>
  `,
})
export class SellProductPage {
  readonly locale = inject(AppPreferencesService).locale;
  private readonly products = inject(ProductService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly categories = CATEGORIES;
  readonly name = signal('');
  readonly description = signal('');
  readonly price = signal('');
  readonly category = signal(CATEGORIES[0]);
  readonly imageUrl = signal('');
  readonly stock = signal('1');
  readonly submitting = signal(false);
  readonly error = signal('');
  readonly previewFailed = signal(false);
  readonly previewSrc = computed(() => {
    const url = this.imageUrl().trim();
    return url && !this.previewFailed() ? url : fallbackImageForCategory(this.category());
  });
  readonly previewPrice = computed(() => Number(this.price()) || 0);

  valueFrom(event: Event): string {
    return (event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
  }

  updateImageUrl(event: Event): void {
    this.imageUrl.set(this.valueFrom(event));
    this.previewFailed.set(false);
  }

  handlePreviewError(): void {
    if (this.imageUrl().trim() && this.previewSrc() === this.imageUrl().trim()) {
      this.previewFailed.set(true);
      return;
    }
    this.previewFailed.set(true);
  }

  submit(event: Event): void {
    event.preventDefault();
    const price = Number(this.price());
    const stock = Number(this.stock());
    if (!this.name().trim() || !this.description().trim() || !Number.isFinite(price) || price <= 0 ||
      !Number.isInteger(stock) || stock < 1) {
      this.error.set('SELL.VALIDATION');
      return;
    }

    this.error.set('');
    this.submitting.set(true);
    this.products.createProduct({
      name: this.name().trim(),
      description: this.description().trim(),
      price,
      category: this.category(),
      imageUrl: this.imageUrl().trim() || fallbackImageForCategory(this.category()),
      stock,
    }).subscribe({
      next: () => {
        this.toast.show('SELL.SUCCESS', 'success');
        void this.router.navigateByUrl('/');
      },
      error: () => {
        this.error.set('SELL.PUBLISH_FAILED');
        this.submitting.set(false);
      },
    });
  }
}
