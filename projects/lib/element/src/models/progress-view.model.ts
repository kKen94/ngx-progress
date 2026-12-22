import type { NgxProgressOptions } from './ngx-progress-options.model';
import type { ProgressState } from './progress-state.model';

/** A bar on the page, as the service of the progress sees it. */
export interface ProgressView {
  /** The element of the bar: its parent is the area that the bar covers, its `initialValue` is where the bar starts. */
  readonly host: Element & Pick<NgxProgressOptions, 'initialValue'>;
  /**
   * Draws the progress.
   *
   * @param state - The progress to draw, or undefined when the bar has nothing to show.
   */
  render(state: ProgressState | undefined): void;
}
