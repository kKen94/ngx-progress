import { ChangeDetectionStrategy, Component, type Type, inject, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { NgxProgressElement, type NgxProgressOptions, progress } from '@kken94/ngx-progress/element';

import { NgxProgressDirective } from '../../directives';
import { provideNgxProgress } from '../../helpers';
import type { OptionInput } from '../../models';
import { NgxProgressService } from '../../services';

/** A value for each option, none of which is the default. */
const VALUES: NgxProgressOptions = {
  color: 'red',
  showSpinner: false,
  showBar: false,
  indeterminate: true,
  barHeight: '3px',
  spinnerDiameter: '2rem',
  initialValue: 10,
  overlay: false,
  overlayValue: 0.5,
  spinnerSpeed: 7,
  label: 'Caricamento',
};
const NAMES = Object.keys(VALUES) as (keyof NgxProgressOptions)[];

@Component({
  selector: 'test-every-input',
  imports: [NgxProgressDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-progress
      [color]="values().color"
      [showSpinner]="values().showSpinner"
      [showBar]="values().showBar"
      [indeterminate]="values().indeterminate"
      [barHeight]="values().barHeight"
      [spinnerDiameter]="values().spinnerDiameter"
      [initialValue]="values().initialValue"
      [overlay]="values().overlay"
      [overlayValue]="values().overlayValue"
      [spinnerSpeed]="values().spinnerSpeed"
      [label]="values().label"
    />
  `,
})
class EveryInputComponent {
  readonly values = signal<{ [Option in keyof NgxProgressOptions]?: OptionInput<NgxProgressOptions[Option]> }>({});
}

@Component({
  selector: 'test-static-inputs',
  imports: [NgxProgressDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ngx-progress indeterminate overlay="false" barHeight="4px" spinnerSpeed="2" />`,
})
class StaticInputsComponent {}

@Component({
  selector: 'test-late-bar',
  imports: [NgxProgressDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <output>{{ progress.value() }}</output>
    @if (progress.isStarted()) {
      <ngx-progress initialValue="30" />
    }
  `,
})
class LateBarComponent {
  protected readonly progress = inject(NgxProgressService);
}

function elementOf(fixture: ComponentFixture<unknown>): NgxProgressElement {
  const element = (fixture.nativeElement as HTMLElement).querySelector('ngx-progress');
  if (!element) {
    throw new Error('The component has no <ngx-progress>');
  }
  return element;
}

function render<Host>(host: Type<Host>): ComponentFixture<Host> {
  const fixture = TestBed.createComponent(host);
  fixture.detectChanges();
  return fixture;
}

describe('NgxProgressDirective', () => {
  afterEach(() => {
    progress.terminate();
  });

  it('Given a template with the bar, When it is rendered, Then the web component is there with its defaults', () => {
    const element = elementOf(render(EveryInputComponent));

    expect(element).toBeInstanceOf(NgxProgressElement);
    expect(element.attributes).toHaveLength(0);
  });

  it.each(NAMES)('Given the input %s, When it has a value, Then the element has it, until the input has none', name => {
    const fixture = render(EveryInputComponent);
    const element = elementOf(fixture);
    const byDefault = element[name];

    fixture.componentInstance.values.set({ [name]: VALUES[name] });
    fixture.detectChanges();
    const set = element[name];
    fixture.componentInstance.values.set({});
    fixture.detectChanges();

    expect(set).toBe(VALUES[name]);
    expect(element[name]).toBe(byDefault);
  });

  it.each(NAMES)(
    'Given %s in the configuration of the application, When its input has no value, Then the element has it',
    name => {
      TestBed.configureTestingModule({ providers: [provideNgxProgress({ [name]: VALUES[name] })] });

      expect(elementOf(render(EveryInputComponent))[name]).toBe(VALUES[name]);
    },
  );

  it('Given an option in the configuration, When the input has a value too, Then the input wins, even with false', () => {
    TestBed.configureTestingModule({ providers: [provideNgxProgress({ color: 'red', indeterminate: true })] });
    const fixture = render(EveryInputComponent);

    fixture.componentInstance.values.set({ color: 'blue', indeterminate: false });
    fixture.detectChanges();

    expect(elementOf(fixture)).toMatchObject({ color: 'blue', indeterminate: false });
  });

  it('Given inputs written as plain attributes, When the template is rendered, Then the element reads them', () => {
    expect(elementOf(render(StaticInputsComponent))).toMatchObject({
      indeterminate: true,
      overlay: false,
      barHeight: '4px',
      spinnerSpeed: 2,
    });
  });

  it('Given a template that shows the bar only during a task, When a task starts, Then the bar starts from its initial value', async () => {
    expect.assertions(2);
    const fixture = render(LateBarComponent);

    TestBed.inject(NgxProgressService).start();
    await fixture.whenStable();

    expect(elementOf(fixture).initialValue).toBe(30);
    expect((fixture.nativeElement as HTMLElement).querySelector('output')?.textContent).toBe('30');
  });
});
