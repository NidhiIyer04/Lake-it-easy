import { test, expect } from './helpers.mjs';

test('the welcome shows within eight seconds on slow 3G', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'uses the Chrome developer protocol');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 400,
    downloadThroughput: 50 * 1024,
    uploadThroughput: 50 * 1024,
  });
  const start = Date.now();
  await page.goto('./', { waitUntil: 'commit' });
  await expect(page.locator('#hello')).toBeVisible({ timeout: 15000 });
  const took = Date.now() - start;
  console.log(`slow 3G: ready in ${(took / 1000).toFixed(1)} s`);
  expect(took).toBeLessThan(8000);
});

test('it works with no fonts and no pictures', async ({ page }) => {
  await page.route(/\.(woff2|png|jpg|svg|ico)$/, (r) => r.abort());
  await page.goto('./');
  await expect(page.locator('#hello')).toBeVisible();
});

test('it makes no requests to other companies', async ({ page, baseURL }) => {
  const others = [];
  page.on('request', (r) => {
    if (/^http/.test(r.url()) && !r.url().startsWith(new URL(baseURL).origin)) others.push(r.url());
  });
  await page.goto('./');
  await page.click('#bg_');
  await page.waitForTimeout(500);
  expect(others).toEqual([]);
});
