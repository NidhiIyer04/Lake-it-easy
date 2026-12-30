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
  await page.fill('#f-text', 'Octopuses have three hearts');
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

test('a spark can be edited right where it was written, and moved to another day', async ({
  page,
}) => {
  await openLake(page);
  await page.fill('#sparkt', 'Crows remeber faces');
  await page.click('#sparkgo');
  const list = page.locator('#jarlist');
  await list.getByRole('button', { name: 'Edit' }).click();
  await page.fill('#f-text', 'Crows remember faces');
  await page.selectOption('#f-kind', 'hole');
  await page.click('#ff .go');
  await expect(list).toContainText('Rabbit hole');
  await expect(list).toContainText('Crows remember faces');
  await list.getByRole('button', { name: 'Edit' }).click();
  await page.fill('#f-date', '2027-03-02');
  await page.click('#ff .go');
  await expect(list).not.toContainText('Crows');
  const mine = Object.values(await saved(page)).find((d) => d.kind === 'hole');
  expect(mine).toMatchObject({ text: 'Crows remember faces', date: '2027-03-02' });
});

test('the lake’s own sparks can be edited once they are kept', async ({ page }) => {
  await openLake(page);
  await page.click('#ks');
  await page.locator('#jarlist').getByRole('button', { name: 'Edit' }).click();
  await page.fill('#f-src', 'my own note');
  await page.click('#ff .go');
  await expect(page.locator('#jarlist')).toContainText('my own note');
});
