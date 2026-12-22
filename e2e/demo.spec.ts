import { expect, openWithClock, test } from './fixtures';

/** How long the fake backend takes to answer, with the time that the bar takes to fill up and hide. */
const ANSWER_MS = 3500;

test.describe('the demo', () => {
  test('Given a slow request, When it is sent, Then the bar shows until the answer comes @smoke', async ({ page }) => {
    await openWithClock(page, './');
    const bar = page.getByRole('progressbar', { name: 'Loading the users' });
    await expect(bar).toBeHidden();

    await page.getByRole('button', { name: 'Load the users' }).click();
    await page.clock.runFor(300);
    await expect(bar).toBeVisible();
    await expect(bar).toHaveAttribute('aria-valuenow', '2');
    await page.clock.runFor(ANSWER_MS);

    await expect(page.getByRole('cell', { name: 'Ada Lovelace' })).toBeVisible();
    await expect(bar).toBeHidden();
  });

  test('Given a request that fails next to one that does not, When it fails, Then the bar goes on for the other', async ({
    page,
  }) => {
    await openWithClock(page, './');
    const bar = page.getByRole('progressbar');

    await page.getByRole('button', { name: 'Load, and fail' }).click();
    await page.clock.runFor(1000);
    await page.getByRole('button', { name: 'Load the users' }).click();
    await page.clock.runFor(2500);

    await expect(page.getByRole('status')).toContainText('The request has failed');
    await expect(bar).toBeVisible();
    await page.clock.runFor(ANSWER_MS);
    await expect(bar).toBeHidden();
  });

  test('Given a progress that is on, When it is disabled, Then the bar hides until it is enabled again', async ({
    page,
  }) => {
    await openWithClock(page, './');
    const bar = page.getByRole('progressbar');
    await page.getByRole('button', { name: 'Start' }).click();
    await expect(bar).toBeVisible();

    await page.getByLabel('Enabled').uncheck();
    await page.clock.runFor(100);
    await expect(bar).toBeHidden();
    await page.getByLabel('Enabled').check();
    await page.clock.runFor(100);

    await expect(bar).toBeVisible();
  });

  test('Given the form of the options, When they change, Then the bar and the code follow them', async ({ page }) => {
    await openWithClock(page, './');

    await page.getByLabel('Height').fill('8');
    await page.getByLabel('Color', { exact: true }).fill('#ff0000');
    await page.getByLabel('Show the overlay').uncheck();
    await page.getByRole('button', { name: 'Start' }).click();
    await page.clock.runFor(100);

    const bar = page.locator('ngx-progress [part="bar"]');
    await expect(bar).toHaveCSS('height', '8px');
    await expect(bar).toHaveCSS('background-color', 'rgb(255, 0, 0)');
    await expect(page.locator('ngx-progress [part="overlay"]')).toBeHidden();
    await expect(page.locator('pre').first()).toContainText('barHeight="8px"');
    await expect(page.locator('pre').last()).toContainText('bar-height="8px"');
  });
});
