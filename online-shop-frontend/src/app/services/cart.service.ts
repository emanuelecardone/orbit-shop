import { computed, inject, Injectable, signal } from '@angular/core';
import { CartItem, Product } from '../models/product.model';
import { ToastService } from './toast.service';

const CART_STORAGE_KEY = 'orbit-shop-cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly toast = inject(ToastService);
  readonly items = signal<CartItem[]>(this.readStoredItems());
  readonly itemCount = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly total = computed(() => this.items().reduce((sum, item) => sum + item.product.price * item.quantity, 0));

  add(product: Product): void {
    if (product.stock < 1) {
      this.toast.show('Questo prodotto è al momento esaurito.', 'error');
      return;
    }
    const existing = this.items().find(item => item.product.id === product.id);
    if (existing && existing.quantity >= product.stock) {
      this.toast.show(`Hai raggiunto la disponibilità massima di ${product.name}.`, 'info');
      return;
    }
    this.items.update(items => {
      if (existing) {
        return items.map(item => item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item);
      }
      return [...items, { product, quantity: 1 }];
    });
    this.persist();
    this.toast.show(`${product.name} aggiunto al carrello.`, 'success');
  }

  increase(id: number): void {
    this.items.update(items => items.map(item => item.product.id === id
      ? { ...item, quantity: Math.min(item.quantity + 1, item.product.stock) }
      : item));
    this.persist();
  }

  decrease(id: number): void {
    const item = this.items().find(entry => entry.product.id === id);
    if (!item) return;
    if (item.quantity <= 1) {
      this.remove(id);
      return;
    }
    this.items.update(items => items.map(entry => entry.product.id === id
      ? { ...entry, quantity: entry.quantity - 1 }
      : entry));
    this.persist();
    this.toast.show(`Quantità di ${item.product.name} ridotta.`, 'info');
  }

  remove(id: number): void {
    const name = this.items().find(item => item.product.id === id)?.product.name;
    this.items.update(items => items.filter(item => item.product.id !== id));
    this.persist();
    if (name) this.toast.show(`${name} rimosso dal carrello.`, 'info');
  }

  clear(showToast = true): void {
    const hadItems = this.items().length > 0;
    this.items.set([]);
    this.persist();
    if (showToast && hadItems) this.toast.show('Carrello svuotato.', 'info');
  }

  private persist(): void {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.items()));
  }

  private readStoredItems(): CartItem[] {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const value: unknown = JSON.parse(saved);
      if (!Array.isArray(value)) return [];
      return value.filter((item): item is CartItem =>
        typeof item === 'object' && item !== null &&
        'quantity' in item && typeof item.quantity === 'number' && item.quantity > 0 &&
        'product' in item && typeof item.product === 'object' && item.product !== null &&
        'id' in item.product && typeof item.product.id === 'number' &&
        'price' in item.product && typeof item.product.price === 'number',
      );
    } catch {
      return [];
    }
  }
}
