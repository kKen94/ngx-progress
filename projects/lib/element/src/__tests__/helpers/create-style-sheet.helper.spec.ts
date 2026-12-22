import { afterEach, describe, expect, it, vi } from 'vitest';

import { createStyleSheet } from '../../helpers';

describe('createStyleSheet', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('Given some rules, When a style sheet is made of them, Then it has them', () => {
    const { cssRules } = createStyleSheet('.a { color: red; } .b { color: blue; }');

    expect(Array.from(cssRules, rule => rule.cssText.split(' ')[0])).toEqual(['.a', '.b']);
  });

  it('Given a page whose style sheets take no rules from script, such as the one of Jest, When one is made, Then it stays empty', () => {
    class FormerStyleSheet {
      readonly cssRules: readonly CSSRule[] = [];
    }
    vi.stubGlobal('CSSStyleSheet', FormerStyleSheet);

    expect(createStyleSheet('.a { color: red; }').cssRules).toHaveLength(0);
  });
});
