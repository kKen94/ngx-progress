import { describe, expect, it } from 'vitest';

import { progress } from '../../index';
import { sharedProgress } from '../../services';

describe('progress', () => {
  it('Given a script of the page, When it uses the progress, Then it is the one that the bars share', () => {
    expect(progress).toBe(sharedProgress);
  });
});
