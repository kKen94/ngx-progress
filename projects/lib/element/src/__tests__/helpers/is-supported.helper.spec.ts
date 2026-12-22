import { afterEach, describe, expect, it, vi } from 'vitest';

import { isSupported } from '../../helpers';

describe('isSupported', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('Given a property and a value, When they are checked, Then it tells whether the property takes the value', () => {
    expect(isSupported('color', 'red')).toBe(true);
    expect(isSupported('color', 'reddish')).toBe(false);
  });

  it('Given a page without CSS, such as the one of Jest, When a value is checked, Then it is taken as it is', () => {
    vi.stubGlobal('CSS', undefined);

    expect(isSupported('color', 'reddish')).toBe(true);
  });
});
