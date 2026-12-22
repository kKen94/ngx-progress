import { afterEach, describe, expect, it, vi } from 'vitest';

import { defineOnce } from '../../helpers';

describe('defineOnce', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('Given a new tag, When it is defined, Then the page has it', () => {
    const First = class extends HTMLElement {};

    defineOnce('test-once', First);

    expect(customElements.get('test-once')).toBe(First);
  });

  it('Given a tag that another copy defined, When it is defined again, Then the first one stays and nothing throws', () => {
    const First = class extends HTMLElement {};
    defineOnce('test-twice', First);

    defineOnce('test-twice', class extends HTMLElement {});

    expect(customElements.get('test-twice')).toBe(First);
  });

  it('Given a server, which has no tags, When a tag is defined, Then nothing happens', () => {
    vi.stubGlobal('customElements', undefined);

    expect(() => {
      defineOnce('test-server', class extends HTMLElement {});
    }).not.toThrow();
  });
});
