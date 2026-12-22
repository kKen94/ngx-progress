import type { HttpRequest } from '@angular/common/http';

import { SKIP_NGX_PROGRESS } from '../constants';
import type { NgxProgressConfig } from '../models';

/**
 * Tells whether a request shows no progress, either by itself or by the configuration of the application.
 *
 * @param request - The request.
 * @param config - The configuration.
 * @returns True when the request shows no progress.
 */
export function isIgnored(request: HttpRequest<unknown>, { ignoredUrls = [] }: NgxProgressConfig): boolean {
  // `search`, because `test` starts from where the last match ended when the expression has the `g` flag: one request in
  // two would show.
  return request.context.get(SKIP_NGX_PROGRESS) || ignoredUrls.some(url => request.url.search(url) !== -1);
}
