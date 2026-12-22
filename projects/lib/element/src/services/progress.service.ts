import { CLOSING_MS, IDLE_STATE, TICK_MS, TICK_STEP } from '../constants';
import { isNestedIn, positionOf, valueAt } from '../helpers';
import type { ProgressState, ProgressView, SharedProgress } from '../models';

/**
 * The progress of a page: it counts the tasks, moves the bar while there are any, and draws it on the bar that shows. Of
 * its two timers one at most is on: one moves the bar while there are tasks, the other hides it once it has filled up.
 */
export class ProgressService implements SharedProgress {
  readonly #listeners = new Set<(state: ProgressState) => void>();

  /** The bars of the page. The last one shows: the deepest of those that cover the same area, or else the last to come. */
  #views: ProgressView[] = [];

  #state: ProgressState = IDLE_STATE;

  /** How far along its curve the bar is, or undefined for a bar that is still to start. */
  #position: number | undefined;

  #ticking: ReturnType<typeof setInterval> | undefined;

  #closing: ReturnType<typeof setTimeout> | undefined;

  get state(): ProgressState {
    return this.#state;
  }

  subscribe(listener: (state: ProgressState) => void): () => void {
    // A function of its own for each subscription: with the listener itself, one that subscribed twice would leave both
    // times at once.
    const notify = (state: ProgressState): void => {
      listener(state);
    };
    this.#listeners.add(notify);
    notify(this.#state);
    return () => {
      this.#listeners.delete(notify);
    };
  }

  start(): void {
    const progressCount = this.#state.progressCount + 1;
    if (progressCount === 1) {
      clearTimeout(this.#closing);
      this.#ticking = setInterval(() => {
        this.#moveTo(this.#currentPosition() + TICK_STEP);
      }, TICK_MS);
    }
    this.#position = this.#currentPosition();
    this.#update({ isStarted: true, progressCount, value: valueAt(this.#position) });
  }

  end(): void {
    const progressCount = this.#state.progressCount - 1;
    if (progressCount > 0) {
      this.#update({ progressCount });
    } else {
      this.terminate();
    }
  }

  reset(): void {
    this.#position = undefined;
    this.start();
  }

  terminate(): void {
    if (this.#state.progressCount === 0) {
      return;
    }
    clearInterval(this.#ticking);
    this.#closing = setTimeout(() => {
      this.#update({ isStarted: false, value: 0 });
    }, CLOSING_MS);
    this.#position = undefined;
    this.#update({ progressCount: 0, value: 100 });
  }

  set(value: number): void {
    this.#position = positionOf(value);
    if (this.#state.progressCount > 0) {
      this.#moveTo(this.#position);
    }
  }

  enable(): void {
    this.#update({ isEnabled: true });
  }

  disable(): void {
    this.#update({ isEnabled: false });
  }

  attach(view: ProgressView): void {
    if (this.#views.includes(view)) {
      return;
    }
    const nested = this.#views.findIndex(({ host }) => isNestedIn(host, view.host));
    if (nested !== -1) {
      // A page that enters the document in one go connects its bars in the order of its template, where the bar of an
      // outer area may come after those nested in it: it goes under them.
      this.#views.splice(nested, 0, view);
      return;
    }
    this.#views.at(-1)?.render(undefined);
    this.#views.push(view);
    if (this.#state.progressCount > 0) {
      // The first requests of a page often start before its bar enters the document.
      this.#moveTo(Math.max(this.#currentPosition(), positionOf(view.host.initialValue)));
    } else {
      this.#draw();
    }
  }

  detach(view: ProgressView): void {
    this.#views = this.#views.filter(other => other !== view);
    view.render(undefined);
    this.#draw();
  }

  #currentPosition(): number {
    return this.#position ?? positionOf(this.#views.at(-1)?.host.initialValue ?? 0);
  }

  #moveTo(position: number): void {
    this.#position = position;
    this.#update({ value: valueAt(position) });
  }

  #update(change: Partial<ProgressState>): void {
    this.#state = { ...this.#state, ...change };
    this.#draw();
    for (const listener of this.#listeners) {
      listener(this.#state);
    }
  }

  #draw(): void {
    const { isEnabled, isStarted } = this.#state;
    this.#views.at(-1)?.render(isEnabled && isStarted ? this.#state : undefined);
  }
}
