import type { HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { type Observable, defer, finalize } from 'rxjs';

import { NGX_PROGRESS_CONFIG } from '../constants';
import { isIgnored } from '../helpers';
import { NgxProgressService } from '../services';

/**
 * Shows the progress of the requests of `HttpClient`: `provideHttpClient(withInterceptors([ngxProgressInterceptor]))`.
 * Requests at the same time share one progress, which ends with the last of them, however it ends: with an answer, with
 * an error, or cancelled.
 *
 * @param request - The request.
 * @param next - What sends the request on.
 * @returns The events of the request, untouched.
 */
export function ngxProgressInterceptor(
  request: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> {
  if (isIgnored(request, inject(NGX_PROGRESS_CONFIG))) {
    return next(request);
  }
  const progress = inject(NgxProgressService);
  // Deferred, so that an interceptor which sends the request again, with `retry`, starts one progress for each end.
  return defer(() => {
    progress.start();
    return next(request).pipe(
      finalize(() => {
        progress.end();
      }),
    );
  });
}
