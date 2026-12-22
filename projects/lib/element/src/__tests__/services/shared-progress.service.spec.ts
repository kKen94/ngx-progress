import { describe, expect, it } from 'vitest';

import { ProgressService, sharedProgress } from '../../services';

describe('sharedProgress', () => {
  it('Given a page, When the library loads, Then its progress is where every copy of version 3 looks for it', () => {
    // Written in full: with another name, two copies of different releases would no longer find each other.
    const key = Symbol.for('@kken94/ngx-progress.v3');

    expect(sharedProgress).toBeInstanceOf(ProgressService);
    expect(Reflect.get(globalThis, key)).toBe(sharedProgress);
  });
});
