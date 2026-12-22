import { Directive, inject, input } from '@angular/core';
import type { CssLength, SpinnerSpeed } from '@kken94/ngx-progress/element';
import '@kken94/ngx-progress/element';

import { NGX_PROGRESS_CONFIG } from '../constants';
import type { NgxProgressInputs, OptionInput } from '../models';

/**
 * The element `<ngx-progress>` in the templates of Angular: a bar, a spinner and an overlay over the parent of the
 * element, which show while the progress of the page is on. The parent needs a `position`, such as `relative`, for the
 * overlay to cover it.
 *
 * Each input goes to its attribute as it is, and the element reads it: an input without a value leaves the option to
 * `provideNgxProgress()`, and then to the default of the element. `NgxProgressOptions` describes them.
 */
@Directive({
  selector: 'ngx-progress',
  host: {
    '[attr.color]': 'color() ?? config.color',
    '[attr.show-spinner]': 'showSpinner() ?? config.showSpinner',
    '[attr.show-bar]': 'showBar() ?? config.showBar',
    '[attr.indeterminate]': 'indeterminate() ?? config.indeterminate',
    '[attr.bar-height]': 'barHeight() ?? config.barHeight',
    '[attr.spinner-diameter]': 'spinnerDiameter() ?? config.spinnerDiameter',
    '[attr.initial-value]': 'initialValue() ?? config.initialValue',
    '[attr.overlay]': 'overlay() ?? config.overlay',
    '[attr.overlay-value]': 'overlayValue() ?? config.overlayValue',
    '[attr.spinner-speed]': 'spinnerSpeed() ?? config.spinnerSpeed',
    '[attr.label]': 'label() ?? config.label',
  },
})
export class NgxProgressDirective implements NgxProgressInputs {
  readonly color = input<OptionInput<string>>();
  readonly showSpinner = input<OptionInput<boolean>>();
  readonly showBar = input<OptionInput<boolean>>();
  readonly indeterminate = input<OptionInput<boolean>>();
  readonly barHeight = input<OptionInput<CssLength>>();
  readonly spinnerDiameter = input<OptionInput<CssLength>>();
  readonly initialValue = input<OptionInput<number>>();
  readonly overlay = input<OptionInput<boolean>>();
  readonly overlayValue = input<OptionInput<number>>();
  readonly spinnerSpeed = input<OptionInput<SpinnerSpeed>>();
  readonly label = input<OptionInput<string>>();

  protected readonly config = inject(NGX_PROGRESS_CONFIG);
}
