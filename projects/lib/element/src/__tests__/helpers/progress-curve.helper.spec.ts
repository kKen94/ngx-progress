import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { positionOf, valueAt } from '../../helpers';

describe('valueAt', () => {
  it('Given a bar that just started, When its value is read, Then it is 0', () => {
    expect(valueAt(0)).toBe(0);
  });

  it('Given the first ticks of a bar, When its value is read, Then it is the one that version 2 showed', () => {
    expect([0.015, 0.03, 0.045].map(valueAt)).toEqual([0.955, 1.909, 2.863]);
  });

  it('Given any two positions, When the values are read, Then the farther one is never behind, and none is over 100', async () => {
    expect.assertions(1);
    const position = fc.double({ min: 0, max: 1e6, noNaN: true });

    const check = fc.assert(
      fc.property(position, position, (a, b) => {
        const [near, far] = [valueAt(Math.min(a, b)), valueAt(Math.max(a, b))];

        return near >= 0 && near <= far && far <= 100;
      }),
    );

    await expect(check).resolves.toBeUndefined();
  });
});

describe('positionOf', () => {
  it('Given any value, When its position is read back, Then it is the same value', async () => {
    expect.assertions(1);

    const check = fc.assert(
      fc.property(fc.integer({ min: 0, max: 100_000 }), thousandths => {
        const value = thousandths / 1000;

        return valueAt(positionOf(value)) === value;
      }),
    );

    await expect(check).resolves.toBeUndefined();
  });

  it('Given a value out of range, When its position is read, Then it is that of the end it is beyond', () => {
    expect(positionOf(-20)).toBe(0);
    expect(valueAt(positionOf(250))).toBe(100);
  });
});
