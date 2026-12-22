/** The progress at one moment. It never changes: each change of the progress makes a new one. */
export interface ProgressState {
  /** Whether the bars may show: false after `disable()`, until `enable()`. */
  readonly isEnabled: boolean;
  /** Whether a progress is on: from its first `start()` until the bar has filled up after its last `end()`. */
  readonly isStarted: boolean;
  /** How many tasks are in progress: each `start()` counts one, until its `end()`. */
  readonly progressCount: number;
  /** How far the bar is, from 0 to 100. */
  readonly value: number;
}
