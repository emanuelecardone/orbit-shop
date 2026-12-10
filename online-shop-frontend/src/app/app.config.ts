import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { retry } from 'rxjs';
import { routes } from './app.routes';

export const retryGetInterceptor: HttpInterceptorFn = (req, next) => {
  const response = next(req);
  return req.method === 'GET'
    ? response.pipe(retry({ count: 3, delay: 2500 }))
    : response;
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([retryGetInterceptor])),
  ]
};
