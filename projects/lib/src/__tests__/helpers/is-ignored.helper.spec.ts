import { HttpContext, HttpRequest } from '@angular/common/http';
import { describe, expect, it } from 'vitest';

import { SKIP_NGX_PROGRESS } from '../../constants';
import { isIgnored } from '../../helpers';

describe('isIgnored', () => {
  it('Given an empty configuration, When a request is checked, Then it is not ignored', () => {
    expect(isIgnored(new HttpRequest('GET', '/api/users'), {})).toBe(false);
  });

  it.each([
    ['/api/users', false],
    ['/api/status', true],
    ['/health?deep=true', true],
  ])('Given the addresses to ignore, When a request to %s is checked, Then the answer is %s', (url, expected) => {
    const config = { ignoredUrls: [/\/status$/, /^\/health/] };

    expect(isIgnored(new HttpRequest('GET', url), config)).toBe(expected);
  });

  it('Given an expression with the g flag, When the same request is checked again, Then the answer is the same', () => {
    const config = { ignoredUrls: [/status/g] };
    const request = new HttpRequest('GET', '/api/status');

    const answers = [1, 2, 3].map(() => isIgnored(request, config));

    expect(answers).toEqual([true, true, true]);
  });

  it('Given a request that asks to be ignored, When it is checked, Then it is, whatever its address', () => {
    const context = new HttpContext().set(SKIP_NGX_PROGRESS, true);

    expect(isIgnored(new HttpRequest('GET', '/api/users', { context }), {})).toBe(true);
  });
});
