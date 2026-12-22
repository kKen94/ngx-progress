import { AxeBuilder } from '@axe-core/playwright';

import { expect, test } from './fixtures';

const PAGES = [
  ['the demo', './'],
  ['the plain page', 'element.html'],
] as const;

for (const [name, path] of PAGES) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`Given ${name} in its ${colorScheme} theme, When axe reads it, Then it finds no problem, with a progress or without`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      // With the real clock, and not with the one of the other tests: axe waits for the timers of the page.
      await page.goto(path);
      const idle = await new AxeBuilder({ page }).analyze();

      await page.getByRole('button', { name: 'Start' }).click();
      await expect(page.getByRole('progressbar')).toBeVisible();
      const busy = await new AxeBuilder({ page }).analyze();

      expect(idle.violations).toEqual([]);
      expect(busy.violations).toEqual([]);
    });
  }
}
