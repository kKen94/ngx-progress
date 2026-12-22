import { describe, expect, it } from 'vitest';

import { upgradeOptions } from '../../helpers';

/** An element whose option is an accessor of its class, as those of `<ngx-progress>` are. */
class Upgraded extends HTMLElement {
  readonly received: unknown[] = [];

  set barHeight(value: unknown) {
    this.received.push(value);
  }
}

customElements.define('test-upgraded', Upgraded);

describe('upgradeOptions', () => {
  it('Given an option set before the tag was defined, When it is upgraded, Then the accessor of the class receives it', () => {
    const element = new Upgraded();
    Object.defineProperty(element, 'barHeight', { configurable: true, enumerable: true, value: '3px', writable: true });

    upgradeOptions(element);

    expect(element.received).toEqual(['3px']);
    expect(Object.hasOwn(element, 'barHeight')).toBe(false);
  });

  it('Given no option set before, When it is upgraded, Then the accessors receive nothing', () => {
    const element = new Upgraded();

    upgradeOptions(element);

    expect(element.received).toEqual([]);
  });
});
