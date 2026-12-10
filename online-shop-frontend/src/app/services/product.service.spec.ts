import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { Product } from '../models/product.model';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProductService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts a product and immediately adds the response to the catalog signal', () => {
    const newProduct: Omit<Product, 'id'> = {
      name: 'Studio Camera',
      description: 'Camera for content creation',
      price: 249.9,
      category: 'Fotografia',
      imageUrl: '/images/fallback-fotografia.svg',
      stock: 3,
    };
    let response: Product | undefined;

    service.createProduct(newProduct).subscribe(product => response = product);
    const request = http.expectOne(`${environment.apiUrl}/products`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(newProduct);
    request.flush({ ...newProduct, id: 21 });

    expect(response?.id).toBe(21);
    expect(service.products()).toEqual([{ ...newProduct, id: 21 }]);
  });

  it('posts checkout line items to the backend without wrapping the array', () => {
    const checkoutItems = [{ productId: 7, quantity: 2 }];

    service.checkout(checkoutItems).subscribe();
    const request = http.expectOne(`${environment.apiUrl}/products/checkout`);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual([{ productId: 7, quantity: 2 }]);
    request.flush('ok');
  });

  it('refreshes and replaces the catalog signal with current stock data', () => {
    const products: Product[] = [{
      id: 7,
      name: 'Updated stock item',
      description: 'Current availability',
      price: 12,
      category: 'Audio',
      imageUrl: '/images/fallback-audio.svg',
      stock: 4,
    }];

    service.refreshProducts().subscribe();
    const request = http.expectOne(`${environment.apiUrl}/products`);
    expect(request.request.method).toBe('GET');
    request.flush(products);

    expect(service.products()).toEqual(products);
    expect(service.loading()).toBe(false);
  });
});
