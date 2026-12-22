import { describe, expect, it } from 'vitest';

import { clamp } from '../../helpers';

describe('clamp', () => {
  it.each([
    { value: 5, expected: 5, title: 'inside the range' },
    { value: 0, expected: 0, title: 'at the start' },
    { value: 10, expected: 10, title: 'at the end' },
    { value: -3, expected: 0, title: 'before the start' },
    { value: 30, expected: 10, title: 'after the end' },
    { value: Infinity, expected: 10, title: 'without end' },
    { value: -Infinity, expected: 0, title: 'without start' },
  ])('Given a number $title, When it is clamped, Then it is $expected', ({ value, expected }) => {
    expect(clamp(value, 0, 10)).toBe(expected);
  });

  it('Given NaN, such as the 0 / 0 of an empty download, When it is clamped, Then it is the start of the range', () => {
    expect(clamp(0 / 0, 0, 10)).toBe(0);
  });
});
