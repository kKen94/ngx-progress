import * as fc from 'fast-check';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CLOSING_MS, IDLE_STATE, TICK_MS } from '../../constants';
import type { ProgressState } from '../../models';
import { ProgressService } from '../../services';
import { createView } from '../_create-view';

/** The values of a bar that starts from 0, one tick after the other. */
const FIRST_VALUES = [0, 0.955, 1.909, 2.863];

let service: ProgressService;

beforeEach(() => {
  vi.useFakeTimers();
  service = new ProgressService();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('start and end', () => {
  it('Given nothing in progress, When a task starts, Then the bar starts, and moves by itself at each tick', () => {
    service.start();
    const values = [service.state.value];
    for (let tick = 0; tick < 3; tick++) {
      vi.advanceTimersByTime(TICK_MS);
      values.push(service.state.value);
    }

    expect(service.state).toMatchObject({ isEnabled: true, isStarted: true, progressCount: 1 });
    expect(values).toEqual(FIRST_VALUES);
  });

  it('Given a task in progress, When another one starts, Then the bar goes on as it is', () => {
    service.start();
    vi.advanceTimersByTime(TICK_MS);

    service.start();

    expect(service.state).toMatchObject({ progressCount: 2, value: FIRST_VALUES[1] });
    vi.advanceTimersByTime(TICK_MS);
    expect(service.state.value).toBe(FIRST_VALUES[2]);
  });

  it('Given two tasks in progress, When one ends, Then the bar goes on for the other', () => {
    service.start();
    service.start();

    service.end();
    vi.advanceTimersByTime(CLOSING_MS + TICK_MS);

    expect(service.state).toMatchObject({ isStarted: true, progressCount: 1 });
    expect(service.state.value).toBeGreaterThan(0);
  });

  it('Given the last task in progress, When it ends, Then the bar fills up, and hides a moment later', () => {
    service.start();

    service.end();
    const full = service.state;
    vi.advanceTimersByTime(CLOSING_MS);

    expect(full).toEqual({ isEnabled: true, isStarted: true, progressCount: 0, value: 100 });
    expect(service.state).toEqual(IDLE_STATE);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('Given nothing in progress, When something ends all the same, Then the next task shows as usual', () => {
    service.end();

    service.start();

    expect(service.state).toMatchObject({ isStarted: true, progressCount: 1 });
  });

  it('Given a bar that is filling up, When another task starts, Then a new bar shows until that task ends', () => {
    // In 2.3.1 the timer that hid the first bar hid the new one too, and left its interval on for good.
    service.start();
    service.end();
    vi.advanceTimersByTime(CLOSING_MS / 2);

    service.start();
    vi.advanceTimersByTime(CLOSING_MS);

    expect(service.state).toMatchObject({ isStarted: true, progressCount: 1, value: FIRST_VALUES[1] });
    service.end();
    vi.advanceTimersByTime(CLOSING_MS);
    expect(service.state).toEqual(IDLE_STATE);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('reset', () => {
  it('Given a bar that moved, When it is reset, Then it starts again, and one more task is in progress', () => {
    // In 2.3.1 the bar did not go back, although the README said so.
    service.start();
    vi.advanceTimersByTime(TICK_MS * 3);

    service.reset();

    expect(service.state).toMatchObject({ isStarted: true, progressCount: 2, value: 0 });
  });

  it('Given a bar that was reset, When it moves, Then it goes at its speed, and leaves no timer on at the end', () => {
    // In 2.3.1 each reset added an interval: the bar ran twice as fast, and one interval stayed on for good.
    service.start();
    service.reset();

    vi.advanceTimersByTime(TICK_MS);

    expect(service.state.value).toBe(FIRST_VALUES[1]);
    service.end();
    service.end();
    vi.advanceTimersByTime(CLOSING_MS);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('Given nothing in progress, When it is reset, Then a task starts', () => {
    service.reset();

    expect(service.state).toMatchObject({ isStarted: true, progressCount: 1, value: 0 });
  });
});

describe('terminate', () => {
  it('Given many tasks in progress, When they are terminated, Then the bar fills up and hides at once for all', () => {
    service.start();
    service.start();

    service.terminate();
    const full = service.state;
    vi.advanceTimersByTime(CLOSING_MS);

    expect(full).toMatchObject({ progressCount: 0, value: 100 });
    expect(service.state).toEqual(IDLE_STATE);
  });

  it('Given nothing in progress, When it is terminated, Then nothing changes', () => {
    service.terminate();

    expect(service.state).toBe(IDLE_STATE);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('set', () => {
  it('Given a task in progress, When the bar is moved, Then it goes on from there', () => {
    service.start();

    service.set(50);

    expect(service.state.value).toBe(50);
    vi.advanceTimersByTime(TICK_MS);
    expect(service.state.value).toBe(50.474);
  });

  it('Given nothing in progress, When the bar is moved, Then only the next one starts from there', () => {
    service.set(50);
    const idle = service.state;

    service.start();
    const next = service.state.value;
    service.end();
    service.start();

    expect(idle).toEqual(IDLE_STATE);
    expect(next).toBe(50);
    expect(service.state.value).toBe(0);
  });

  it.each([
    [-10, 0],
    [130, 100],
    [Number.NaN, 0],
  ])('Given a task in progress, When the bar is moved to %d, Then it goes to %d', (value, expected) => {
    service.start();

    service.set(value);

    expect(service.state.value).toBe(expected);
  });
});

describe('disable and enable', () => {
  it('Given a bar that shows, When it is disabled and enabled, Then it hides and shows again, further on', () => {
    const view = createView(document.body);
    service.attach(view);
    service.start();

    service.disable();
    const hidden = view.shown;
    vi.advanceTimersByTime(TICK_MS);
    service.enable();

    expect(hidden).toBeUndefined();
    expect(view.shown).toMatchObject({ isEnabled: true, progressCount: 1, value: FIRST_VALUES[1] });
  });

  it('Given bars that are disabled, When tasks start and end, Then they are counted all the same', () => {
    service.disable();

    service.start();
    service.start();
    service.end();

    expect(service.state).toMatchObject({ isEnabled: false, isStarted: true, progressCount: 1 });
  });
});

describe('subscribe', () => {
  it('Given a listener, When it subscribes, Then it hears the progress at once and at each change, until it leaves', () => {
    const heard: ProgressState[] = [];
    const unsubscribe = service.subscribe(state => heard.push(state));

    service.start();
    unsubscribe();
    service.start();

    expect(heard.map(state => state.progressCount)).toEqual([0, 1]);
  });

  it('Given a listener that subscribed twice, When it leaves once, Then it still hears the other time', () => {
    const listener = vi.fn();
    const unsubscribe = service.subscribe(listener);
    service.subscribe(listener);
    listener.mockClear();

    unsubscribe();
    service.start();

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('Given a listener that starts a task when it hears of one, When all listeners are told, Then none hears an old progress last', () => {
    const last = vi.fn();
    service.subscribe(({ progressCount }) => {
      if (progressCount === 1) {
        service.start();
      }
    });
    service.subscribe(last);

    service.start();

    expect(last).toHaveBeenLastCalledWith(expect.objectContaining({ progressCount: 2 }));
  });

  it('Given a progress that someone kept, When it changes, Then the one they kept does not', () => {
    service.start();
    const kept = service.state;

    service.start();

    expect(kept.progressCount).toBe(1);
    expect(service.state).not.toBe(kept);
  });
});

describe('where the bar starts', () => {
  it('Given a bar with an initial value, When a task starts, Then the bar starts from there each time', () => {
    service.attach(createView(document.body, 20));

    service.start();
    const first = service.state.value;
    service.end();
    service.start();

    expect(first).toBe(20);
    expect(service.state.value).toBe(20);
  });

  it('Given a task that started before its bar entered the page, When the bar enters, Then it is not behind its start', () => {
    service.start();

    const view = createView(document.body, 20);
    service.attach(view);

    expect(view.shown?.value).toBe(20);
  });

  it('Given a bar that went further, When another one enters with a start behind it, Then the progress does not go back', () => {
    service.start();
    service.set(60);

    const view = createView(document.body, 20);
    service.attach(view);

    expect(view.shown?.value).toBe(60);
  });
});

describe('many bars', () => {
  function addArea(parent: Element): Element {
    const area = document.createElement('div');
    parent.append(area);
    return area;
  }

  it('Given a bar that shows, When one of an inner area enters the page, Then only the inner one shows, until it leaves', () => {
    const outerArea = addArea(document.body);
    const outer = createView(outerArea);
    const inner = createView(addArea(outerArea));
    service.attach(outer);
    service.start();

    service.attach(inner);
    const whileThere = [outer.shown, inner.shown];
    service.detach(inner);

    expect(whileThere).toEqual([undefined, service.state]);
    expect(inner.shown).toBeUndefined();
    expect(outer.shown).toBe(service.state);
  });

  it('Given a page that adds its bars in one go, When the outer one comes last, Then the inner one shows all the same', () => {
    const outerArea = addArea(document.body);
    const middleArea = addArea(outerArea);
    const inner = createView(addArea(middleArea));
    const middle = createView(middleArea);
    const outer = createView(outerArea);
    service.start();

    service.attach(inner);
    service.attach(middle);
    service.attach(outer);
    const shown = [outer.shown, middle.shown, inner.shown];
    service.detach(inner);

    expect(shown).toEqual([undefined, undefined, service.state]);
    expect(middle.shown).toBe(service.state);
  });

  it('Given two areas apart, When both have a bar, Then the last to come shows', () => {
    const first = createView(addArea(document.body));
    const second = createView(addArea(document.body));
    service.attach(first);
    service.attach(second);

    service.start();

    expect([first.shown, second.shown]).toEqual([undefined, service.state]);
  });

  it('Given a bar that joined already, When it joins again, Then it stays behind the one that joined after it', () => {
    // A bar that leaves the page and comes back in one go joins once for each time that it entered.
    const first = createView(addArea(document.body));
    const second = createView(addArea(document.body));
    service.attach(first);
    service.attach(second);

    service.attach(first);
    service.start();

    expect([first.shown, second.shown]).toEqual([undefined, service.state]);
  });

  it('Given a bar that is hidden by another, When it leaves the page, Then the other goes on showing', () => {
    const outerArea = addArea(document.body);
    const outer = createView(outerArea);
    const inner = createView(addArea(outerArea));
    service.attach(outer);
    service.attach(inner);
    service.start();

    service.detach(outer);

    expect(inner.shown).toBe(service.state);
  });

  it('Given a bar that is filling up, When another one enters the page, Then that one shows the end of the progress', () => {
    service.start();
    service.end();

    const view = createView(document.body);
    service.attach(view);

    expect(view.shown?.value).toBe(100);
    vi.advanceTimersByTime(CLOSING_MS);
    expect(view.shown).toBeUndefined();
  });
});

describe('any use', () => {
  const ACTIONS = ['start', 'end', 'reset', 'terminate', 'enable', 'disable'] as const;

  it('Given any sequence of actions, When it runs, Then one timer at most is on, and the page is idle once all tasks ended', async () => {
    expect.hasAssertions();
    const step = fc.oneof(
      fc.constantFrom(...ACTIONS).map(action => (target: ProgressService) => {
        target[action]();
      }),
      fc.double({ min: -10, max: 110 }).map(value => (target: ProgressService) => {
        target.set(value);
      }),
      fc.integer({ min: 1, max: 500 }).map(elapsed => () => {
        vi.advanceTimersByTime(elapsed);
      }),
    );

    await fc.assert(
      fc.property(fc.array(step, { maxLength: 40 }), steps => {
        vi.clearAllTimers();
        const target = new ProgressService();
        for (const run of steps) {
          run(target);

          expect(vi.getTimerCount()).toBeLessThanOrEqual(1);
          expect(target.state.isStarted).toBe(vi.getTimerCount() === 1);
          expect(target.state.progressCount).toBeGreaterThanOrEqual(0);
          expect(target.state.value).toBeGreaterThanOrEqual(0);
          expect(target.state.value).toBeLessThanOrEqual(100);
        }
        target.terminate();
        vi.advanceTimersByTime(CLOSING_MS);

        expect(target.state).toEqual({ ...IDLE_STATE, isEnabled: target.state.isEnabled });
        expect(vi.getTimerCount()).toBe(0);
      }),
    );
  });
});
