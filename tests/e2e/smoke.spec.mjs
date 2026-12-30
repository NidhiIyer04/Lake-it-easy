// The few things that must work. These also run against the live site after every deploy.
import { test, expect, openLake } from './helpers.mjs';

test('a new visitor can start a lake and light a building', async ({ page }) => {
  await openLake(page);
  await page.click('#h-read');
  await expect(page.locator('#h-read')).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('#h-read')).toHaveAttribute('aria-pressed', 'true');
});

test('every page opens', async ({ page }) => {
  for (const path of ['about/', 'privacy/', 'terms/']) {
    expect((await page.goto(path)).status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
  }
  expect((await page.goto('nothing-here')).status()).toBe(404);
});

test('every tab opens', async ({ page }) => {
  await openLake(page);
  for (const tab of ['Plan', 'Journal', 'Progress', 'Vision', 'Today']) {
    await page.locator('#bar').getByRole('link', { name: tab }).click();
    await expect(page.locator('h1:visible').first()).toBeVisible();
  }
  await page.click('#chest');
  await expect(page.getByRole('heading', { name: 'The drawer' })).toBeVisible();
  await page.click('#chest');
  await expect(page.locator('#hi')).toBeVisible();
});
