import { test, expect } from './helpers.mjs';

test.use({ serviceWorkers: 'allow' });

test('it opens with no connection after the first visit', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'only Chromium can take the service worker offline here');
  await page.goto('./');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#hello')).toBeVisible();
  await page.click('#bg_');
  await page.click('#h-read');
  await expect(page.locator('#h-read')).toHaveAttribute('aria-pressed', 'true');
});

test('a new version shows on the next visit, not the one after', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'only Chromium can answer for the service worker here');
  await page.goto('./');
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await context.route('**/', async (route) => {
    const answer = await route.fetch();
    await route.fulfill({
      response: answer,
      body: (await answer.text()).replace('<title>', '<title>New '),
    });
  });
  await page.reload();
  await expect(page).toHaveTitle(/^New /);
});
