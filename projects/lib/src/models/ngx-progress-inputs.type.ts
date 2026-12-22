import type { InputSignal } from '@angular/core';
import type { NgxProgressOptions } from '@kken94/ngx-progress/element';

import type { OptionInput } from './option-input.type';

/** The inputs of `<ngx-progress>`, one for each option of the element: a directive that lacks one does not compile. */
export type NgxProgressInputs = {
  readonly [Option in keyof NgxProgressOptions]: InputSignal<OptionInput<NgxProgressOptions[Option]>>;
};
