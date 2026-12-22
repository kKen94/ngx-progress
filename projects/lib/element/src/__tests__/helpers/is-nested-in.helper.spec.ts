import { beforeEach, describe, expect, it } from 'vitest';

import { isNestedIn } from '../../helpers';

function find(id: string): Element {
  const found = document.getElementById(id);
  if (!found) {
    throw new Error(`The page has no #${id}`);
  }
  return found;
}

describe('isNestedIn', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <main>
        <section><div><i id="deep"></i></div><i id="inner"></i><i id="twin"></i></section>
        <aside><i id="apart"></i></aside>
        <i id="outer"></i>
      </main>`;
  });

  it.each([
    ['inner', 'outer', true, 'the area of one is inside that of the other'],
    ['deep', 'outer', true, 'there are other elements between them'],
    ['outer', 'inner', false, 'the area is around the other'],
    ['inner', 'apart', false, 'the areas are apart'],
    ['inner', 'twin', false, 'they cover the same area'],
  ])('Given #%s and #%s, When asked, Then it is %s, because %s', (inner, outer, expected) => {
    expect(isNestedIn(find(inner), find(outer))).toBe(expected);
  });

  it('Given an element at the top of a shadow root, which has no parent, When asked, Then it is inside nothing', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const top = document.createElement('i');
    host.attachShadow({ mode: 'open' }).append(top);

    expect(isNestedIn(top, find('outer'))).toBe(false);
    expect(isNestedIn(find('outer'), top)).toBe(false);
  });
});
