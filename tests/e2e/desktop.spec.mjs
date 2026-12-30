// On a wide screen the app has its own layout, not a stretched phone.
import { test, expect, openLake } from './helpers.mjs';

test.beforeEach(({ isMobile }) => test.skip(isMobile, 'only for wide screens'));

test('Today keeps the village and the desk side by side, and only the desk scrolls', async ({
  page,
}) => {
  await openLake(page);
  const stage = await page.locator('#stage').boundingBox(),
    desk = await page.locator('#log').boundingBox();
  expect(stage.x + stage.width).toBeLessThanOrEqual(desk.x + 1);
  await page.locator('#sparkgo').scrollIntoViewIfNeeded();
  expect((await page.locator('#stage').boundingBox()).y).toBe(stage.y);
});

test('the journal lies open, with the day on the right of the month', async ({ page }) => {
  await openLake(page);
  await page.goto('./#journal');
  await expect(page.locator('#month')).toBeVisible();
  await expect(page.locator('#jd')).toHaveText('Thursday');
  await page.click('[id="j2027-03-02"]');
  await expect(page.locator('#jd')).toHaveText('Tuesday');
  await expect(page.locator('#month')).toBeVisible();
  await page.fill('#jnote', 'Written on the right-hand page');
  await page.locator('#jnote').blur();
  await page.click('#dec1');
  await expect(page.locator('#dec1')).toHaveText('Done');
  await expect(page.locator('#dec2')).toHaveText('Stickers');
  await page.click('#sk-lantern');
  await expect(page.locator('#sh1 .stk')).toHaveCount(1);
  await expect(page.locator('#sh2 .stk')).toHaveCount(0);
});

test('nothing is wider than the window on any page', async ({ page }) => {
  await openLake(page);
  for (const width of [920, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    for (const view of [
      'home',
      'plan',
      'journal',
      'progress',
      'vision',
      'drawer',
      'body',
      'books',
    ]) {
      await page.goto(`./#${view}`);
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over, `${view} at ${width}`).toBeLessThanOrEqual(0);
    }
  }
});
