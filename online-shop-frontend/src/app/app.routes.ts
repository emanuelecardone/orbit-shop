import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home.page').then(module => module.HomePage) },
  { path: 'sell', canActivate: [authGuard], loadComponent: () => import('./pages/sell-product/sell-product.page').then(module => module.SellProductPage) },
  { path: 'products/:id', loadComponent: () => import('./pages/product-detail/product-detail.page').then(module => module.ProductDetailPage) },
  { path: 'login', loadComponent: () => import('./pages/login/login.page').then(module => module.LoginPage) },
  { path: 'cart', loadComponent: () => import('./pages/cart/cart.page').then(module => module.CartPage) },
  { path: 'checkout-success', loadComponent: () => import('./pages/checkout-success/checkout-success.page').then(module => module.CheckoutSuccessPage) },
  { path: '**', redirectTo: '' },
];
