import { Component, computed, effect, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { HomeScrollPositionService } from '../../services/home-scroll-position.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-home-page',
  imports: [ProductCardComponent, TranslatePipe],
  template: `
    <section class="relative overflow-hidden border-b border-white/5">
      <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_25%,rgba(34,211,238,.12),transparent_35%),radial-gradient(ellipse_at_18%_75%,rgba(139,92,246,.13),transparent_36%)]"></div>
      <div class="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(148,163,184,.7)_1px,transparent_1px)] [background-size:46px_46px]"></div>
      <div class="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-20 pt-32 sm:px-8 lg:min-h-[34rem] lg:grid-cols-[1.12fr_.88fr] lg:pb-24 lg:pt-36">
        <div class="fade-up">
          <span class="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/5 px-3 py-1.5 text-xs tracking-wide text-cyan-100"><span class="size-1.5 rounded-full bg-cyan-300"></span> {{ 'HOME.EYEBROW' | translate }}</span>
          <h1 class="mt-6 max-w-3xl text-5xl font-semibold leading-[1.08] tracking-tight text-white sm:text-6xl">{{ 'HOME.TITLE_START' | translate }} <span class="bg-gradient-to-r from-cyan-200 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">{{ 'HOME.TITLE_END' | translate }}</span></h1>
          <p class="mt-6 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">{{ 'HOME.INTRO' | translate }}</p>
          <a href="#catalogo" (click)="scrollToCatalog($event)" class="mt-8 inline-flex items-center gap-2 rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:bg-cyan-200">{{ 'HOME.EXPLORE' | translate }} <span aria-hidden="true">↓</span></a>
        </div>
        <div class="relative mx-auto grid aspect-square w-full max-w-[25rem] place-items-center" aria-hidden="true">
          <div class="absolute inset-3 rounded-full border border-cyan-200/10"></div>
          <div class="absolute inset-10 rounded-full border border-violet-300/15"></div>
          <div class="absolute inset-[4.5rem] rounded-full border border-dashed border-cyan-200/20"></div>
          <div class="absolute inset-[5.5rem] rounded-full bg-gradient-to-br from-cyan-400/20 via-violet-500/10 to-fuchsia-400/20 blur-2xl"></div>
          <div class="relative grid size-40 place-items-center rounded-full border border-cyan-100/20 bg-slate-900/80 text-7xl shadow-[0_0_80px_rgba(34,211,238,.14)] backdrop-blur">✦</div>
          <span class="absolute right-8 top-12 size-2 rounded-full bg-cyan-200 shadow-[0_0_18px_5px_rgba(103,232,249,.4)]"></span>
          <span class="absolute bottom-14 left-5 size-1.5 rounded-full bg-fuchsia-200 shadow-[0_0_16px_4px_rgba(232,121,249,.4)]"></span>
        </div>
      </div>
    </section>

    <section id="catalogo" class="mx-auto max-w-7xl scroll-mt-[4.5625rem] px-5 py-16 sm:px-8 sm:py-20">
      <div class="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p class="text-xs font-medium uppercase tracking-[.24em] text-cyan-200">{{ 'HOME.SELECTION' | translate }}</p>
          <h2 class="mt-3 text-3xl font-semibold text-white sm:text-4xl">{{ 'HOME.CATALOG' | translate }}</h2>
          <p class="mt-3 text-slate-400">{{ 'HOME.DESCRIPTION' | translate }}</p>
        </div>
        <div class="grid gap-3 sm:grid-cols-[minmax(14rem,1fr)_12rem]">
          <label class="sr-only" for="product-search">{{ 'HOME.SEARCH_LABEL' | translate }}</label>
          <input id="product-search" type="search" [value]="search()" (input)="updateSearch($event)" [placeholder]="'HOME.SEARCH_PLACEHOLDER' | translate"
            class="rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50 focus:ring-2 focus:ring-cyan-300/10" />
          <label class="sr-only" for="category-filter">{{ 'HOME.CATEGORY_LABEL' | translate }}</label>
          <select id="category-filter" [value]="selectedCategory()" (change)="updateCategory($event)"
            class="rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-slate-200 outline-none focus:border-cyan-300/50">
            <option value="">{{ 'HOME.ALL_CATEGORIES' | translate }}</option>
            @for (category of availableCategories(); track category) {
              <option [value]="category">{{ ('CATEGORIES.' + category) | translate }}</option>
            }
          </select>
        </div>
      </div>

      @if (productsService.loading()) {
        <div class="grid min-h-64 place-items-center text-sm text-slate-400" role="status">{{ 'HOME.LOADING' | translate }}</div>
      } @else if (productsService.error()) {
        <div class="mt-10 rounded-2xl border border-amber-300/20 bg-amber-300/5 p-6 text-amber-100" role="alert">
          <p>{{ productsService.error() | translate }}</p>
          <button type="button" (click)="productsService.loadProducts(search())" class="mt-4 rounded-lg border border-amber-200/30 px-4 py-2 text-sm hover:bg-amber-100/10">{{ 'HOME.RETRY' | translate }}</button>
        </div>
      } @else if (visibleProducts().length) {
        <div class="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          @for (product of visibleProducts(); track product.id) {
            <app-product-card [product]="product" />
          }
        </div>
      } @else {
        <div class="mt-10 rounded-2xl border border-white/10 bg-slate-900/50 px-6 py-16 text-center">
          <p class="text-lg text-slate-200">{{ 'HOME.NO_RESULTS' | translate }}</p>
          <p class="mt-2 text-sm text-slate-500">{{ 'HOME.NO_RESULTS_HINT' | translate }}</p>
        </div>
      }
    </section>
  `,
})
export class HomePage {
  readonly productsService = inject(ProductService);
  private readonly scrollPosition = inject(HomeScrollPositionService);
  readonly search = signal('');
  readonly selectedCategory = signal('');
  readonly availableCategories = computed(() => {
    const categories = this.productsService.categories();
    const selectedCategory = this.selectedCategory();
    return selectedCategory && !categories.includes(selectedCategory)
      ? [...categories, selectedCategory].sort()
      : categories;
  });
  readonly visibleProducts = computed(() => {
    const category = this.selectedCategory();
    return this.productsService.products().filter(product => !category || product.category === category);
  });

  constructor() {
    this.productsService.loadProducts();
    effect(() => {
      if (!this.productsService.loading()) this.scrollPosition.restoreAfterCatalogLoaded();
    });
  }

  updateSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.search.set(value);
    this.productsService.loadProducts(value);
  }

  updateCategory(event: Event): void {
    this.selectedCategory.set((event.target as HTMLSelectElement).value);
  }

  scrollToCatalog(event: Event): void {
    event.preventDefault();
    document.getElementById('catalogo')?.scrollIntoView({ block: 'start' });
  }
}
