import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Product } from '../../models/product.model';
import { AppPreferencesService } from '../../services/app-preferences.service';
import { fallbackImageForCategory } from '../../models/product-image';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-product-detail-page',
  imports: [CurrencyPipe, RouterLink, TranslatePipe],
  template: `
    <main class="mx-auto min-h-[75vh] max-w-7xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
      <a routerLink="/" class="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-200"><span aria-hidden="true">←</span> {{ 'PRODUCT.BACK_TO_SHOP' | translate }}</a>
      @if (loading()) {
        <div class="grid min-h-96 place-items-center text-slate-400" role="status">{{ 'PRODUCT.LOADING' | translate }}</div>
      } @else if (error()) {
        <div class="mt-10 rounded-2xl border border-amber-300/20 bg-slate-900/60 p-8 text-amber-100" role="alert">{{ error() | translate }}</div>
      } @else if (product(); as item) {
        <section class="fade-up mt-8 grid gap-10 rounded-[2rem] border border-white/10 bg-slate-900/60 p-5 backdrop-blur-md sm:p-8 lg:grid-cols-2 lg:gap-14 lg:p-12">
          <div class="relative aspect-square overflow-hidden rounded-3xl bg-slate-800">
            <img [src]="imageSrc()" [alt]="item.name" width="900" height="900" class="size-full object-cover"
              (error)="handleImageError()" [class.hidden]="fallbackFailed()" />
            @if (fallbackFailed()) {
              <div class="absolute inset-0 grid place-items-center bg-gradient-to-br from-slate-800 to-indigo-950 text-7xl text-cyan-200/70" aria-hidden="true">✦</div>
            }
          </div>
          <div class="flex flex-col justify-center">
            <span class="w-fit rounded-full border border-violet-300/25 bg-violet-300/5 px-3 py-1.5 text-xs text-violet-100">{{ ('CATEGORIES.' + item.category) | translate }}</span>
            <h1 class="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{{ item.name }}</h1>
            <p class="mt-6 whitespace-pre-line text-base leading-8 text-slate-400">{{ item.description }}</p>
            <div class="mt-8 flex items-end justify-between border-t border-white/10 pt-6">
              <span class="text-3xl font-semibold text-cyan-200">{{ item.price | currency:'EUR':'symbol':'1.2-2':locale() }}</span>
              <span class="text-sm" [class.text-emerald-200]="item.stock > 0" [class.text-amber-200]="item.stock < 1">{{ item.stock > 0 ? ((item.stock === 1 ? 'PRODUCT.AVAILABLE_ONE' : 'PRODUCT.AVAILABLE') | translate: {count: item.stock}) : ('PRODUCT.NOT_AVAILABLE' | translate) }}</span>
            </div>
            <button type="button" (click)="addToCart(item)" [disabled]="item.stock < 1"
              class="mt-7 cursor-pointer rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-6 py-3.5 font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-40">{{ 'PRODUCT.ADD_TO_CART' | translate }}</button>
          </div>
        </section>
      }
    </main>
  `,
})
export class ProductDetailPage {
  readonly locale = inject(AppPreferencesService).locale;
  private readonly route = inject(ActivatedRoute);
  private readonly products = inject(ProductService);
  private readonly auth = inject(AuthService);
  private readonly cart = inject(CartService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly failedImageUrl = signal('');
  readonly fallbackFailed = signal(false);
  readonly imageSrc = computed(() => {
    const item = this.product();
    const source = item?.imageUrl?.trim();
    return !item || !source || source === this.failedImageUrl()
      ? fallbackImageForCategory(item?.category ?? '')
      : source;
  });

  constructor() {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));
      if (!Number.isInteger(id) || id < 1) {
        this.error.set('PRODUCT.INVALID');
        this.loading.set(false);
        return;
      }
      this.loading.set(true);
      this.products.getProduct(id).subscribe({
        next: product => {
          this.product.set(product);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('PRODUCT.NOT_FOUND');
          this.loading.set(false);
        },
      });
    });
  }

  addToCart(product: Product): void {
    if (!this.auth.currentUser()) {
      this.toast.show('AUTH.LOGIN_TO_ADD', 'info');
      void this.router.navigate(['/login'], { queryParams: { productId: product.id, returnUrl: `/products/${product.id}` } });
      return;
    }
    this.cart.add(product);
  }

  handleImageError(): void {
    const source = this.product()?.imageUrl?.trim();
    if (source && this.imageSrc() === source) {
      this.failedImageUrl.set(source);
      return;
    }
    this.fallbackFailed.set(true);
  }
}
