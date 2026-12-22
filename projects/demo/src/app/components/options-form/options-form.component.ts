import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import type { NgxProgressOptions } from '@kken94/ngx-progress';

import { INITIAL_OPTIONS } from '../../constants';
import { readOptions } from '../../helpers';

/** The form of the options of the bar, one field for each. */
@Component({
  selector: 'demo-options-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './options-form.component.html',
  styleUrl: './options-form.component.scss',
})
export class OptionsFormComponent {
  /** The options, which follow the form at each change. */
  readonly options = model.required<NgxProgressOptions>();

  /** What the fields have at the beginning: from then on they keep their own values. */
  protected readonly initial = INITIAL_OPTIONS;

  protected update(form: HTMLFormElement): void {
    this.options.set(readOptions(form));
  }
}
