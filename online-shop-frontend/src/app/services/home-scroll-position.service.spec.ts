import { TestBed } from '@angular/core/testing';
import { NavigationStart, Router, RouterEvent } from '@angular/router';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HomeScrollPositionService } from './home-scroll-position.service';

describe('HomeScrollPositionService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('restores the saved home scroll position after returning to the catalog', () => {
    const events = new Subject<RouterEvent>();
    const router = { url: '/', events };
    const scrollYDescriptor = Object.getOwnPropertyDescriptor(window, 'scrollY');
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 640 });
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0);
      return 0;
    });
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: router }],
    });

    const service = TestBed.inject(HomeScrollPositionService);
    events.next(new NavigationStart(1, '/products/3'));
    router.url = '/products/3';

    service.restoreAfterCatalogLoaded();

    expect(scrollTo).toHaveBeenCalledWith(0, 640);
    if (scrollYDescriptor) Object.defineProperty(window, 'scrollY', scrollYDescriptor);
  });
});
