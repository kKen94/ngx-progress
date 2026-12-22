// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { INERT_PROGRESS } from '../../constants';
import { progress } from '../../index';

describe('the web component on a server', () => {
  it('Given a server, which has no page, When it loads the library, Then nothing throws and the progress never starts', () => {
    vi.useFakeTimers();
    progress.start();
    progress.reset();
    progress.set(50);
    progress.end();
    progress.terminate();
    progress.disable();
    progress.enable();
    const timers = vi.getTimerCount();
    vi.useRealTimers();

    expect(typeof document).toBe('undefined');
    expect(progress.state).toEqual({ isEnabled: true, isStarted: false, progressCount: 0, value: 0 });
    expect(timers).toBe(0);
  });

  it('Given a server, When something subscribes, Then it hears the idle progress once, and may leave', () => {
    const listener = vi.fn();

    const unsubscribe = progress.subscribe(listener);
    progress.start();
    unsubscribe();

    expect(listener).toHaveBeenCalledExactlyOnceWith(INERT_PROGRESS.state);
  });
});
