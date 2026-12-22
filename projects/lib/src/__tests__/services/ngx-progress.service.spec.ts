import { NgZone } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { progress } from '@kken94/ngx-progress/element';

import { NgxProgressService } from '../../services';

describe('NgxProgressService', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    progress.terminate();
    progress.enable();
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  function read(service: NgxProgressService): unknown {
    return {
      isEnabled: service.isEnabled(),
      isStarted: service.isStarted(),
      progressCount: service.progressCount(),
      value: service.value(),
    };
  }

  it('Given a progress that started before the service, When the service is made, Then its signals have it', () => {
    progress.start();

    expect(read(TestBed.inject(NgxProgressService))).toEqual(progress.state);
  });

  it.each(['start', 'end', 'reset', 'terminate', 'disable'] as const)(
    'Given a task in progress, When the service calls %s, Then the progress of the page and the signals follow',
    action => {
      const service = TestBed.inject(NgxProgressService);
      service.start();
      const before = progress.state;

      service[action]();

      expect(progress.state).not.toBe(before);
      expect(read(service)).toEqual(progress.state);
    },
  );

  it('Given bars that are disabled, When the service enables them, Then they are', () => {
    const service = TestBed.inject(NgxProgressService);
    service.disable();

    service.enable();

    expect(service.isEnabled()).toBe(true);
  });

  it('Given a task in progress, When the service moves the bar, Then it goes there', () => {
    const service = TestBed.inject(NgxProgressService);
    service.start();

    service.set(40);

    expect(service.value()).toBe(40);
  });

  it.each(['start', 'end', 'reset', 'terminate'] as const)(
    'Given an application with zone.js, When the service calls %s, Then its timers do not check the page for changes',
    action => {
      const service = TestBed.inject(NgxProgressService);
      const runOutside = vi.spyOn(TestBed.inject(NgZone), 'runOutsideAngular');

      service[action]();

      expect(runOutside).toHaveBeenCalledTimes(1);
    },
  );

  it('Given an application that was destroyed, When the progress changes, Then its service no longer hears it', () => {
    const service = TestBed.inject(NgxProgressService);

    TestBed.resetTestingModule();
    progress.start();

    expect(service.progressCount()).toBe(0);
  });
});
