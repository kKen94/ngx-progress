import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { NgxProgressDirective } from '@kken94/ngx-progress';
import { NgxProgressElement, type NgxProgressOptions } from '@kken94/ngx-progress/element';

import { writeHtml, writeTemplate } from '../../app/helpers';

/** The options of an element that sets none, as the README gives them. */
const DEFAULTS: NgxProgressOptions = {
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

/** A value for each option, none of which is the default, with the characters that end an attribute or an entity. */
const CHANGED: NgxProgressOptions = {
  color: '#ff0000',
  showSpinner: false,
  showBar: false,
  indeterminate: true,
  barHeight: '3px',
  spinnerDiameter: '2rem',
  initialValue: 10,
  overlay: false,
  overlayValue: 0.5,
  spinnerSpeed: 7,
  label: 'Loading "users" & &quot;cities&quot;',
};

@Component({
  selector: 'demo-pasted',
  imports: [NgxProgressDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
})
class PastedComponent {}

function elementIn(page: Element): NgxProgressElement {
  const element = page.querySelector('ngx-progress');
  if (!element) {
    throw new Error('The code has no <ngx-progress>');
  }
  return element;
}

describe('writeTemplate', () => {
  it('Given the default options, When the template is written, Then the tag has no inputs', () => {
    expect(writeTemplate(DEFAULTS)).toBe('<ngx-progress />');
  });

  it('Given options that changed, When the template is written, Then each has a line, and only text goes without brackets', () => {
    expect(writeTemplate({ ...DEFAULTS, barHeight: '3px', overlay: false, spinnerSpeed: 7 })).toBe(
      ['<ngx-progress', '  barHeight="3px"', '  [overlay]="false"', '  [spinnerSpeed]="7"', '/>'].join('\n'),
    );
  });

  it('Given the template of some options, When Angular renders it, Then the element has those options', () => {
    TestBed.overrideTemplate(PastedComponent, writeTemplate(CHANGED));
    const fixture = TestBed.createComponent(PastedComponent);
    fixture.detectChanges();

    expect(elementIn(fixture.nativeElement as Element)).toMatchObject(CHANGED);
  });
});

describe('writeHtml', () => {
  it('Given the default options, When the HTML is written, Then the tag has no attributes', () => {
    expect(writeHtml(DEFAULTS)).toBe('<ngx-progress></ngx-progress>');
  });

  it('Given options that changed, When the HTML is written, Then each has a line, with the name of its attribute', () => {
    expect(writeHtml({ ...DEFAULTS, barHeight: '3px', overlay: false, spinnerSpeed: 7 })).toBe(
      ['<ngx-progress', '  bar-height="3px"', '  overlay="false"', '  spinner-speed="7"', '></ngx-progress>'].join(
        '\n',
      ),
    );
  });

  it('Given the HTML of some options, When a page has it, Then the element has those options', () => {
    const page = document.createElement('div');
    page.innerHTML = writeHtml(CHANGED);

    expect(elementIn(page)).toMatchObject(CHANGED);
  });
});
