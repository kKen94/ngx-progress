import { type Page, test as base, expect } from '@playwright/test';

/**
 * The tests' own `test`, with two checks that are on in every test. A request for another site is stopped, and fails the
 * test with its address: the package and its demo need nothing from the internet. An error on the page fails the test
 * too, such as one that its script throws, or a style that its security policy refuses.
 */
export const test = base.extend<{ noInternet: undefined; noErrors: undefined }>({
  noInternet: [
    async ({ context, baseURL }, use) => {
      const home = new URL(baseURL ?? 'http://invalid').origin;
      const escaped: string[] = [];
      await context.route(
        url => url.origin !== home,
        async route => {
          escaped.push(`${route.request().method()} ${route.request().url()}`);
          await route.abort('blockedbyclient');
        },
      );
      await use(undefined);
      expect(escaped, 'requests that left for the internet').toEqual([]);
    },
    { auto: true },
  ],
  noErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => {
        if (message.type() === 'error') {
          errors.push(message.text());
        }
      });
      await use(undefined);
      expect(errors, 'errors on the page').toEqual([]);
    },
    { auto: true },
  ],
});

/**
 * Opens a page whose timers only the test moves, with `page.clock.runFor()`: the bar stays where it is while the test
 * looks at it, and a slow answer takes no time. The animations of CSS run as usual.
 *
 * @param page - The page.
 * @param path - The address, from the one of the demo.
 */
export async function openWithClock(page: Page, path: string): Promise<void> {
  await page.clock.install({ time: 0 });
  await page.goto(path);
  await page.clock.pauseAt(60_000);
}

/**
 * Moves the bar of the plain page, as its own script does.
 *
 * @param page - The page.
 * @param value - How far the bar goes, from 0 to 100.
 */
export async function moveBar(page: Page, value: number): Promise<void> {
  await page.evaluate(async target => {
    const url = new URL('kken94-ngx-progress-element.mjs', document.baseURI).href;
    const { progress } = (await import(url)) as typeof import('@kken94/ngx-progress/element');
    progress.set(target);
  }, value);
}

export { expect } from '@playwright/test';
