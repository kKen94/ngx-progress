import type { CssLength } from './css-length.type';
import type { SpinnerSpeed } from './spinner-speed.type';

/**
 * The options of `<ngx-progress>`. They are the properties of the element and, in kebab case, its attributes; in Angular
 * they are also the inputs of the directive and the options of `provideNgxProgress()`.
 */
export interface NgxProgressOptions {
  /** The color of the bar and of the spinner: any color of CSS. `#0984e3` by default. */
  color: string;
  /** Whether the spinner shows. `true` by default. */
  showSpinner: boolean;
  /** Whether the bar shows. `true` by default. */
  showBar: boolean;
  /** Whether the bar runs from side to side, without saying how far the progress is. `false` by default. */
  indeterminate: boolean;
  /** The height of the bar. `1px` by default. */
  barHeight: CssLength;
  /** The inner diameter of the spinner, inside its border of 2 pixels. `10px` by default. */
  spinnerDiameter: CssLength;
  /** Where the bar starts, from 0 to 100. `0` by default. */
  initialValue: number;
  /** Whether a sheet covers the content and stops the pointer while the progress is on. `true` by default. */
  overlay: boolean;
  /** The opacity of the overlay, from 0 to 1. `1` by default. */
  overlayValue: number;
  /** How fast the spinner goes, in turns per second from 1 to 10. `4` by default. */
  spinnerSpeed: SpinnerSpeed;
  /** The name that screen readers announce for the progress. `Loading` by default. */
  label: string;
}
