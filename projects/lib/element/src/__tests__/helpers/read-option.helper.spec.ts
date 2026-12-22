import { describe, expect, it } from 'vitest';

import { DEFAULT_OPTIONS, OPTION_ATTRIBUTES } from '../../constants';
import { readColor, readFlag, readLabel, readLength, readNumber, readSpeed } from '../../helpers';
import type { NgxProgressOptions } from '../../models';

/** An element whose option has a text as its attribute. */
function elementWith(option: keyof NgxProgressOptions, text: string): Element {
  const element = document.createElement('div');
  element.setAttribute(OPTION_ATTRIBUTES[option], text);
  return element;
}

describe('readFlag', () => {
  it.each(['overlay', 'indeterminate'] as const)(
    'Given no attribute, When %s is read, Then it is the default',
    option => {
      expect(readFlag(document.createElement('div'), option)).toBe(DEFAULT_OPTIONS[option]);
    },
  );

  it.each([
    ['false', false],
    [' false ', false],
    ['true', true],
    ['', true],
  ])('Given overlay="%s", When it is read, Then it is %s', (text, expected) => {
    expect(readFlag(elementWith('overlay', text), 'overlay')).toBe(expected);
  });
});

describe('readNumber', () => {
  it.each([
    ['0.5', 0.5, 'its value'],
    ['-1', 0, 'the start of the range'],
    ['2', 1, 'the end of the range'],
    ['Infinity', 1, 'the end of the range'],
    ['', 1, 'the default'],
    ['  ', 1, 'the default'],
    ['50%', 1, 'the default'],
  ])('Given overlay-value="%s", When it is read, Then it is %d, %s', (text, expected) => {
    expect(readNumber(elementWith('overlayValue', text), 'overlayValue', 0, 1)).toBe(expected);
  });

  it('Given no attribute, When a number is read, Then it is the default', () => {
    expect(readNumber(document.createElement('div'), 'initialValue', 0, 100)).toBe(DEFAULT_OPTIONS.initialValue);
  });
});

describe('readSpeed', () => {
  it.each([
    ['1', 1],
    ['7', 7],
    ['10', 10],
    ['2.6', 3],
    ['0', 1],
    ['99', 10],
    ['fast', 4],
  ])('Given spinner-speed="%s", When it is read, Then it is %d', (text, expected) => {
    expect(readSpeed(elementWith('spinnerSpeed', text))).toBe(expected);
  });
});

describe('readColor', () => {
  it.each(['rebeccapurple', '#0984e3', 'rgb(0 0 0 / 50%)', 'var(--brand)', 'currentcolor'])(
    'Given color="%s", When it is read, Then it is that color',
    text => {
      expect(readColor(elementWith('color', text))).toBe(text);
    },
  );

  // `inherit` is a keyword that every property of CSS takes: here it would leave the bar without a color.
  it.each(['', 'no-color', 'inherit', 'red blue'])(
    'Given color="%s", which is no color, When it is read, Then it is the default',
    text => {
      expect(readColor(elementWith('color', text))).toBe(DEFAULT_OPTIONS.color);
    },
  );

  it('Given no attribute, When the color is read, Then it is the default', () => {
    expect(readColor(document.createElement('div'))).toBe(DEFAULT_OPTIONS.color);
  });
});

describe('readLength', () => {
  it.each(['0', '2px', '0.25rem', '1dvh', 'calc(1em + 2px)', 'var(--height)'])(
    'Given bar-height="%s", When it is read, Then it is that length',
    text => {
      expect(readLength(elementWith('barHeight', text), 'barHeight')).toBe(text);
    },
  );

  // A bar of these heights would not show at all.
  it.each(['', '2', '2 px', '1px 2px', '50%', '-2px', 'thin', 'initial'])(
    'Given bar-height="%s", which is no length, When it is read, Then it is the default',
    text => {
      expect(readLength(elementWith('barHeight', text), 'barHeight')).toBe(DEFAULT_OPTIONS.barHeight);
    },
  );

  it('Given no attribute, When a length is read, Then it is the default', () => {
    expect(readLength(document.createElement('div'), 'spinnerDiameter')).toBe(DEFAULT_OPTIONS.spinnerDiameter);
  });
});

describe('readLabel', () => {
  it('Given a label, When it is read, Then it is that text', () => {
    expect(readLabel(elementWith('label', ' Caricamento '))).toBe('Caricamento');
  });

  it('Given an empty label, When it is read, Then it is the default: the progress needs a name', () => {
    expect(readLabel(elementWith('label', ' '))).toBe(DEFAULT_OPTIONS.label);
  });

  it('Given no attribute, When the label is read, Then it is the default', () => {
    expect(readLabel(document.createElement('div'))).toBe(DEFAULT_OPTIONS.label);
  });
});
