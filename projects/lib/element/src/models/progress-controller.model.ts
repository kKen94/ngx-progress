import type { ProgressState } from './progress-state.model';

/**
 * The progress that the bars of a page share, and what starts it, moves it and ends it. It counts the tasks in progress,
 * such as the requests of the page.
 */
export interface ProgressController {
  /** The progress as it is now. */
  readonly state: ProgressState;
  /**
   * Calls a function with the progress as it is now, and at each change from then on.
   *
   * @param listener - The function to call.
   * @returns A function that ends the subscription.
   */
  subscribe(listener: (state: ProgressState) => void): () => void;
  /** Counts one more task in progress. The first one starts the bar; with the others the bar goes on as it is. */
  start(): void;
  /** Ends one of the tasks in progress. The last one fills the bar and hides it. */
  end(): void;
  /** Counts one more task in progress, as `start()` does, and takes the bar back to where it starts from. */
  reset(): void;
  /** Ends every task in progress at once: the bar fills up and hides. */
  terminate(): void;
  /**
   * Moves the bar, which goes on from there. With no task in progress, the next bar starts from there instead.
   *
   * @param value - How far the bar goes, from 0 to 100.
   */
  set(value: number): void;
  /** Lets the bars show again after `disable()`. */
  enable(): void;
  /** Hides the bars until `enable()`. The tasks are counted all the same. */
  disable(): void;
}
