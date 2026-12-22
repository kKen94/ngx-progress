import { HttpContext } from '@angular/common/http';
import { describe, expect, it } from 'vitest';

import { SKIP_NGX_PROGRESS } from '../../constants';

describe('SKIP_NGX_PROGRESS', () => {
  it('Given a request that does not say, When the token is read, Then it is false', () => {
    expect(new HttpContext().get(SKIP_NGX_PROGRESS)).toBe(false);
  });
});
