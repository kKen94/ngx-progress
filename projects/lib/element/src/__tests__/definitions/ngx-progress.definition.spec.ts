import { afterEach, describe, expect, it, vi } from 'vitest';

import { NgxProgressElement, progress } from '../../index';
import { partsOf } from '../_parts-of';

describe('the tag <ngx-progress>', () => {
  afterEach(() => {
    progress.terminate();
    document.body.replaceChildren();
  });

  it('Given a page that loads the library, When it makes the tag, Then it is the element', () => {
    expect(document.createElement('ngx-progress')).toBeInstanceOf(NgxProgressElement);
  });

  it('Given a page that loads two copies of the library, When one starts a task, Then the bar of the other shows it', async () => {
    expect.assertions(3);
    vi.resetModules();
    const other = await import('../../index');
    const element = document.createElement('ngx-progress');
    document.body.append(element);
    await Promise.resolve();

    other.progress.start();

    expect(other.NgxProgressElement).not.toBe(NgxProgressElement);
    expect(element).toBeInstanceOf(NgxProgressElement);
    expect(partsOf(element).root.hidden).toBe(false);
  });

  it('Given an element that was on the page before the tag was defined, When it is defined, Then it keeps what was set', () => {
    // Frameworks set the properties of the tags they render, whether their modules have loaded or not.
    const early = document.createElement('early-progress');
    Object.assign(early, { barHeight: '6px', overlay: false });
    document.body.append(early);

    customElements.define('early-progress', class extends NgxProgressElement {});

    const { root, overlay } = partsOf(early);
    expect(early.getAttribute('bar-height')).toBe('6px');
    expect(root.style.getPropertyValue('--bar-height')).toBe('6px');
    expect(overlay.hidden).toBe(true);
  });
});
