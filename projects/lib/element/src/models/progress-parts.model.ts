/** The elements that `<ngx-progress>` draws. */
export interface ProgressParts {
  /** What holds the others, hidden while there is nothing to show. */
  readonly root: HTMLElement;
  /** The sheet that covers the content. */
  readonly overlay: HTMLElement;
  /** What holds the track and the spinner, with the role and the name of the progress for screen readers. */
  readonly progress: HTMLElement;
  /** The lane that the bar runs in. */
  readonly track: HTMLElement;
  /** The bar. */
  readonly bar: HTMLElement;
  /** The spinner. */
  readonly spinner: HTMLElement;
}
