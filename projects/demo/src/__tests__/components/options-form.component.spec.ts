import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { OptionsFormComponent } from '../../app/components';
import { INITIAL_OPTIONS } from '../../app/constants';
import { readOptions } from '../../app/helpers';

let fixture: ComponentFixture<OptionsFormComponent>;
let form: HTMLFormElement;

beforeEach(() => {
  fixture = TestBed.createComponent(OptionsFormComponent);
  fixture.componentRef.setInput('options', INITIAL_OPTIONS);
  fixture.detectChanges();
  const found = (fixture.nativeElement as HTMLElement).querySelector('form');
  if (!found) {
    throw new Error('The component has no form');
  }
  form = found;
});

describe('OptionsFormComponent', () => {
  it('Given a form that nobody touched, When it is read, Then it says the initial options', () => {
    expect(readOptions(form)).toEqual(INITIAL_OPTIONS);
  });

  it('Given a field for each option, When one changes, Then only its option does', () => {
    const height = form.elements.namedItem('barHeight') as HTMLInputElement;

    height.value = '12';
    height.dispatchEvent(new Event('input', { bubbles: true }));

    expect(fixture.componentInstance.options()).toEqual({ ...INITIAL_OPTIONS, barHeight: '12px' });
  });

  it('Given a field with a text, When Enter submits the form, Then the page stays where it is', () => {
    const submit = new Event('submit', { cancelable: true });

    form.dispatchEvent(submit);

    expect(submit.defaultPrevented).toBe(true);
  });
});
