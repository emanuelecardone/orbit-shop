import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, TranslatePipe],
  template: `
    <header class="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
      <nav class="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between px-4 sm:px-8" [attr.aria-label]="'NAV.LABEL' | translate">
        <a routerLink="/" class="flex items-center gap-2.5 font-bold tracking-wide text-white">
          <span class="grid size-9 place-items-center rounded-xl border border-cyan-300/30 bg-cyan-300/10 text-cyan-200">✦</span>
          <span>ORBIT<span class="text-cyan-300">.</span>SHOP</span>
        </a>
        <div class="hidden items-center gap-2 sm:flex sm:gap-5">
          <a routerLink="/" routerLinkActive="text-cyan-200" [routerLinkActiveOptions]="{ exact: true }"
            class="rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:text-white">{{ 'NAV.SHOP' | translate }}</a>
          <a routerLink="/sell" class="rounded-full border border-violet-300/30 bg-violet-300/10 px-3 py-2 text-xs font-medium text-violet-100 transition hover:border-violet-200/50 hover:bg-violet-300/20 sm:px-4 sm:text-sm">
            + <span class="hidden sm:inline">{{ 'NAV.SELL' | translate }}</span><span class="sm:hidden">{{ 'NAV.SELL_SHORT' | translate }}</span>
          </a>
          <a routerLink="/cart" class="relative rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:text-white" [attr.aria-label]="'NAV.CART' | translate">
            {{ 'NAV.CART' | translate }}
            @if (cart.itemCount() > 0) {
              <span class="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-cyan-300 px-1 text-[11px] font-bold text-slate-950">{{ cart.itemCount() }}</span>
            }
          </a>
          @if (auth.currentUser(); as user) {
            <span class="hidden text-sm text-slate-400 md:inline">{{ user.name }}</span>
            <button type="button" (click)="logout()" class="rounded-full border border-white/15 px-3 py-2 text-xs text-slate-300 transition hover:border-fuchsia-300/50 hover:text-white">{{ 'NAV.LOGOUT' | translate }}</button>
          } @else {
            <a routerLink="/login" class="rounded-full border border-cyan-300/40 bg-cyan-300/10 px-4 py-2 text-sm font-medium text-cyan-100 transition hover:bg-cyan-300/20">{{ 'NAV.LOGIN' | translate }}</a>
          }
        </div>
        <button type="button" (click)="mobileMenuOpen.update(open => !open)"
          class="grid size-10 place-items-center rounded-xl border border-white/10 text-xl text-slate-200 transition hover:bg-white/5 sm:hidden"
          [attr.aria-expanded]="mobileMenuOpen()" aria-controls="mobile-navigation" [attr.aria-label]="'NAV.MENU' | translate">
          {{ mobileMenuOpen() ? '×' : '☰' }}
        </button>
      </nav>
      @if (mobileMenuOpen()) {
        <div id="mobile-navigation" class="border-t border-white/10 bg-slate-950/95 px-4 pb-4 pt-2 shadow-xl backdrop-blur-xl sm:hidden">
          <a routerLink="/" routerLinkActive="text-cyan-200" [routerLinkActiveOptions]="{ exact: true }"
            (click)="mobileMenuOpen.set(false)" class="block rounded-lg px-3 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">{{ 'NAV.SHOP' | translate }}</a>
          <a routerLink="/sell" (click)="mobileMenuOpen.set(false)"
            class="mt-1 block rounded-lg px-3 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">{{ 'NAV.SELL' | translate }}</a>
          <a routerLink="/cart" (click)="mobileMenuOpen.set(false)"
            class="mt-1 flex items-center justify-between rounded-lg px-3 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">
            {{ 'NAV.CART' | translate }} <span class="rounded-full bg-cyan-300 px-2 py-0.5 text-xs font-bold text-slate-950">{{ cart.itemCount() }}</span>
          </a>
          @if (auth.currentUser(); as user) {
            <div class="mt-1 flex items-center justify-between gap-3 px-3 py-3">
              <span class="truncate text-sm text-slate-400">{{ user.name }}</span>
              <button type="button" (click)="logout(); mobileMenuOpen.set(false)"
                class="rounded-full border border-white/15 px-3 py-2 text-xs text-slate-300 transition hover:border-fuchsia-300/50 hover:text-white">{{ 'NAV.LOGOUT' | translate }}</button>
            </div>
          } @else {
            <a routerLink="/login" (click)="mobileMenuOpen.set(false)"
              class="mt-1 block rounded-lg px-3 py-3 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">{{ 'NAV.LOGIN' | translate }}</a>
          }
        </div>
      }
    </header>
  `,
})
export class NavbarComponent {
  readonly mobileMenuOpen = signal(false);
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly router = inject(Router);

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/');
  }
}
