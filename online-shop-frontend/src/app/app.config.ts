import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { retry } from 'rxjs';
import { routes } from './app.routes';
import { AppPreferencesService } from './services/app-preferences.service';

export const retryGetInterceptor: HttpInterceptorFn = (req, next) => {
  const response = next(req);
  return req.method === 'GET'
    ? response.pipe(retry({ count: 3, delay: 2500 }))
    : response;
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
    provideHttpClient(withInterceptors([retryGetInterceptor])),
    provideTranslateService({
      loader: provideTranslateHttpLoader({ prefix: '/i18n/', suffix: '.json', failOnError: true }),
      fallbackLang: 'en',
    }),
    provideAppInitializer(() => inject(AppPreferencesService).initialize()),
  ]
};
