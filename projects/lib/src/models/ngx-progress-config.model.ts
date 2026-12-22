import type { NgxProgressOptions } from '@kken94/ngx-progress/element';

/** The configuration of an application: see `provideNgxProgress`. */
export interface NgxProgressConfig extends Partial<NgxProgressOptions> {
  /** The requests that `ngxProgressInterceptor` leaves alone: those whose address matches one of these. None by default. */
  ignoredUrls?: readonly RegExp[];
}
