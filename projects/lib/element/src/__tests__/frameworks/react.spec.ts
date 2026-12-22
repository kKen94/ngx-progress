import { act, createElement } from 'react';
import { type Root, createRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type NgxProgressAttributes, type NgxProgressElement, progress } from '../../index';
import { partsOf } from '../_parts-of';

let area: HTMLElement;
let root: Root;

/** Renders the bar with some attributes, as `<ngx-progress show-bar="false" />` does in JSX. */
function render(attributes: NgxProgressAttributes): NgxProgressElement {
  act(() => {
    root.render(createElement('ngx-progress', attributes));
  });
  const element = area.querySelector('ngx-progress');
  if (!element) {
    throw new Error('React rendered no <ngx-progress>');
  }
  return element;
}

beforeEach(() => {
  // What React asks of the tests that call `act`.
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  area = document.createElement('div');
  document.body.append(area);
  root = createRoot(area);
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  progress.terminate();
  area.remove();
  vi.unstubAllGlobals();
});

describe('<ngx-progress> in React', () => {
  it('Given attributes, When React renders them, Then the element has the options', () => {
    const element = render({ 'show-bar': 'false', overlay: 'false', 'bar-height': '2px', 'spinner-speed': 7 });

    expect([element.showBar, element.overlay, element.barHeight, element.spinnerSpeed]).toEqual([
      false,
      false,
      '2px',
      7,
    ]);
  });

  it('Given attributes, When React renders without them, Then the options go back to their defaults', () => {
    render({ overlay: 'false', 'bar-height': '2px' });

    const element = render({});

    expect([element.overlay, element.barHeight]).toEqual([true, '1px']);
  });

  it('Given a bar that React rendered, When a task starts, Then it shows', async () => {
    expect.assertions(1);
    const element = render({});
    await Promise.resolve();

    progress.start();

    expect(partsOf(element).root.hidden).toBe(false);
  });

  it('Given a server, When React renders the bar, Then the page comes with its attributes', () => {
    const html = renderToString(createElement('ngx-progress', { 'show-bar': 'false', 'bar-height': '2px' }));

    expect(html).toBe('<ngx-progress show-bar="false" bar-height="2px"></ngx-progress>');
  });
});
