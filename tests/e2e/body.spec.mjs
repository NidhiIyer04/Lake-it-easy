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

test('two periods are enough to show a cycle, and it says when it is only guessing', async ({
  page,
}) => {
  await openLake(page);
  await expect(page.locator('#tm-body')).toBeVisible();
  const body = {};
  for (const d of ['2027-01-10', '2027-01-11', '2027-01-12', '2027-02-08', '2027-02-09'])
    body[d] = { flow: 3 };
  await bringIn(page, JSON.stringify({ ...emptyBackup, body }));
  await page.goto('./#body');
  await expect(page.locator('.cyc')).toContainText('29 days');
  await expect(page.locator('.cyc')).toContainText('around 9 Mar');
  await expect(page.locator('.bstat')).toContainText("aren't medical advice");
  await page.goto('./#journal');
  await expect(page.locator('[id="j2027-03-09"]')).toHaveAccessibleName(/period may be due/);
});
