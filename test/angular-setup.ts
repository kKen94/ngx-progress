// The JIT compiler: Angular's partially compiled framework code (for example the HTTP client) is compiled here, in
// the tests, instead of throwing "needs to be compiled using the JIT compiler".
import '@angular/compiler';
import { getTestBed, ɵgetCleanupHook } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { afterEach, beforeEach } from 'vitest';

// Reset TestBed around every test. @angular/core/testing registers these hooks only on a global
// `beforeEach`/`afterEach`, and vitest.config.mts runs with `globals: false`: without these two lines a second
// `TestBed.configureTestingModule` in a file throws, and `destroyAfterEach` destroys nothing. `ɵgetCleanupHook` is the
// export Angular keeps for test runners; were it removed, every run would fail here, never silently.
beforeEach(ɵgetCleanupHook(false));
afterEach(ɵgetCleanupHook(true));

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting(), {
  errorOnUnknownElements: true,
  errorOnUnknownProperties: true,
  teardown: { destroyAfterEach: true },
});
