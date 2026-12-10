import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (auth.currentUser()) return true;

  inject(ToastService).show('Effettua il login per vendere un prodotto', 'info');
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: '/sell' } });
};
