import { describe, expect, it } from 'vitest';

import { CLOSING_MS } from '../../constants';
import { createParts } from '../../helpers';

describe('createParts', () => {
  it('Given new parts, When nothing is in progress yet, Then they are hidden', () => {
    expect(createParts().root.hidden).toBe(true);
  });

  it('Given new parts, When screen readers meet the progress, Then the track and the spinner are inside it', () => {
    const { progress, track, bar, spinner } = createParts();

    expect(progress.getAttribute('role')).toBe('progressbar');
    expect([...progress.children]).toEqual([track, spinner]);
    expect([...track.children]).toEqual([bar]);
  });

  it('Given new parts, When the style asks how long the bar has to fill up, Then it is the time before they hide', () => {
    expect(createParts().root.style.getPropertyValue('--closing-time')).toBe(`${CLOSING_MS}ms`);
  });

  it('Given a page that styles the parts, When they are made, Then the bar, the overlay and the spinner have a public name', () => {
    const { root } = createParts();

    const names = Array.from(root.querySelectorAll('[part]'), part => part.getAttribute('part'));

    expect(names.sort()).toEqual(['bar', 'overlay', 'spinner']);
  });
});
