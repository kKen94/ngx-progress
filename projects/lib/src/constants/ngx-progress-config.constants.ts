import { InjectionToken } from '@angular/core';

import type { NgxProgressConfig } from '../models';

/** The configuration of the application, empty until `provideNgxProgress()` gives one. */
export const NGX_PROGRESS_CONFIG = new InjectionToken<NgxProgressConfig>('NGX_PROGRESS_CONFIG', {
  factory: () => ({}),
});
