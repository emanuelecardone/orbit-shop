import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, Observable, Subscription, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Product } from '../models/product.model';

const API_URL = `${environment.apiUrl}/products`;
const CATALOG_ERROR = 'Impossibile caricare il catalogo. Verifica che il backend sia raggiungibile.';

export interface CheckoutItem {
  productId: number;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private activeLoad?: Subscription;
  readonly products = signal<Product[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly categories = computed(() => [...new Set(this.products().map(product => product.category))].sort());

  loadProducts(search = ''): void {
    this.activeLoad?.unsubscribe();
    this.loading.set(true);
    this.error.set('');
    this.activeLoad = this.fetchProducts(search).subscribe({
      error: () => {},
    });
  }

  refreshProducts(): Observable<Product[]> {
    this.activeLoad?.unsubscribe();
    this.activeLoad = undefined;
    this.loading.set(true);
    this.error.set('');
    return this.fetchProducts();
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${API_URL}/${id}`).pipe(
      tap(product => this.products.update(products => [
        ...products.filter(item => item.id !== product.id),
        product,
      ])),
    );
  }

  createProduct(product: Omit<Product, 'id'>): Observable<Product> {
    this.activeLoad?.unsubscribe();
    this.activeLoad = undefined;
    this.loading.set(false);
    this.error.set('');
    return this.http.post<Product>(API_URL, product).pipe(
      tap(createdProduct => this.products.update(products => [
        createdProduct,
        ...products.filter(item => item.id !== createdProduct.id),
      ])),
    );
  }

  checkout(items: CheckoutItem[]): Observable<string> {
    return this.http.post(`${API_URL}/checkout`, items, { responseType: 'text' });
  }

  private fetchProducts(search = ''): Observable<Product[]> {
    return this.http.get<Product[]>(API_URL, { params: search ? { search } : {} }).pipe(
      tap(products => this.products.set(products)),
      catchError((error: unknown) => {
        this.error.set(CATALOG_ERROR);
        return throwError(() => error);
      }),
      finalize(() => this.loading.set(false)),
    );
  }
}
