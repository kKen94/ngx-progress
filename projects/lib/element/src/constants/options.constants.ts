import type { KebabCase, NgxProgressOptions, SpinnerSpeed } from '../models';

/** The options that the page does not set. */
export const DEFAULT_OPTIONS: Readonly<NgxProgressOptions> = {
  color: '#0984e3',
  showSpinner: true,
  showBar: true,
  indeterminate: false,
  barHeight: '1px',
  spinnerDiameter: '10px',
  initialValue: 0,
  overlay: true,
  overlayValue: 1,
  spinnerSpeed: 4,
  label: 'Loading',
};

/** The attribute of each option. The type makes each one the name of its option in kebab case. */
export const OPTION_ATTRIBUTES: { readonly [Option in keyof NgxProgressOptions]: KebabCase<Option> } = {
  color: 'color',
  showSpinner: 'show-spinner',
  showBar: 'show-bar',
  indeterminate: 'indeterminate',
  barHeight: 'bar-height',
  spinnerDiameter: 'spinner-diameter',
  initialValue: 'initial-value',
  overlay: 'overlay',
  overlayValue: 'overlay-value',
  spinnerSpeed: 'spinner-speed',
  label: 'label',
};

/** The speeds of the spinner, in order. */
export const SPINNER_SPEEDS: readonly SpinnerSpeed[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
