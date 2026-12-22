import { HttpClient, type HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ANSWER_MS, FAILING_URL, USERS, USERS_URL } from '../../app/constants';
import { fakeBackendInterceptor } from '../../app/interceptors';

let http: HttpClient;
let backend: HttpTestingController;

beforeEach(() => {
  vi.useFakeTimers();
  TestBed.configureTestingModule({
    providers: [provideHttpClient(withInterceptors([fakeBackendInterceptor])), provideHttpClientTesting()],
  });
  http = TestBed.inject(HttpClient);
  backend = TestBed.inject(HttpTestingController);
});

afterEach(() => {
  backend.verify();
  vi.useRealTimers();
});

describe('fakeBackendInterceptor', () => {
  it('Given a request for the users, When the backend has taken its time, Then it answers with them', () => {
    const answer = vi.fn<(body: unknown) => void>();

    http.get(USERS_URL).subscribe(answer);
    vi.advanceTimersByTime(ANSWER_MS - 1);
    const early = answer.mock.calls.length;
    vi.advanceTimersByTime(1);

    expect(early).toBe(0);
    expect(answer).toHaveBeenCalledExactlyOnceWith(USERS);
  });

  it('Given a request that has to fail, When the backend has taken its time, Then it answers with an error', () => {
    const fail = vi.fn<(error: HttpErrorResponse) => void>();

    http.get(FAILING_URL).subscribe({ error: fail });
    vi.advanceTimersByTime(ANSWER_MS);

    expect(fail).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ status: 500, url: FAILING_URL }));
  });

  it('Given a request for another address, When it is sent, Then it goes on to the real backend', () => {
    const answer = vi.fn<(body: unknown) => void>();

    http.get('/api').subscribe(answer);
    backend.expectOne('/api').flush('real');

    expect(answer).toHaveBeenCalledExactlyOnceWith('real');
  });
});
