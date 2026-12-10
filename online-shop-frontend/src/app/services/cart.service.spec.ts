import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Product } from '../models/product.model';
import { CartService } from './cart.service';
import { ToastService } from './toast.service';

describe('CartService', () => {
  const product: Product = {
    id: 8,
    name: 'Aurora Headphones',
    description: 'Wireless headphones',
    price: 49.9,
    category: 'Audio',
    imageUrl: '/headphones.jpg',
    stock: 2,
  };
  let cart: CartService;

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.removeItem('orbit-shop-cart');
    TestBed.configureTestingModule({ providers: [CartService, ToastService] });
    cart = TestBed.inject(CartService);
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it('updates the item count and total without exceeding stock', () => {
    cart.add(product);
    cart.add(product);
    cart.add(product);

    expect(cart.itemCount()).toBe(2);
    expect(cart.total()).toBe(99.8);
  });

  it('removes the item when its quantity is decreased to zero', () => {
    cart.add(product);
    cart.decrease(product.id);

    expect(cart.items()).toEqual([]);
    expect(cart.itemCount()).toBe(0);
    expect(localStorage.getItem('orbit-shop-cart')).toBe('[]');
  });
});
