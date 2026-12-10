import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
      <nav class="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between px-5 sm:px-8" aria-label="Navigazione principale">
        <a routerLink="/" class="flex items-center gap-2.5 font-bold tracking-wide text-white">
          <span class="grid size-9 place-items-center rounded-xl border border-cyan-300/30 bg-cyan-300/10 text-cyan-200">✦</span>
          <span>ORBIT<span class="text-cyan-300">.</span>SHOP</span>
        </a>
        <div class="flex items-center gap-2 sm:gap-5">
          <a routerLink="/" routerLinkActive="text-cyan-200" [routerLinkActiveOptions]="{ exact: true }"
            class="rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:text-white">Shop</a>
          <a routerLink="/sell" class="rounded-full border border-violet-300/30 bg-violet-300/10 px-3 py-2 text-xs font-medium text-violet-100 transition hover:border-violet-200/50 hover:bg-violet-300/20 sm:px-4 sm:text-sm">
            + <span class="hidden sm:inline">Vendi prodotto</span><span class="sm:hidden">Vendi</span>
          </a>
          <a routerLink="/cart" class="relative rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:text-white" aria-label="Carrello">
            Carrello
            @if (cart.itemCount() > 0) {
              <span class="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-cyan-300 px-1 text-[11px] font-bold text-slate-950">{{ cart.itemCount() }}</span>
            }
          </a>
          @if (auth.currentUser(); as user) {
            <span class="hidden text-sm text-slate-400 md:inline">{{ user.name }}</span>
            <button type="button" (click)="logout()" class="rounded-full border border-white/15 px-3 py-2 text-xs text-slate-300 transition hover:border-fuchsia-300/50 hover:text-white">Logout</button>
          } @else {
            <a routerLink="/login" class="rounded-full border border-cyan-300/40 bg-cyan-300/10 px-4 py-2 text-sm font-medium text-cyan-100 transition hover:bg-cyan-300/20">Login</a>
          }
        </div>
      </nav>
    </header>
  `,
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly router = inject(Router);

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/');
  }
}
