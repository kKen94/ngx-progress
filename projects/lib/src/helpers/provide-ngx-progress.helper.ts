import { type EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

import { NGX_PROGRESS_CONFIG } from '../constants';
import type { NgxProgressConfig } from '../models';

/**
 * Configures every `<ngx-progress>` of the application, and the requests that show no progress. An application that is
 * fine with the defaults does not need it.
 *
 * @param config - The options that the bars have when their inputs do not say otherwise, and the requests to ignore.
 * @returns The providers, for the configuration of the application.
 */
export function provideNgxProgress(config: NgxProgressConfig): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: NGX_PROGRESS_CONFIG, useValue: config }]);
}
