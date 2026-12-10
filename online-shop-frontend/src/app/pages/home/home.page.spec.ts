import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { HomePage } from './home.page';

describe('HomePage', () => {
  let fixture: ComponentFixture<HomePage>;
  let categories: ReturnType<typeof signal<string[]>>;

  beforeEach(() => {
    categories = signal(['Audio']);
    TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        provideRouter([]),
        provideTranslateService({ lang: 'en', fallbackLang: 'en' }),
        {
          provide: ProductService,
          useValue: {
            products: signal<Product[]>([]),
            loading: signal(false),
            error: signal(''),
            categories,
            loadProducts: vi.fn(),
          },
        },
      ],
    });
    fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('keeps the selected category when search results change or are cleared', () => {
    const element = fixture.nativeElement as HTMLElement;
    const categoryFilter = element.querySelector<HTMLSelectElement>('#category-filter')!;
    const search = element.querySelector<HTMLInputElement>('#product-search')!;

    categoryFilter.value = 'Audio';
    categoryFilter.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    search.value = 'prodotto inesistente';
    search.dispatchEvent(new Event('input'));
    categories.set([]);
    fixture.detectChanges();

    expect(categoryFilter.value).toBe('Audio');

    search.value = '';
    search.dispatchEvent(new Event('input'));
    categories.set(['Audio', 'Fotografia']);
    fixture.detectChanges();

    expect(categoryFilter.value).toBe('Audio');
  });

  it('scrolls to the catalog section with its header offset', () => {
    const element = fixture.nativeElement as HTMLElement;
    const catalog = element.querySelector<HTMLElement>('#catalogo')!;
    const explore = element.querySelector<HTMLAnchorElement>('a[href="#catalogo"]')!;
    const scrollIntoView = vi.fn();
    catalog.scrollIntoView = scrollIntoView;
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });

    explore.dispatchEvent(click);

    expect(click.defaultPrevented).toBe(true);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' });
    expect(catalog.classList.contains('scroll-mt-[4.5625rem]')).toBe(true);
  });
});
