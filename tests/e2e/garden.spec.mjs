// The garden: a flower for each day, a pot for each habit.
import { test, expect, openLake, bringIn, emptyBackup } from './helpers.mjs';

test('each day is a flower that opens that day, and a rest is a mushroom', async ({ page }) => {
  await openLake(page);
  await bringIn(
    page,
    JSON.stringify({
      ...emptyBackup,
      days: {
        '2027-03-01': { h: { read: 1 }, mood: 4 },
        '2027-03-02': { h: {}, energy: 'rest' },
      },
    }),
  );
  await page.goto('./#progress');
  await expect(page.locator('.plot')).toHaveCount(31);
  await expect(page.locator('#pd-2027-03-01')).toHaveAccessibleName(/in bloom/);
  await expect(page.locator('#pd-2027-03-02')).toHaveAccessibleName(/rested/);
  await expect(page.locator('#pd-2027-03-03')).toHaveAccessibleName(/grass/);
  await expect(page.locator('#pd-2027-03-20')).toBeDisabled();
  await page.click('#spyear');
  await expect(page.locator('.plot')).toHaveCount(12);
  await page.click('#hb-read');
  await expect(page.getByRole('heading', { name: 'Read', exact: true })).toBeVisible();
  await expect(page.locator('.patch .d')).toHaveCount(1);
  await page.goto('./#progress');
  await page.click('#spmonth');
  await page.click('#pd-2027-03-01');
  await expect(page.locator('#dayh')).toContainText('1 March');
});

test('the four rooms open from the lake', async ({ page }) => {
  await openLake(page);
  for (const [id, name] of [
    ['dawdle', 'Dawdle'],
    ['move', 'Move'],
    ['watch', 'Watch'],
    ['post', 'Post office'],
  ]) {
    await page.locator('#dock').getByRole('link', { name }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator('#room')).toBeVisible();
    await page.goto('./#home');
  }
});

test('the planet shows the year, and tapping something on it says which day it was', async ({
  page,
}) => {
  await openLake(page);
  test.skip(
    await page.evaluate(() => !document.createElement('canvas').getContext('webgl2')),
    'this browser has no 3D here',
  );
  const days = Object.fromEntries(
    Array.from({ length: 28 }, (_, i) => [
      `2027-02-${String(i + 1).padStart(2, '0')}`,
      { h: { read: 1 }, mood: 1 + (i % 5) },
    ]),
  );
  await bringIn(
    page,
    JSON.stringify({
      ...emptyBackup,
      days: { ...days, '2027-03-03': { h: { read: 1 } }, '2026-12-31': { h: { read: 1 } } },
    }),
  );
  await page.goto('./#progress');
  await expect(page.locator('#pyname')).toHaveText('2027');
  await expect(page.locator('#pcap')).toContainText('The cat is standing on today');
  const box = await page.locator('#planet').boundingBox();
  await expect(async () => {
    // today is turned to face us, a little above the middle, and yesterday stands next to it
    await page.mouse.click(box.x + box.width / 2 - 12, box.y + box.height * 0.36);
    await expect(page.locator('#pcap b')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.locator('#pcap').getByRole('button', { name: 'Go to this day' }).click();
  await expect(page.locator('#dayh')).toBeVisible();
  await page.goto('./#progress');
  await page.click('[id="py-"]');
  await expect(page.locator('#pyname')).toHaveText('2026');
  await expect(page.locator('[id="py-"]')).toBeDisabled();
});
