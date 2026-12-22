import type { NgxProgressOptions } from '@kken94/ngx-progress';

import { INITIAL_OPTIONS, SPINNER_SPEEDS } from '../constants';

/**
 * Reads the options from the form of the demo, whose fields have their names.
 *
 * @param form - The form.
 * @returns The options.
 */
export function readOptions(form: HTMLFormElement): NgxProgressOptions {
  const data = new FormData(form);
  const text = (name: keyof NgxProgressOptions): string => {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
  };
  const number = (name: keyof NgxProgressOptions): number => Number(text(name));
  return {
    color: text('color'),
    // The form leaves out the boxes that are not ticked.
    showSpinner: data.has('showSpinner'),
    showBar: data.has('showBar'),
    indeterminate: data.has('indeterminate'),
    barHeight: `${number('barHeight')}px`,
    spinnerDiameter: `${number('spinnerDiameter')}px`,
    initialValue: number('initialValue'),
    overlay: data.has('overlay'),
    overlayValue: number('overlayValue'),
    spinnerSpeed: SPINNER_SPEEDS.find(speed => speed === number('spinnerSpeed')) ?? INITIAL_OPTIONS.spinnerSpeed,
    label: text('label'),
  };
}
