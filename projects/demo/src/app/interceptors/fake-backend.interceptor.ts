import {
  HttpErrorResponse,
  type HttpEvent,
  type HttpHandlerFn,
  type HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { type Observable, of, switchMap, throwError, timer } from 'rxjs';

import { ANSWER_MS, FAILING_URL, USERS, USERS_URL } from '../constants';

/**
 * Answers the requests of the demo after a while, as a slow backend would, so that the demo needs none.
 *
 * @param request - The request.
 * @param next - What sends the other requests on.
 * @returns The answer.
 */
export function fakeBackendInterceptor(
  request: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> {
  if (request.url !== USERS_URL && request.url !== FAILING_URL) {
    return next(request);
  }
  return timer(ANSWER_MS).pipe(
    switchMap(() =>
      request.url === FAILING_URL
        ? throwError(
            () => new HttpErrorResponse({ status: 500, statusText: 'Internal Server Error', url: request.url }),
          )
        : of(new HttpResponse({ status: 200, body: USERS })),
    ),
  );
}
