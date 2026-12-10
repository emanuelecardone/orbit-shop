import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Product } from '../../models/product.model';
import { AppPreferencesService } from '../../services/app-preferences.service';
import { fallbackImageForCategory } from '../../models/product-image';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe, RouterLink, TranslatePipe],
  template: `
    <article class="group holographic-card fade-up flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 backdrop-blur-md transition duration-300 hover:-translate-y-1.5 hover:border-cyan-300/30 hover:shadow-xl hover:shadow-cyan-500/10">
      <a [routerLink]="['/products', product().id]" class="relative block aspect-[4/3] overflow-hidden bg-slate-800/70" [attr.aria-label]="'PRODUCT.DETAILS_OF' | translate: {name: product().name}">
        <img [src]="imageSrc()" [alt]="product().name" width="640" height="480"
          class="size-full object-cover transition duration-700 group-hover:scale-105"
          (error)="handleImageError()" [class.hidden]="fallbackFailed()" />
        @if (fallbackFailed()) {
          <div class="absolute inset-0 grid place-items-center bg-gradient-to-br from-slate-800 to-indigo-950 text-5xl text-cyan-200/70" aria-hidden="true">✦</div>
        }
        <span class="absolute left-4 top-4 rounded-full border border-cyan-200/20 bg-slate-950/70 px-3 py-1 text-xs text-cyan-100 backdrop-blur">{{ ('CATEGORIES.' + product().category) | translate }}</span>
        @if (product().stock < 1) {
          <span class="absolute bottom-4 right-4 rounded-full bg-slate-950/80 px-3 py-1 text-xs text-amber-200">{{ 'PRODUCT.OUT_OF_STOCK' | translate }}</span>
        }
      </a>
      <div class="flex flex-1 flex-col p-5">
        <h3 class="line-clamp-1 text-lg font-semibold text-white">{{ product().name }}</h3>
        <p class="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-400">{{ product().description }}</p>
        <div class="mt-5 flex items-center justify-between gap-3">
          <span class="text-xl font-semibold text-cyan-200">{{ product().price | currency:'EUR':'symbol':'1.2-2':locale() }}</span>
          <span class="text-xs text-slate-500">{{ (product().stock === 1 ? 'PRODUCT.AVAILABLE_ONE' : 'PRODUCT.AVAILABLE') | translate: {count: product().stock} }}</span>
        </div>
        <div class="mt-5 grid grid-cols-2 gap-2">
          <a [routerLink]="['/products', product().id]" class="rounded-xl border border-white/10 px-3 py-2.5 text-center text-sm text-slate-200 transition hover:border-violet-300/40 hover:bg-white/5">{{ 'PRODUCT.VIEW_INFO' | translate }}</a>
          <button type="button" (click)="addToCart()" [disabled]="product().stock < 1"
            class="cursor-pointer rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-2 py-2.5 text-xs font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-40">{{ 'PRODUCT.ADD_TO_CART' | translate }}</button>
        </div>
      </div>
    </article>
  `,
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
  readonly locale = inject(AppPreferencesService).locale;
  readonly failedImageUrl = signal('');
  readonly fallbackFailed = signal(false);
  readonly imageSrc = computed(() => {
    const source = this.product().imageUrl?.trim();
    return !source || source === this.failedImageUrl()
      ? fallbackImageForCategory(this.product().category)
      : source;
  });
  private readonly auth = inject(AuthService);
  private readonly cart = inject(CartService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  handleImageError(): void {
    const source = this.product().imageUrl?.trim();
    if (source && this.imageSrc() === source) {
      this.failedImageUrl.set(source);
      return;
    }
    this.fallbackFailed.set(true);
  }

  addToCart(): void {
    if (!this.auth.currentUser()) {
      this.toast.show('AUTH.LOGIN_TO_ADD', 'info');
      void this.router.navigate(['/login'], { queryParams: { productId: this.product().id, returnUrl: '/' } });
      return;
    }
    this.cart.add(this.product());
  }
}
