import { defineConfig, devices } from '@playwright/test';

/**
 * The end-to-end tests run on the production build of the demo, which has the package as `npm run build` makes it, served
 * as GitHub Pages serves it (scripts/serve-dist.mjs). With BASE_URL set they run on that address instead, and start no
 * server: the deploy runs the `@smoke` tests that way on the published page.
 *
 * PLAYWRIGHT_CHANNEL runs the tests of Chromium in an installed browser, such as `chrome`, without downloading the one of
 * Playwright: `PLAYWRIGHT_CHANNEL=chrome npm run e2e -- --project=chromium`.
 */
const PORT = 4311;
const publishedUrl = process.env['BASE_URL'];
const channel = process.env['PLAYWRIGHT_CHANNEL'];

export default defineConfig({
  testDir: 'e2e',
  // A committed `test.only` would silently run one test.
  forbidOnly: true,
  fullyParallel: true,
  retries: 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: publishedUrl ?? `http://127.0.0.1:${PORT}/ngx-progress/`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], ...(channel ? { channel } : {}) } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'iphone', use: { ...devices['iPhone 15'] } },
  ],
  ...(publishedUrl
    ? {}
    : {
        webServer: {
          command: `node scripts/serve-dist.mjs ${PORT}`,
          url: `http://127.0.0.1:${PORT}/ngx-progress/`,
          reuseExistingServer: false,
        },
      }),
});
