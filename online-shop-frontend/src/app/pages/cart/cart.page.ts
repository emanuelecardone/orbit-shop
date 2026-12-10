import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Product } from '../../models/product.model';
import { fallbackImageForCategory } from '../../models/product-image';
import { CartService } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-cart-page',
  imports: [CurrencyPipe, RouterLink],
  template: `
    <main class="mx-auto min-h-[80vh] max-w-7xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
      <p class="text-xs font-medium uppercase tracking-[.24em] text-cyan-200">Il tuo spazio</p>
      <h1 class="mt-3 text-3xl font-semibold text-white sm:text-4xl">Carrello</h1>
      @if (cart.items().length === 0) {
        <section class="mt-9 rounded-3xl border border-white/10 bg-slate-900/60 px-6 py-16 text-center">
          <div class="mx-auto grid size-14 place-items-center rounded-2xl bg-white/5 text-2xl text-cyan-200" aria-hidden="true">⌑</div>
          <h2 class="mt-5 text-xl font-medium text-white">Il tuo carrello è vuoto</h2>
          <p class="mt-2 text-sm text-slate-400">Esplora il catalogo e trova qualcosa che ti ispira.</p>
          <a routerLink="/" class="mt-6 inline-flex rounded-xl bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950">Torna allo shop</a>
        </section>
      } @else {
        <div class="mt-9 grid items-start gap-6 lg:grid-cols-[1fr_21rem]">
          <section class="space-y-3" aria-label="Prodotti nel carrello">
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
                  <p class="mt-1 text-xs text-slate-500">{{ item.product.category }} · {{ item.product.price | currency:'EUR':'symbol':'1.2-2' }} cad.</p>
                  <p class="mt-2 font-semibold text-cyan-200">{{ item.product.price * item.quantity | currency:'EUR':'symbol':'1.2-2' }}</p>
                </div>
                <div class="flex items-center gap-2">
                  <button type="button" (click)="cart.decrease(item.product.id)" class="grid size-9 cursor-pointer place-items-center rounded-lg border border-white/10 text-lg text-slate-200 hover:bg-white/5" [attr.aria-label]="'Diminuisci quantità di ' + item.product.name">−</button>
                  <span class="w-7 text-center text-sm text-white" aria-live="polite">{{ item.quantity }}</span>
                  <button type="button" (click)="cart.increase(item.product.id)" [disabled]="item.quantity >= item.product.stock" class="grid size-9 cursor-pointer place-items-center rounded-lg border border-white/10 text-lg text-slate-200 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30" [attr.aria-label]="'Aumenta quantità di ' + item.product.name">+</button>
                  <button type="button" (click)="cart.remove(item.product.id)" class="ml-2 cursor-pointer rounded-lg px-3 py-2 text-xs text-rose-200 hover:bg-rose-300/10" [attr.aria-label]="'Rimuovi ' + item.product.name">Rimuovi</button>
                </div>
              </article>
            }
            <button type="button" (click)="cart.clear()" class="mt-2 cursor-pointer rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:text-rose-200">Svuota carrello</button>
          </section>
          <aside class="sticky top-24 rounded-2xl border border-white/10 bg-slate-900/70 p-6">
            <h2 class="text-lg font-semibold text-white">Riepilogo</h2>
            <div class="mt-5 flex justify-between text-sm text-slate-400"><span>Articoli</span><span>{{ cart.itemCount() }}</span></div>
            <div class="mt-3 flex justify-between border-t border-white/10 pt-4 text-base font-semibold text-white"><span>Totale</span><span class="text-cyan-200">{{ cart.total() | currency:'EUR':'symbol':'1.2-2' }}</span></div>
            <button type="button" (click)="checkoutOpen.set(true)" class="mt-6 w-full cursor-pointer rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-4 py-3 font-semibold text-slate-950 transition hover:-translate-y-0.5">Procedi al pagamento con Stripe</button>
            <p class="mt-3 text-center text-xs leading-5 text-slate-500">Checkout dimostrativo in modalità test. Nessun addebito reale.</p>
          </aside>
        </div>
      }

      @if (checkoutOpen()) {
        <div class="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-sm" (click)="closeOnBackdrop($event)">
          <section role="dialog" aria-modal="true" aria-labelledby="checkout-title" class="my-auto w-full max-w-lg rounded-3xl border border-cyan-200/20 bg-slate-900 p-6 shadow-2xl shadow-cyan-950/30 sm:p-8">
            <div class="flex items-start justify-between gap-4">
              <div><p class="text-xs uppercase tracking-[.2em] text-cyan-200">Stripe · Test mode</p><h2 id="checkout-title" class="mt-2 text-2xl font-semibold text-white">Pagamento sicuro</h2></div>
              <button type="button" (click)="checkoutOpen.set(false)" [disabled]="isProcessingPayment()" class="cursor-pointer rounded-lg p-2 text-slate-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-40" aria-label="Chiudi checkout">×</button>
            </div>
            <p class="mt-3 text-sm text-slate-400">Simulazione locale per test. Inserisci una carta test; non vengono effettuate transazioni reali.</p>
            <div class="mt-5 grid grid-cols-2 gap-2">
              <button type="button" (click)="fillTestCard(false)" [disabled]="isProcessingPayment()" class="cursor-pointer rounded-xl border border-cyan-300/30 bg-cyan-300/5 px-3 py-2.5 text-xs font-medium text-cyan-100 hover:bg-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-40">Compila carta Test Stripe</button>
              <button type="button" (click)="fillTestCard(true)" [disabled]="isProcessingPayment()" class="cursor-pointer rounded-xl border border-fuchsia-300/30 bg-fuchsia-300/5 px-3 py-2.5 text-xs font-medium text-fuchsia-100 hover:bg-fuchsia-300/10 disabled:cursor-not-allowed disabled:opacity-40">Carta rifiutata</button>
            </div>
            <form class="mt-5 space-y-4" (submit)="processPayment($event)">
              <label class="block text-sm text-slate-300">Intestatario
                <input required autocomplete="cc-name" [value]="cardholder()" (input)="cardholder.set(valueFrom($event))" placeholder="Nome Cognome" class="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300/50" />
              </label>
              <label class="block text-sm text-slate-300">Numero carta
                <input required inputmode="numeric" autocomplete="cc-number" maxlength="19" [value]="cardNumber()" (input)="cardNumber.set(valueFrom($event))" placeholder="4242 4242 4242 4242" class="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300/50" />
              </label>
              <div class="grid grid-cols-2 gap-3">
                <label class="block text-sm text-slate-300">Scadenza
                  <input required autocomplete="cc-exp" maxlength="5" [value]="expiry()" (input)="expiry.set(valueFrom($event))" placeholder="12/28" class="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300/50" />
                </label>
                <label class="block text-sm text-slate-300">CVC
                  <input required inputmode="numeric" autocomplete="cc-csc" maxlength="4" [value]="cvc()" (input)="cvc.set(valueFrom($event))" placeholder="123" class="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300/50" />
                </label>
              </div>
              @if (paymentError()) { <p class="text-sm text-rose-200" role="alert">{{ paymentError() }}</p> }
              <button type="submit" [disabled]="isProcessingPayment()" class="w-full cursor-pointer rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-4 py-3 font-semibold text-slate-950 disabled:cursor-wait disabled:opacity-50">
                {{ isProcessingPayment() ? 'Conferma pagamento...' : 'Paga ' + (cart.total() | currency:'EUR':'symbol':'1.2-2') }}
              </button>
            </form>
            <p class="mt-4 text-center text-[11px] leading-5 text-slate-500">Carte test: 4242 4242 4242 4242 · rifiutata: 4000 0000 0000 0002 · scadenza futura · CVC 123</p>
          </section>
        </div>
      }
    </main>
  `,
})
export class CartPage {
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
      this.paymentError.set('Controlla i dati: carta a 16 cifre, scadenza MM/AA e CVC valido.');
      return;
    }
    const year = 2000 + Number(expiryMatch[2]);
    const currentDate = new Date();
    if (year < currentDate.getFullYear() || (year === currentDate.getFullYear() && Number(expiryMatch[1]) < currentDate.getMonth() + 1)) {
      this.paymentError.set('La carta è scaduta. Inserisci una data futura.');
      return;
    }
    if (number === '4000000000000002') {
      this.paymentError.set('Pagamento rifiutato: la carta test è stata rifiutata.');
      this.toast.show('Pagamento rifiutato dalla carta test. Prova con la carta 4242.', 'error');
      return;
    }
    if (number !== '4242424242424242') {
      this.paymentError.set('Carta non riconosciuta in modalità test. Usa la carta 4242 4242 4242 4242.');
      this.toast.show('Carta non riconosciuta in modalità test.', 'error');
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
      const message = 'Checkout non completato dal server. Verifica la disponibilità dei prodotti e riprova.';
      this.paymentError.set(message);
      this.toast.show(message, 'error');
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
        ? 'Pagamento completato, ma non è stato possibile aggiornare lo stock. Ricarica lo shop.'
        : 'Pagamento test completato con successo!',
      stockRefreshFailed ? 'info' : 'success',
    );
    void this.router.navigateByUrl('/checkout-success');
  }
}
