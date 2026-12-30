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
