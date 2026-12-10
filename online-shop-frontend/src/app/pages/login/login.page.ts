import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-login-page',
  imports: [TranslatePipe],
  template: `
    <main class="grid min-h-[85vh] place-items-center px-5 pb-16 pt-28 sm:px-8">
      <section
        class="fade-up w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/75 p-6 shadow-2xl shadow-violet-950/20 backdrop-blur-xl sm:p-8"
      >
        <div class="text-center">
          <span
            class="mx-auto grid size-12 place-items-center rounded-2xl border border-cyan-300/25 bg-cyan-300/10 text-2xl text-cyan-200"
            >✦</span
          >
          <h1 class="mt-5 text-2xl font-semibold text-white">
            {{ (isRegistering() ? 'LOGIN.REGISTER_TITLE' : 'LOGIN.WELCOME_TITLE') | translate }}
          </h1>
          <p class="mt-2 text-sm text-slate-400">{{ 'LOGIN.INTRO' | translate }}</p>
        </div>
        <div
          class="mt-7 grid grid-cols-2 rounded-xl border border-white/10 bg-slate-950/60 p-1"
          role="tablist"
          [attr.aria-label]="'LOGIN.TABS' | translate"
        >
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="!isRegistering()"
            (click)="isRegistering.set(false)"
            class="rounded-lg px-3 py-2.5 text-sm transition"
            [class.bg-white/10]="!isRegistering()"
            [class.text-white]="!isRegistering()"
            [class.text-slate-400]="isRegistering()"
          >
            {{ 'LOGIN.LOGIN' | translate }}
          </button>
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="isRegistering()"
            (click)="isRegistering.set(true)"
            class="rounded-lg px-3 py-2.5 text-sm transition"
            [class.bg-white/10]="isRegistering()"
            [class.text-white]="isRegistering()"
            [class.text-slate-400]="!isRegistering()"
          >
            {{ 'LOGIN.REGISTER' | translate }}
          </button>
        </div>
        <form class="mt-6 space-y-4" (submit)="submit($event)">
          @if (isRegistering()) {
            <label class="block text-sm text-slate-300"
              >{{ 'LOGIN.NAME' | translate }}
              <input
                type="text"
                autocomplete="name"
                required
                [value]="name()"
                (input)="name.set(valueFrom($event))"
                class="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300/50"
                [placeholder]="'LOGIN.NAME_PLACEHOLDER' | translate"
              />
            </label>
          }
          <label class="block text-sm text-slate-300"
            >{{ 'LOGIN.EMAIL' | translate }}
            <input
              type="email"
              autocomplete="email"
              required
              [value]="email()"
              (input)="email.set(valueFrom($event))"
              class="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300/50"
              [placeholder]="'LOGIN.EMAIL_PLACEHOLDER' | translate"
            />
          </label>
          <label class="block text-sm text-slate-300"
            >{{ 'LOGIN.PASSWORD' | translate }}
            <input
              type="password"
              [attr.autocomplete]="isRegistering() ? 'new-password' : 'current-password'"
              required
              minlength="6"
              [value]="password()"
              (input)="password.set(valueFrom($event))"
              class="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none focus:border-cyan-300/50"
              [placeholder]="'LOGIN.PASSWORD_PLACEHOLDER' | translate"
            />
          </label>
          @if (error()) {
            <p
              class="rounded-xl border border-rose-300/20 bg-rose-300/5 px-4 py-3 text-sm text-rose-200"
              role="alert"
            >
              {{ error() | translate }}
            </p>
          }
          <button
            type="submit"
            [disabled]="loading()"
            class="w-full rounded-xl bg-gradient-to-r from-cyan-300 to-violet-300 px-4 py-3 font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-50"
          >
            {{ (loading() ? 'LOGIN.WAIT' : isRegistering() ? 'LOGIN.CREATE_ACCOUNT' : 'LOGIN.LOGIN') | translate }}
          </button>
        </form>
        @if (!isRegistering()) {
          <button
            type="button"
            (click)="useDemo()"
            class="mt-4 w-full rounded-xl border border-cyan-300/20 bg-cyan-300/5 px-4 py-3 text-sm text-cyan-100 transition hover:bg-cyan-300/10"
          >
            {{ 'LOGIN.DEMO' | translate }} <span class="font-medium">demo@shop.it / 123456</span>
          </button>
        }
      </section>
    </main>
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly products = inject(ProductService);
  private readonly cart = inject(CartService);
  readonly isRegistering = signal(false);
  readonly name = signal('');
  readonly email = signal('');
  readonly password = signal('');
  readonly loading = signal(false);
  readonly error = signal('');

  valueFrom(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  useDemo(): void {
    this.email.set('demo@shop.it');
    this.password.set('123456');
    this.authenticate();
  }

  submit(event: Event): void {
    event.preventDefault();
    this.error.set('');
    this.loading.set(true);
    const request = this.isRegistering()
      ? this.auth.register(this.name(), this.email(), this.password())
      : this.auth.login(this.email(), this.password());
    request.subscribe({
      next: () => this.continueAfterLogin(),
      error: (err) => {
        this.error.set(this.auth.getErrorMessage(err));
        this.loading.set(false);
      },
    });
  }

  private authenticate(): void {
    this.error.set('');
    this.loading.set(true);
    this.auth.login(this.email(), this.password()).subscribe({
      next: () => this.continueAfterLogin(),
      error: (err) => {
        this.error.set(this.auth.getErrorMessage(err, 'LOGIN.DEMO_LOGIN_FAILED'));
        this.loading.set(false);
      },
    });
  }

  private continueAfterLogin(): void {
    const params = this.route.snapshot.queryParamMap;
    const productId = Number(params.get('productId'));
    const requestedUrl = params.get('returnUrl') ?? '/';
    const returnUrl =
      requestedUrl.startsWith('/') && !requestedUrl.startsWith('//') ? requestedUrl : '/';
    if (Number.isInteger(productId) && productId > 0) {
      this.products.getProduct(productId).subscribe({
        next: (product) => {
          this.cart.add(product);
          void this.router.navigateByUrl(returnUrl);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('LOGIN.PRODUCT_ADD_FAILED');
          this.loading.set(false);
          void this.router.navigateByUrl(returnUrl);
        },
      });
      return;
    }
    this.loading.set(false);
    void this.router.navigateByUrl(returnUrl);
  }
}
