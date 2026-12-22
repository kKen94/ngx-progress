import type { NgxProgressOptions } from './ngx-progress-options.model';

/** The names of the options whose values are of a type, such as `barHeight` and `spinnerDiameter` for `CssLength`. */
export type OptionOf<Value> = {
  [Option in keyof NgxProgressOptions]: NgxProgressOptions[Option] extends Value ? Option : never;
}[keyof NgxProgressOptions];
