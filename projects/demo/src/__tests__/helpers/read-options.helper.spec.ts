import { describe, expect, it } from 'vitest';

import { INITIAL_OPTIONS } from '../../app/constants';
import { readOptions } from '../../app/helpers';

function formOf(fields: string): HTMLFormElement {
  const form = document.createElement('form');
  form.innerHTML = fields;
  return form;
}

describe('readOptions', () => {
  it('Given a form with a field for each option, When it is read, Then each option has the value of its field', () => {
    const form = formOf(`
      <input type="color" name="color" value="#ff0000" />
      <input type="checkbox" name="showSpinner" checked />
      <input type="checkbox" name="showBar" checked />
      <input type="checkbox" name="indeterminate" checked />
      <input type="range" name="barHeight" value="8" />
      <input type="range" name="spinnerDiameter" value="30" />
      <input type="range" name="initialValue" value="25" />
      <input type="checkbox" name="overlay" checked />
      <input type="range" name="overlayValue" min="0" max="1" step="0.1" value="0.3" />
      <input type="range" name="spinnerSpeed" value="7" />
      <input type="text" name="label" value="Caricamento" />
    `);

    expect(readOptions(form)).toEqual({
      color: '#ff0000',
      showSpinner: true,
      showBar: true,
      indeterminate: true,
      barHeight: '8px',
      spinnerDiameter: '30px',
      initialValue: 25,
      overlay: true,
      overlayValue: 0.3,
      spinnerSpeed: 7,
      label: 'Caricamento',
    });
  });

  it('Given boxes that are not ticked, When the form is read, Then their options are off', () => {
    const boxes = ['showSpinner', 'showBar', 'indeterminate', 'overlay'];
    const form = formOf(boxes.map(name => `<input type="checkbox" name="${name}" />`).join(''));

    expect(readOptions(form)).toMatchObject({
      showSpinner: false,
      showBar: false,
      indeterminate: false,
      overlay: false,
    });
  });

  it('Given a speed that the spinner does not have, When the form is read, Then it keeps the initial one', () => {
    const form = formOf('<input type="number" name="spinnerSpeed" value="11" />');

    expect(readOptions(form).spinnerSpeed).toBe(INITIAL_OPTIONS.spinnerSpeed);
  });
});
