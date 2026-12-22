import { bootstrapApplication } from '@angular/platform-browser';

import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig).catch((error: unknown) => {
  // The only place without Angular's error handler: the demo failed to start at all.
  // eslint-disable-next-line no-console -- nothing else is running yet to report the failure
  console.error(error);
});
