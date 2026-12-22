import type { Locator, Page } from '@playwright/test';

import { expect, moveBar, openWithClock, test } from './fixtures';

/** The plain page: no framework, and a security policy that forbids the styles and the scripts written inside it. */
const PAGE = 'element.html';

const part = (page: Page, name: string): Locator => page.locator(`ngx-progress [part="${name}"]`);

/** Reads where an element is, to a tenth of a pixel. */
async function boxOf(locator: Locator): Promise<{ left: number; right: number; top: number; width: number }> {
  return locator.evaluate(element => {
    const { left, right, top, width } = element.getBoundingClientRect();
    const [l = 0, r = 0, t = 0, w = 0] = [left, right, top, width].map(value => Math.round(value * 10) / 10);
    return { left: l, right: r, top: t, width: w };
  });
}

/**
 * Reads the area inside the border of an element, which is what the overlay and the bar can fill. The border is the same on
 * every side. `clientWidth` and `clientHeight` are whole pixels, while the text of the area can make it end between two.
 */
async function insideOf(locator: Locator): Promise<{ left: number; top: number; width: number; height: number }> {
  return locator.evaluate(element => {
    const { left, top, width, height } = element.getBoundingClientRect();
    const { clientLeft: side, clientTop: edge } = element;
    return { left: left + side, top: top + edge, width: width - 2 * side, height: height - 2 * edge };
  });
}

test.beforeEach(async ({ page }) => {
  await openWithClock(page, PAGE);
});

test.describe('the web component in a plain page', () => {
  test('Given a page without a framework, When a task starts and ends, Then the bar shows and hides @smoke', async ({
    page,
  }) => {
    const bar = page.getByRole('progressbar', { name: 'Loading' });

    await page.getByRole('button', { name: 'Start' }).click();
    await page.clock.runFor(300);
    await expect(bar).toBeVisible();
    await expect(bar).toHaveAttribute('aria-valuenow', '2');
    await page.getByRole('button', { name: 'End' }).click();
    await page.clock.runFor(300);

    await expect(bar).toBeHidden();
  });

  test('Given an area with a position, When a task is in progress, Then the overlay covers it and stops the pointer only', async ({
    page,
  }) => {
    const covered = page.locator('#covered');
    await covered.evaluate(button => {
      button.addEventListener('click', () => {
        button.textContent = 'Pressed';
      });
    });

    await page.getByRole('button', { name: 'Start' }).click();

    const { left, top, width, height } = await insideOf(page.locator('#area'));
    const box = await part(page, 'overlay').boundingBox();
    expect(box?.x).toBeCloseTo(left, 0);
    expect(box?.y).toBeCloseTo(top, 0);
    expect(box?.width).toBeCloseTo(width, 0);
    expect(box?.height).toBeCloseTo(height, 0);
    const onTop = await covered.evaluate(button => {
      const { x, y, width: w, height: h } = button.getBoundingClientRect();
      return document.elementFromPoint(x + w / 2, y + h / 2)?.localName;
    });
    expect(onTop).toBe('ngx-progress');
    // The README says so: a page that must stop the keyboard too makes the area inert.
    await covered.press('Enter');
    await expect(covered).toHaveText('Pressed');
  });

  test('Given a bar at half of its way, When it is drawn, Then it fills the first half of the area', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Start' }).click();
    await moveBar(page, 50);

    const { left, top, width } = await insideOf(page.locator('#area'));
    await expect.poll(async () => (await boxOf(part(page, 'bar'))).right).toBeCloseTo(left + width / 2, 0);
    expect((await boxOf(part(page, 'bar'))).top).toBeCloseTo(top, 0);
  });

  test('Given a page written from right to left, When the bar is at half of its way, Then it fills the other half', async ({
    page,
  }) => {
    await page.evaluate(() => {
      document.documentElement.dir = 'rtl';
    });
    await page.getByRole('button', { name: 'Start' }).click();
    await moveBar(page, 50);

    const { left, width } = await insideOf(page.locator('#area'));
    await expect.poll(async () => (await boxOf(part(page, 'bar'))).left).toBeCloseTo(left + width / 2, 0);
  });

  test('Given a bar inside another, When a task starts, Then only the inner one shows, until it leaves', async ({
    page,
  }) => {
    await page.evaluate(() => {
      const area = document.createElement('div');
      area.style.position = 'relative';
      area.innerHTML = '<ngx-progress id="inner"></ngx-progress><p>An inner area</p>';
      document.querySelector('#content')?.append(area);
    });
    const outer = page.locator('#area > ngx-progress').getByRole('progressbar');
    const inner = page.locator('#inner').getByRole('progressbar');

    await page.getByRole('button', { name: 'Start' }).click();
    await expect(inner).toBeVisible();
    await expect(outer).toBeHidden();
    await page.locator('#inner').evaluate(element => {
      element.remove();
    });

    await expect(outer).toBeVisible();
  });

  test('Given an indeterminate bar, When a task starts, Then it runs from side to side, and tells no value', async ({
    page,
  }) => {
    await page.locator('ngx-progress').evaluate(element => {
      element.setAttribute('indeterminate', '');
    });

    await page.getByRole('button', { name: 'Start' }).click();

    await expect(page.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow');
    const animations = await part(page, 'bar').evaluate(bar => [
      getComputedStyle(bar, '::before').animationName,
      getComputedStyle(bar, '::after').animationName,
    ]);
    expect(animations).toEqual(['run', 'run-after']);
  });

  test('Given a page that styles the parts, When a task starts, Then they have its style', async ({ page }) => {
    await page.evaluate(() => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync('ngx-progress::part(bar) { background: rgb(1, 2, 3); }');
      document.adoptedStyleSheets = [sheet];
    });

    await page.getByRole('button', { name: 'Start' }).click();

    await expect(part(page, 'bar')).toHaveCSS('background-color', 'rgb(1, 2, 3)');
  });
});

test.describe('the preferences of the reader', () => {
  test('Given a reader who prefers less motion, When a task starts, Then the bar does not slide and the spinner is slow', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });

    await page.getByRole('button', { name: 'Start' }).click();

    await expect(part(page, 'bar')).toHaveCSS('transition-duration', '0s');
    await expect(part(page, 'spinner')).toHaveCSS('animation-duration', '6s');
  });

  test('Given a theme of high contrast, When a task starts, Then the bar has a color of the theme', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === 'webkit', 'WebKit has no themes of high contrast');
    await page.emulateMedia({ forcedColors: 'active' });

    await page.getByRole('button', { name: 'Start' }).click();

    const highlight = await page.evaluate(() => {
      const probe = document.createElement('div');
      probe.style.setProperty('forced-color-adjust', 'none');
      probe.style.backgroundColor = 'Highlight';
      document.body.append(probe);
      const color = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return color;
    });
    await expect(part(page, 'bar')).toHaveCSS('background-color', highlight);
  });
});
