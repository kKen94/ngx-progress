import {
  HttpClient,
  HttpContext,
  type HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { retry } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SKIP_NGX_PROGRESS } from '../../constants';
import { provideNgxProgress } from '../../helpers';
import { ngxProgressInterceptor } from '../../interceptors';
import { NgxProgressService } from '../../services';

const SERVER_ERROR = { status: 500, statusText: 'Server error' };
const ignoreError = { error: () => undefined };

let http: HttpClient;
let backend: HttpTestingController;
let progress: NgxProgressService;

function configure(interceptors: HttpInterceptorFn[] = [ngxProgressInterceptor]): void {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors(interceptors)),
      provideHttpClientTesting(),
      provideNgxProgress({ ignoredUrls: [/\/status$/] }),
    ],
  });
  http = TestBed.inject(HttpClient);
  backend = TestBed.inject(HttpTestingController);
  progress = TestBed.inject(NgxProgressService);
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  backend.verify();
  progress.terminate();
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
});

describe('ngxProgressInterceptor', () => {
  it('Given a request, When it is sent and answered, Then it is in progress in between', () => {
    configure();

    http.get('/api').subscribe();
    const during = progress.progressCount();
    backend.expectOne('/api').flush({});

    expect(during).toBe(1);
    expect(progress.progressCount()).toBe(0);
  });

  it('Given a request that nobody sent, When it is only prepared, Then nothing is in progress', () => {
    configure();

    http.get('/api');

    expect(progress.isStarted()).toBe(false);
  });

  it('Given a request that fails, When the next one is sent, Then it shows as usual', () => {
    // In 2.3.1 an error left the count at one: no bar ever showed again, until the page was loaded anew.
    configure();
    http.get('/first').subscribe(ignoreError);
    backend.expectOne('/first').flush(null, SERVER_ERROR);
    vi.runOnlyPendingTimers();

    http.get('/second').subscribe();

    expect(progress.isStarted()).toBe(true);
    expect(progress.progressCount()).toBe(1);
    backend.expectOne('/second').flush({});
    expect(progress.progressCount()).toBe(0);
  });

  it('Given a request in progress, When it is cancelled, Then the bar ends', () => {
    // In 2.3.1 the bar and the overlay stayed on the page for good.
    configure();
    const subscription = http.get('/api').subscribe();
    const during = progress.progressCount();

    subscription.unsubscribe();
    vi.runOnlyPendingTimers();

    expect(during).toBe(1);
    expect(progress.isStarted()).toBe(false);
    expect(backend.expectOne('/api').cancelled).toBe(true);
  });

  it('Given two requests at the same time, When one fails, Then the bar goes on for the other', () => {
    // In 2.3.1 the error of one closed the bar of both.
    configure();
    http.get('/first').subscribe(ignoreError);
    http.get('/second').subscribe();

    backend.expectOne('/first').flush(null, SERVER_ERROR);

    expect(progress.isStarted()).toBe(true);
    expect(progress.progressCount()).toBe(1);
    backend.expectOne('/second').flush({});
    expect(progress.progressCount()).toBe(0);
  });

  it('Given an interceptor that tries again after an error, When it does, Then each try counts once', () => {
    configure([(request, next) => next(request).pipe(retry(1)), ngxProgressInterceptor]);
    http.get('/api').subscribe();

    backend.expectOne('/api').flush(null, SERVER_ERROR);
    const duringRetry = progress.progressCount();
    backend.expectOne('/api').flush({});

    expect(duringRetry).toBe(1);
    expect(progress.progressCount()).toBe(0);
  });

  it.each([
    ['the configuration ignores', '/api/status', new HttpContext()],
    ['asks to be ignored', '/api', new HttpContext().set(SKIP_NGX_PROGRESS, true)],
  ])('Given a request that %s, When it is sent, Then nothing is in progress', (_, url, context) => {
    configure();

    http.get(url, { context }).subscribe();

    expect(progress.isStarted()).toBe(false);
    backend.expectOne(url).flush({});
  });
});
