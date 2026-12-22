import type { NgxProgressOptions, SpinnerSpeed } from '@kken94/ngx-progress';

/** The options that the demo starts with: larger and more transparent than the defaults, to be seen better. */
export const INITIAL_OPTIONS: NgxProgressOptions = {
  color: '#0984e3',
  showSpinner: true,
  showBar: true,
  indeterminate: false,
  barHeight: '2px',
  spinnerDiameter: '15px',
  initialValue: 0,
  overlay: true,
  overlayValue: 0.5,
  spinnerSpeed: 4,
  label: 'Loading the users',
};

/** The speeds that the slider of the form goes through. */
export const SPINNER_SPEEDS: readonly SpinnerSpeed[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
