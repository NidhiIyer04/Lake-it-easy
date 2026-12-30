// The spark jar: something learnt, a rabbit hole, an idea, a talk, a quote, anything.
import { test, expect, openLake, saved } from './helpers.mjs';

test('a spark can be added, found, changed and taken out', async ({ page }) => {
  await openLake(page);
  await page.locator('#jar').getByRole('button', { name: 'Rabbit hole' }).click();
  await page.fill('#sparkt', 'Why octopuses have <b>three</b> hearts');
  await page.fill('#sparks_', 'https://example.com/octopus');
  await page.click('#sparkgo');
  await expect(page.locator('#jarlist')).toContainText('<b>three</b> hearts');
  await expect(page.locator('#sparkt')).toHaveValue('');
  const mine = Object.values(await saved(page)).find((d) => d.kind === 'hole');
  expect(mine).toMatchObject({ date: '2027-03-04', src: 'https://example.com/octopus' });

  await page.reload();
  await page.goto('./#sparks');
  const shelf = page.locator('#page');
  await expect(shelf).toContainText('three');
  await shelf.getByRole('button', { name: /^Edit/ }).click();
  await page.fill('#f-t', 'Octopuses have three hearts');
  await page.click('#ff .go');
  await expect(shelf).toContainText('Octopuses have three hearts');
  await shelf.getByRole('button', { name: /^Remove/ }).click();
  await expect(shelf).not.toContainText('three hearts');
});

test('a spark can be added to a day that was missed, and an empty one is not kept', async ({
  page,
}) => {
  await openLake(page);
  await page.click('#dp');
  await page.click('#sparkgo');
  expect(Object.keys(await saved(page)).filter((k) => k.startsWith('sparks/'))).toEqual([]);
  await page.fill('#sparkt', 'Yesterday, late');
  await page.click('#sparkgo');
  await expect(page.locator('#jarlist')).toContainText('Yesterday, late');
  const mine = Object.values(await saved(page)).find((d) => d.kind === 'learnt');
  expect(mine.date).toBe('2027-03-03');
});
