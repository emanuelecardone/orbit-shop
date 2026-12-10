import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { Product } from '../../models/product.model';
import { fallbackImageForCategory } from '../../models/product-image';
import { AppPreferencesService } from '../../services/app-preferences.service';
import { CartService } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-cart-page',
  imports: [CurrencyPipe, RouterLink, TranslatePipe],
  template: `
    <main class="mx-auto min-h-[80vh] max-w-7xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
      <p class="text-xs font-medium uppercase tracking-[.24em] text-cyan-200">{{ 'CART.EYEBROW' | translate }}</p>
      <h1 class="mt-3 text-3xl font-semibold text-white sm:text-4xl">{{ 'CART.TITLE' | translate }}</h1>
      @if (cart.items().length === 0) {
        <section class="mt-9 rounded-3xl border border-white/10 bg-slate-900/60 px-6 py-16 text-center">
          <div class="mx-auto grid size-14 place-items-center rounded-2xl bg-white/5 text-2xl text-cyan-200" aria-hidden="true">⌑</div>
          <h2 class="mt-5 text-xl font-medium text-white">{{ 'CART.EMPTY_TITLE' | translate }}</h2>
          <p class="mt-2 text-sm text-slate-400">{{ 'CART.EMPTY_HINT' | translate }}</p>
          <a routerLink="/" class="mt-6 inline-flex rounded-xl bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950">{{ 'CART.BACK_TO_SHOP' | translate }}</a>
        </section>
      } @else {
        <div class="mt-9 grid items-start gap-6 lg:grid-cols-[1fr_21rem]">
          <section class="space-y-3" [attr.aria-label]="'CART.ITEMS' | translate">
            @for (item of cart.items(); track item.product.id) {
              <article class="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-900/60 p-4 sm:flex-row sm:items-center sm:p-5">
                      <div class="relative size-20 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-slate-800 to-indigo-950">
                        @if (failedFallbackImageIds().includes(item.product.id)) {
                          <div class="grid size-full place-items-center text-3xl text-cyan-200" aria-hidden="true">✦</div>
                        } @else {
                          <img [src]="imageSource(item.product)" [alt]="item.product.name" width="160" height="160"
                            class="size-full object-cover" (error)="handleImageError(item.product)" />
                        }
                      </div>
                <div class="min-w-0 flex-1">
                  <p class="font-medium text-white">{{ item.product.name }}</p>
                  <p class="mt-1 text-xs text-slate-500">{{ ('CATEGORIES.' + item.product.category) | translate }} · {{ item.product.price | currency:'EUR':'symbol':'1.2-2':locale() }} {{ 'CART.EACH' | translate }}</p>
                  <p class="mt-2 font-semibold text-cyan-200">{{ item.product.price * item.quantity | currency:'EUR':'symbol':'1.2-2':locale() }}</p>
                </div>
                <div class="flex items-center gap-2">
                  <button type="button" (click)="cart.decrease(item.product.id)" class="grid size-9 cursor-pointer place-items-center rounded-lg border border-white/10 text-lg text-slate-200 hover:bg-white/5" [attr.aria-label]="'CART.DECREASE' | translate: {name: item.product.name}">−</button>
                  <span class="w-7 text-center text-sm text-white" aria-live="polite">{{ item.quantity }}</span>
                  <button type="button" (click)="cart.increase(item.product.id)" [disabled]="item.quantity >= item.product.stock" class="grid size-9 cursor-pointer place-items-center rounded-lg border border-white/10 text-lg text-slate-200 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30" [attr.aria-label]="'CART.INCREASE' | translate: {name: item.product.name}">+</button>
                  <button type="button" (click)="cart.remove(item.product.id)" class="ml-2 cursor-pointer rounded-lg px-3 py-2 text-xs text-rose-200 hover:bg-rose-300/10" [attr.aria-label]="'CART.REMOVE' | translate: {name: item.product.name}">{{ 'CART.REMOVE_BUTTON' | translate }}</button>
                </div>
              </article>
            }
            <button type="button" (click)="cart.clear()" class="mt-2 cursor-pointer rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:text-rose-200">{{ 'CART.CLEAR' | translate }}</button>
          </section>
          <aside class="sticky top-24 rounded-2xl border border-white/10 bg-slate-900/70 p-6">
            <h2 class="text-lg font-semibold text-white">{{ 'CART.SUMMARY' | translate }}</h2>
            <div class="mt-5 flex justify-between text-sm text-slate-400"><span>{{ 'CART.ITEM_COUNT' | translate }}</span><span>{{ cart.itemCount() }}</span></div>
            <div class="mt-3 flex justify-between border-t border-white/10 pt-4 text-base font-semibold text-white"><span>{{ 'CART.TOTAL' | translate }}</span><span class="text-cyan-200">{{ cart.total() | currency:'EUR':'symbol':'1.2-2':locale() }}</span></div>
            <button type="button" (click)="checkoutOpen.set(true)" class="mt-6 w-full cursor-pointer rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-4 py-3 font-semibold text-slate-950 transition hover:-translate-y-0.5">{{ 'CART.CHECKOUT' | translate }}</button>
            <p class="mt-3 text-center text-xs leading-5 text-slate-500">{{ 'CART.TEST_HINT' | translate }}</p>
          </aside>
        </div>
      }

      @if (checkoutOpen()) {
        <div class="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-sm" (click)="closeOnBackdrop($event)">
          <section role="dialog" aria-modal="true" aria-labelledby="checkout-title" class="my-auto w-full max-w-lg rounded-3xl border border-cyan-200/20 bg-slate-900 p-6 shadow-2xl shadow-cyan-950/30 sm:p-8">
            <div class="flex items-start justify-between gap-4">
              <div><p class="text-xs uppercase tracking-[.2em] text-cyan-200">{{ 'CART.PAYMENT_EYEBROW' | translate }}</p><h2 id="checkout-title" class="mt-2 text-2xl font-semibold text-white">{{ 'CART.PAYMENT_TITLE' | translate }}</h2></div>
              <button type="button" (click)="checkoutOpen.set(false)" [disabled]="isProcessingPayment()" class="cursor-pointer rounded-lg p-2 text-slate-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-40" [attr.aria-label]="'CART.CLOSE_CHECKOUT' | translate">×</button>
            </div>
            <p class="mt-3 text-sm text-slate-400">{{ 'CART.PAYMENT_INTRO' | translate }}</p>
            <div class="mt-5 grid grid-cols-2 gap-2">
              <button type="button" (click)="fillTestCard(false)" [disabled]="isProcessingPayment()" class="cursor-pointer rounded-xl border border-cyan-300/30 bg-cyan-300/5 px-3 py-2.5 text-xs font-medium text-cyan-100 hover:bg-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-40">{{ 'CART.FILL_TEST_CARD' | translate }}</button>
              <button type="button" (click)="fillTestCard(true)" [disabled]="isProcessingPayment()" class="cursor-pointer rounded-xl border border-fuchsia-300/30 bg-fuchsia-300/5 px-3 py-2.5 text-xs font-medium text-fuchsia-100 hover:bg-fuchsia-300/10 disabled:cursor-not-allowed disabled:opacity-40">{{ 'CART.DECLINED_CARD' | translate }}</button>
            </div>
            <form class="mt-5 space-y-4" (submit)="processPayment($event)">
              <label class="block text-sm text-slate-300">{{ 'CART.CARDHOLDER' | translate }}
                <input required autocomplete="cc-name" [value]="cardholder()" (input)="cardholder.set(valueFrom($event))" [placeholder]="'CART.CARDHOLDER_PLACEHOLDER' | translate" class="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300/50" />
              </label>
              <label class="block text-sm text-slate-300">{{ 'CART.CARD_NUMBER' | translate }}
                <input required inputmode="numeric" autocomplete="cc-number" maxlength="19" [value]="cardNumber()" (input)="cardNumber.set(valueFrom($event))" [placeholder]="'CART.CARD_NUMBER_PLACEHOLDER' | translate" class="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300/50" />
              </label>
              <div class="grid grid-cols-2 gap-3">
                <label class="block text-sm text-slate-300">{{ 'CART.EXPIRY' | translate }}
                  <input required autocomplete="cc-exp" maxlength="5" [value]="expiry()" (input)="expiry.set(valueFrom($event))" placeholder="12/28" class="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300/50" />
                </label>
                <label class="block text-sm text-slate-300">{{ 'CART.CVC' | translate }}
                  <input required inputmode="numeric" autocomplete="cc-csc" maxlength="4" [value]="cvc()" (input)="cvc.set(valueFrom($event))" placeholder="123" class="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300/50" />
                </label>
              </div>
              @if (paymentError()) { <p class="text-sm text-rose-200" role="alert">{{ paymentError() | translate }}</p> }
              <button type="submit" [disabled]="isProcessingPayment()" class="w-full cursor-pointer rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-4 py-3 font-semibold text-slate-950 disabled:cursor-wait disabled:opacity-50">
                {{ isProcessingPayment() ? ('CART.PAYING' | translate) : ('CART.PAY' | translate) + ' ' + (cart.total() | currency:'EUR':'symbol':'1.2-2':locale()) }}
              </button>
            </form>
            <p class="mt-4 text-center text-[11px] leading-5 text-slate-500">{{ 'CART.TEST_CARDS' | translate }}</p>
          </section>
        </div>
      }
    </main>
  `,
})
export class CartPage {
  readonly locale = inject(AppPreferencesService).locale;
  readonly cart = inject(CartService);
  readonly checkoutOpen = signal(false);
  readonly cardholder = signal('');
  readonly cardNumber = signal('');
  readonly expiry = signal('');
  readonly cvc = signal('');
  readonly paymentError = signal('');
  readonly isProcessingPayment = signal(false);
  readonly failedImageIds = signal<number[]>([]);
  readonly failedFallbackImageIds = signal<number[]>([]);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly products = inject(ProductService);

  valueFrom(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  imageSource(product: Product): string {
    const imageUrl = product.imageUrl?.trim();
    return imageUrl && !this.failedImageIds().includes(product.id)
      ? imageUrl
      : fallbackImageForCategory(product.category);
  }

  handleImageError(product: Product): void {
    if (product.imageUrl?.trim() && !this.failedImageIds().includes(product.id)) {
      this.failedImageIds.update(ids => [...ids, product.id]);
      return;
    }
    if (!this.failedFallbackImageIds().includes(product.id)) {
      this.failedFallbackImageIds.update(ids => [...ids, product.id]);
    }
  }

  fillTestCard(declined: boolean): void {
    this.cardholder.set('Test Shopper');
    this.cardNumber.set(declined ? '4000 0000 0000 0002' : '4242 4242 4242 4242');
    this.expiry.set('12/28');
    this.cvc.set('123');
    this.paymentError.set('');
  }

  closeOnBackdrop(event: MouseEvent): void {
    if (!this.isProcessingPayment() && event.target === event.currentTarget) this.checkoutOpen.set(false);
  }

  processPayment(event: Event): void {
    event.preventDefault();
    if (this.isProcessingPayment()) return;
    this.paymentError.set('');
    const number = this.cardNumber().replace(/\s/g, '');
    const expiryMatch = /^(\d{2})\/(\d{2})$/.exec(this.expiry());
    if (!this.cardholder().trim() || !/^\d{16}$/.test(number) || !expiryMatch ||
      Number(expiryMatch[1]) < 1 || Number(expiryMatch[1]) > 12 ||
      !/^\d{3,4}$/.test(this.cvc())) {
      this.paymentError.set('CART.INVALID_DETAILS');
      return;
    }
    const year = 2000 + Number(expiryMatch[2]);
    const currentDate = new Date();
    if (year < currentDate.getFullYear() || (year === currentDate.getFullYear() && Number(expiryMatch[1]) < currentDate.getMonth() + 1)) {
      this.paymentError.set('CART.EXPIRED');
      return;
    }
    if (number === '4000000000000002') {
      this.paymentError.set('CART.DECLINED');
      this.toast.show('CART.DECLINED_TOAST', 'error');
      return;
    }
    if (number !== '4242424242424242') {
      this.paymentError.set('CART.UNKNOWN_CARD');
      this.toast.show('CART.UNKNOWN_CARD_TOAST', 'error');
      return;
    }
    this.isProcessingPayment.set(true);
    void this.completeCheckout();
  }

  private async completeCheckout(): Promise<void> {
    const checkoutItems = this.cart.items().map(item => ({
      productId: item.product.id,
      quantity: item.quantity,
    }));

    try {
      await firstValueFrom(this.products.checkout(checkoutItems));
    } catch {
      this.paymentError.set('CART.CHECKOUT_FAILED');
      this.toast.show('CART.CHECKOUT_FAILED', 'error');
      this.isProcessingPayment.set(false);
      return;
    }

    let stockRefreshFailed = false;
    try {
      await firstValueFrom(this.products.refreshProducts());
    } catch {
      stockRefreshFailed = true;
    }

    const transaction = `TEST-${Date.now().toString(36).toUpperCase()}`;
    sessionStorage.setItem('orbit-shop-last-transaction', JSON.stringify({ id: transaction, total: this.cart.total() }));
    this.cart.clear(false);
    this.checkoutOpen.set(false);
    this.isProcessingPayment.set(false);
    this.toast.show(
      stockRefreshFailed
        ? 'CART.STOCK_REFRESH_FAILED'
        : 'CART.SUCCESS',
      stockRefreshFailed ? 'info' : 'success',
    );
    void this.router.navigateByUrl('/checkout-success');
  }
}
