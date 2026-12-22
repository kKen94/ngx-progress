import { describe, expect, it } from 'vitest';

import { writeOption } from '../../helpers';

describe('writeOption', () => {
  it.each([
    ['color', 'red', 'color', 'red'],
    ['barHeight', '3px', 'bar-height', '3px'],
    ['initialValue', 0, 'initial-value', '0'],
    ['showBar', true, 'show-bar', 'true'],
    // An attribute that is there without a value is true: false must be written.
    ['showBar', false, 'show-bar', 'false'],
  ] as const)('Given %s, When it is set to %s, Then the attribute %s is "%s"', (option, value, attribute, text) => {
    const element = document.createElement('div');

    writeOption(element, option, value);

    expect(element.getAttribute(attribute)).toBe(text);
  });

  it.each([null, undefined])('Given an option, When it is set to %s, Then its attribute is removed', nothing => {
    const element = document.createElement('div');
    element.setAttribute('bar-height', '3px');

    writeOption(element, 'barHeight', nothing);

    expect(element.hasAttribute('bar-height')).toBe(false);
  });
});
