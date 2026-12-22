import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CLOSING_MS, OPTION_ATTRIBUTES } from '../../constants';
import styles from '../../elements/ngx-progress.element.css' with { type: 'text' };
import { NgxProgressElement, progress } from '../../index';
import type { NgxProgressOptions } from '../../models';
import { partsOf } from '../_parts-of';

/** The classes that the parts take while they are drawn, besides the one that names them. */
const STATE_CLASSES = ['indeterminate', 'rewound'];

/** Adds HTML to the page, and waits for its bars to join the progress. Returns the first one. */
async function addBar(html = '<ngx-progress></ngx-progress>'): Promise<NgxProgressElement> {
  const area = document.createElement('div');
  area.innerHTML = html;
  document.body.append(area);
  await Promise.resolve();
  const element = area.querySelector('ngx-progress');
  if (!element) {
    throw new Error('The page has no <ngx-progress>');
  }
  return element;
}

function isShown(element: Element): boolean {
  return !partsOf(element).root.hidden;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  progress.terminate();
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('the options of the element', () => {
  /** The defaults of version 2, which pages count on, and the one of the label, which is new. */
  const DEFAULTS: NgxProgressOptions = {
    color: '#0984e3',
    showSpinner: true,
    showBar: true,
    indeterminate: false,
    barHeight: '1px',
    spinnerDiameter: '10px',
    initialValue: 0,
    overlay: true,
    overlayValue: 1,
    spinnerSpeed: 4,
    label: 'Loading',
  };
  const VALUES: NgxProgressOptions = {
    color: 'red',
    showSpinner: false,
    showBar: false,
    indeterminate: true,
    barHeight: '3px',
    spinnerDiameter: '2rem',
    initialValue: 10,
    overlay: false,
    overlayValue: 0.5,
    spinnerSpeed: 7,
    label: 'Caricamento',
  };
  const NAMES = Object.keys(VALUES) as (keyof NgxProgressOptions)[];

  it.each(NAMES)('Given a new element, When %s is read, Then it is the default', name => {
    expect(new NgxProgressElement()[name]).toBe(DEFAULTS[name]);
  });

  it.each(NAMES)('Given an element, When %s is set, Then the property and its attribute have it', name => {
    const element = new NgxProgressElement();

    Reflect.set(element, name, VALUES[name]);

    expect(element[name]).toBe(VALUES[name]);
    expect(element.getAttribute(OPTION_ATTRIBUTES[name])).toBe(String(VALUES[name]));
  });

  it.each(NAMES)('Given %s with a value, When it is set to undefined, Then it goes back to the default', name => {
    const element = new NgxProgressElement();
    Reflect.set(element, name, VALUES[name]);

    Reflect.set(element, name, undefined);

    expect(element[name]).toBe(DEFAULTS[name]);
  });

  it('Given an element without attributes, When it enters the page, Then the parts have the defaults', async () => {
    expect.assertions(3);
    const { root, progress: named } = partsOf(await addBar());

    expect(root.style.getPropertyValue('--color')).toBe(DEFAULTS.color);
    expect(root.style.getPropertyValue('--bar-height')).toBe(DEFAULTS.barHeight);
    expect(named.getAttribute('aria-label')).toBe(DEFAULTS.label);
  });

  it('Given an element written in HTML, When its attributes are read, Then the parts have them', async () => {
    expect.assertions(3);
    const element = await addBar('<ngx-progress bar-height="4px" overlay="false" color="tomato"></ngx-progress>');

    const { root, overlay } = partsOf(element);

    expect(root.style.getPropertyValue('--bar-height')).toBe('4px');
    expect(root.style.getPropertyValue('--color')).toBe('tomato');
    expect(overlay.hidden).toBe(true);
  });

  it('Given an element on the page, When an attribute changes, Then the parts follow it', async () => {
    expect.assertions(2);
    const element = await addBar();

    element.setAttribute('show-spinner', 'false');
    const isHidden = partsOf(element).spinner.hidden;
    element.removeAttribute('show-spinner');

    expect(isHidden).toBe(true);
    expect(partsOf(element).spinner.hidden).toBe(false);
  });
});

describe('the style of the element', () => {
  it('Given many elements, When they are made, Then they share one style sheet, whose rules the browser understood', () => {
    const [first, second] = [new NgxProgressElement(), new NgxProgressElement()].map(
      element => element.shadowRoot?.adoptedStyleSheets,
    );

    const rules = Array.from(first?.[0]?.cssRules ?? [], rule => rule.cssText);

    expect(first).toHaveLength(1);
    expect(second?.[0]).toBe(first?.[0]);
    expect(rules.some(text => text.startsWith(':host'))).toBe(true);
    expect(rules.some(text => text.startsWith('.bar'))).toBe(true);
  });

  it('Given a page whose security policy forbids inline styles, When the element is made, Then it brings no style tag', () => {
    // The custom properties are set from script, which the policy allows: e2e/element.spec.ts checks it in a browser.
    expect(new NgxProgressElement().shadowRoot?.querySelector('style')).toBeNull();
  });

  it('Given the parts of the element, When the style names a class, Then it is one of theirs', () => {
    const { root } = partsOf(new NgxProgressElement());
    const ofParts = new Set(Array.from(root.querySelectorAll('[class]'), part => part.className));

    const named = new Set(Array.from(styles.matchAll(/\.([a-z]+)/g), ([, name]) => name));

    expect(named).toEqual(new Set([...ofParts, ...STATE_CLASSES]));
  });

  it('Given a progress that shows, When the style reads a custom property, Then the element has set it', async () => {
    expect.assertions(1);
    const element = await addBar();
    progress.start();
    const { root, bar } = partsOf(element);

    const read = new Set(Array.from(styles.matchAll(/var\((--[a-z-]+)/g), ([, name]) => name));

    expect(read).toEqual(new Set([...root.style, ...bar.style]));
  });
});

describe('the progress on the element', () => {
  it('Given an element on the page, When a task starts and ends, Then it shows, fills up and hides', async () => {
    expect.assertions(2);
    const element = await addBar();
    const before = isShown(element);

    progress.start();
    const during = isShown(element);
    progress.end();
    const { bar } = partsOf(element);
    const last = bar.style.getPropertyValue('--value');
    vi.advanceTimersByTime(CLOSING_MS);

    expect([before, during, isShown(element)]).toEqual([false, true, false]);
    expect(last).toBe('100');
  });

  it('Given an element with an initial value, When a task starts, Then the bar starts from there', async () => {
    expect.assertions(1);
    const element = await addBar('<ngx-progress initial-value="30"></ngx-progress>');

    progress.start();

    expect(partsOf(element).progress.getAttribute('aria-valuenow')).toBe('30');
  });

  it('Given a page with nested areas, When a task starts, Then only the bar of the deepest area shows', async () => {
    expect.assertions(2);
    // The outer bar comes last in the document, and enters it last.
    const inner = await addBar(
      '<main><section><ngx-progress id="inner"></ngx-progress></section><ngx-progress id="outer"></ngx-progress></main>',
    );
    const outer = document.querySelector('#outer');

    progress.start();

    expect(isShown(inner)).toBe(true);
    expect(outer && isShown(outer)).toBe(false);
  });

  it('Given a task in progress, When a bar enters the page and gets its options right after, Then it starts from them', async () => {
    expect.assertions(1);
    progress.start();

    const element = document.createElement('ngx-progress');
    document.body.append(element);
    element.initialValue = 30;
    await Promise.resolve();

    expect(progress.state.value).toBe(30);
  });

  it('Given a bar that enters the page and leaves at once, When a task starts, Then it does not show', async () => {
    expect.assertions(1);
    const element = document.createElement('ngx-progress');
    document.body.append(element);
    element.remove();
    await Promise.resolve();

    progress.start();

    expect(isShown(element)).toBe(false);
  });

  it('Given a bar that shows, When it leaves the page, Then it hides, and it shows again if it comes back', async () => {
    expect.assertions(2);
    const element = await addBar();
    progress.start();

    element.remove();
    const away = isShown(element);
    document.body.append(element);
    await Promise.resolve();

    expect(away).toBe(false);
    expect(isShown(element)).toBe(true);
  });
});
