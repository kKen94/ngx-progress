import { describe, expect, it, vi } from 'vitest';

import { IDLE_STATE, INERT_PROGRESS } from '../../constants';
import { createView } from '../_create-view';

describe('INERT_PROGRESS', () => {
  it('Given a server, When its code uses the progress in any way, Then nothing starts and no bar is asked to draw', () => {
    vi.useFakeTimers();
    const view = createView(document.body);
    const render = vi.spyOn(view, 'render');

    INERT_PROGRESS.attach(view);
    INERT_PROGRESS.start();
    INERT_PROGRESS.reset();
    INERT_PROGRESS.set(50);
    INERT_PROGRESS.end();
    INERT_PROGRESS.terminate();
    INERT_PROGRESS.disable();
    INERT_PROGRESS.enable();
    INERT_PROGRESS.detach(view);
    const timers = vi.getTimerCount();
    vi.useRealTimers();

    expect(INERT_PROGRESS.state).toBe(IDLE_STATE);
    expect(render).not.toHaveBeenCalled();
    expect(timers).toBe(0);
  });
});
