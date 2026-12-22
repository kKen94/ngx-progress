import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { ngxProgressInterceptor } from '@kken94/ngx-progress';

import { fakeBackendInterceptor } from './interceptors';

/** The providers of the demo. Its requests go through the interceptor of the package, and never leave the page. */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([ngxProgressInterceptor, fakeBackendInterceptor])),
  ],
};
