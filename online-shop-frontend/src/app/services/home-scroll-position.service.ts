import { Injectable, inject } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { filter } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class HomeScrollPositionService {
  private readonly router = inject(Router);
  private position = 0;
  private restorePending = false;

  constructor() {
    this.router.events.pipe(filter(event => event instanceof NavigationStart)).subscribe(() => {
      if (this.router.url === '/') {
        this.position = window.scrollY;
        this.restorePending = true;
      }
    });
  }

  restoreAfterCatalogLoaded(): void {
    if (!this.restorePending) return;

    this.restorePending = false;
    const position = this.position;
    requestAnimationFrame(() => window.scrollTo(0, position));
  }
}
