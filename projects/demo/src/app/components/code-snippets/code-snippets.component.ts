import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { NgxProgressOptions } from '@kken94/ngx-progress';

import { writeHtml, writeTemplate } from '../../helpers';

/** The code of the bar as it is in the demo, for a template of Angular and for the HTML of any page. */
@Component({
  selector: 'demo-code-snippets',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './code-snippets.component.html',
  styleUrl: './code-snippets.component.scss',
})
export class CodeSnippetsComponent {
  /** The options of the bar. */
  readonly options = input.required<NgxProgressOptions>();

  protected readonly template = computed(() => writeTemplate(this.options()));
  protected readonly html = computed(() => writeHtml(this.options()));
}
