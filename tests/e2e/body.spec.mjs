// Hearts, where the day was spent, and the body log, with their marks on the calendar.
import { test, expect, openLake, saved, bringIn, emptyBackup } from './helpers.mjs';

test('a day can have a heart and a place, and both show on the calendar', async ({ page }) => {
  await openLake(page);
  await page.click('#tm-heart');
  await page.click('#tm-wfh');
  await expect(page.locator('#tm-heart')).toHaveAttribute('aria-pressed', 'true');
  await page.click('#tm-leave');
  await expect(page.locator('#tm-wfh')).toHaveAttribute('aria-pressed', 'false');
  expect((await saved(page))['days/2027-03-04']).toMatchObject({ heart: 1, where: 'leave' });
  await page.goto('./#journal');
  await expect(page.locator('[id="j2027-03-04"]')).toHaveAccessibleName(/a heart, on leave/);
  await expect(page.locator('.legend')).toContainText('1 heart');
});

test('aches, sick days and visits can be logged, changed and cleared', async ({ page }) => {
  await openLake(page);
  await page.goto('./#body');
  await page.click('#ac-head');
  await page.click('#ac-head');
  await expect(page.locator('#ac-head')).toHaveAccessibleName('Head, some');
  await page.click('#sick');
  await page.click('#doc');
  await page.fill('#f-doc', 'Dr <i>Rao</i>');
  await page.fill('#f-note', 'Rest');
  await page.click('#ff .go');
  await expect(page.locator('.visits')).toContainText('Dr <i>Rao</i>');
  expect((await saved(page))['body/2027-03-04']).toEqual({
    pain: { head: 2 },
    sick: 1,
    doc: 'Dr <i>Rao</i>',
    note: 'Rest',
  });
  await page.goto('./#journal');
  const cell = page.locator('[id="j2027-03-04"]');
  await expect(cell).toHaveAccessibleName(/sick day, 1 ache, doctor/);
  await page.getByRole('button', { name: 'Hide body notes here' }).click();
  await expect(cell).not.toHaveAccessibleName(/sick/);
  await page.goto('./#body');
  await page.click('#ac-head');
  await page.click('#ac-head');
  await page.click('#sick');
  await page.click('#doc');
  await page.click('#fdel');
  await expect.poll(async () => (await saved(page))['body/2027-03-04']).toBeUndefined();
});

test('there are stickers for a date', async ({ page }) => {
  await openLake(page);
  await page.goto('./#page');
  await page.click('#dec1');
  await page.click('#kbits');
  await page.click('#sk-date');
  await page.locator('#sh1').click({ position: { x: 8, y: 8 } }); // bare paper lets go of it
  await page.click('#kwords');
  await page.click('#sk-datenight');
  await expect(page.locator('#sh1 .stk')).toHaveCount(2);
});

test('two starts are enough to show a cycle, and it says when it is only guessing', async ({
  page,
}) => {
  await openLake(page);
  await bringIn(page, JSON.stringify({ ...emptyBackup, body: { '2027-02-03': { period: 1 } } }));
  await page.goto('./#body');
  await expect(page.locator('.bstat')).toContainText('Mark one more start');
  await expect(page.locator('.since')).toContainText('29 days since your last period started');
  await page.click('#period');
  await expect(page.locator('#period')).toHaveAttribute('aria-pressed', 'true');
  expect((await saved(page))['body/2027-03-04']).toEqual({ period: 1 });
  await expect(page.locator('.cyc')).toContainText('29 days');
  await expect(page.locator('.cyc')).toContainText('around 2 Apr');
  await expect(page.locator('.bstat')).toContainText("aren't medical advice");
  await expect(page.locator('.since')).toContainText('Your period started today');
  await page.getByRole('button', { name: 'Add an earlier start date' }).click();
  await page.fill('#f-on', '2027-01-04');
  await page.click('#ff .go');
  await expect(page.locator('.past li')).toHaveCount(3);
  await expect(page.locator('.past li').nth(1)).toContainText('29');
  await expect(page.locator('.cyc')).toContainText('29 and 30');
  await page.goto('./#journal');
  await expect(page.locator('[id="j2027-03-04"]')).toHaveAccessibleName(/period started/);
  await page.goto('./#body');
  await page.click('#period');
  await expect.poll(async () => (await saved(page))['body/2027-03-04']).toBeUndefined();
});
