import { DestroyRef, Injectable, NgZone, computed, inject, signal } from '@angular/core';
import { progress } from '@kken94/ngx-progress/element';

import type { ProgressActions, ProgressSignals } from '../models';

/**
 * The progress that every `<ngx-progress>` of the page shares, as signals. `ngxProgressInterceptor` moves it for the
 * requests of `HttpClient`, and this service for any other task. `ProgressState` and `ProgressController` describe its
 * members.
 */
@Injectable({ providedIn: 'root' })
export class NgxProgressService implements ProgressActions, ProgressSignals {
  private readonly zone = inject(NgZone);
  private readonly state = signal(progress.state);

  readonly isEnabled = computed(() => this.state().isEnabled);
  readonly isStarted = computed(() => this.state().isStarted);
  readonly progressCount = computed(() => this.state().progressCount);
  readonly value = computed(() => this.state().value);

  constructor() {
    const unsubscribe = progress.subscribe(state => {
      this.state.set(state);
    });
    inject(DestroyRef).onDestroy(unsubscribe);
  }

  start(): void {
    this.run(() => {
      progress.start();
    });
  }

  end(): void {
    this.run(() => {
      progress.end();
    });
  }

  reset(): void {
    this.run(() => {
      progress.reset();
    });
  }

  terminate(): void {
    this.run(() => {
      progress.terminate();
    });
  }

  set(value: number): void {
    progress.set(value);
  }

  enable(): void {
    progress.enable();
  }

  disable(): void {
    progress.disable();
  }

  private run(action: () => void): void {
    // In an application with zone.js each tick of the timers would check the whole page for changes.
    this.zone.runOutsideAngular(action);
  }
}
