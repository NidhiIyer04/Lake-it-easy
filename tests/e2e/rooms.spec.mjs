import { test, expect, openLake, saved } from './helpers.mjs';

test('each door in the drawer opens its room and leads back', async ({ page }) => {
  await openLake(page);
  for (const [door, words] of [
    ['move', 'Move a little'],
    ['watch', 'The Little Picture House'],
    ['post', 'The post office'],
    ['dawdle', 'Dawdle'],
  ]) {
    await page.goto('./#drawer');
    await page.click(`#door-${door}`);
    await expect(
      page.locator('#room').getByRole('heading', { name: words, level: 1 }),
    ).toBeVisible();
    await page.click('#rback');
    await expect(page.getByRole('heading', { name: 'The drawer' })).toBeVisible();
  }
});

test('finishing a session lights the windmill', async ({ page }) => {
  await openLake(page);
  await page.goto('./#move');
  await page.click('#mf-tired');
  await page.click('#mp-out');
  await page.click('#mvs');
  for (let i = 0; i < 4; i++) await page.click('#mvn');
  await expect(page.getByText('That counts.')).toBeVisible();
  expect((await saved(page))['days/2027-03-04'].h.move).toBe(1);
  await page.click('#mvx');
  await page.goto('./#home');
  await expect(page.locator('#h-move')).toHaveAttribute('aria-pressed', 'true');
});

test('something watched is stamped and stays stamped', async ({ page }) => {
  await openLake(page);
  await page.goto('./#watch');
  const first = await page.locator('.wtabout h2').innerText();
  await page.click('#wtd');
  await expect(page.locator('.wtshelf .stamp')).toHaveCount(1);
  await expect(page.locator('.wtabout h2')).not.toHaveText(first);
  await page.reload();
  await expect(page.locator('.wtshelf .stamp')).toHaveCount(1);
});

test('a letter can be written, sent and found again', async ({ page }) => {
  await openLake(page);
  await page.goto('./#post');
  await page.click('#po-new');
  await page.fill('#f-company', 'Northwind <b>');
  await page.fill('#f-role', 'Engineer');
  await page.fill('#f-link', 'https://example.com/job');
  await page.click('#ff .go');
  await expect(page.locator('.letter h2')).toHaveText('Northwind <b>');
  await expect(page.locator('#po-go')).toHaveAttribute('href', 'https://example.com/job');
  await page.click('#po-sent');
  await expect(page.getByText('Nothing to send today')).toBeVisible();
  await page.click('#pt-sent');
  await expect(page.locator('.env')).toHaveCount(1);
  await page.locator('#po-q').pressSequentially('north');
  await expect(page.locator('#po-q')).toHaveValue('north');
  await expect(page.locator('.env')).toHaveCount(1);
});

test('a guest in Dawdle can be put to bed, and is still asleep after a reload', async ({
  page,
}) => {
  await openLake(page);
  await page.goto('./#dawdle');
  await page.locator('[data-r="game:fib"]').click();
  await page.locator('#play [data-k="1"]').click();
  await page.locator('#play [data-a="bye"]').click();
  await expect(page.locator('#say2')).toHaveText('15 awake');
  await page.reload();
  await expect(page.locator('#say2')).toHaveText('15 awake');
});

test('Dawdle is only downloaded when its door is opened', async ({ page }) => {
  const got = [];
  page.on('request', (r) => /dawdle/.test(r.url()) && got.push(r.url()));
  await openLake(page);
  await page.goto('./#drawer');
  expect(got).toEqual([]);
  await page.click('#door-dawdle');
  await expect(page.locator('#say2')).toBeVisible();
  expect(got).toHaveLength(1);
});

test('the film about how it works can be found from inside the lake', async ({ page }) => {
  await openLake(page);
  await page.goto('./#drawer');
  await page.getByRole('link', { name: 'Watch how it works' }).click();
  await expect(page.getByRole('heading', { name: 'How it works' })).toBeVisible();
  await expect(page.locator('video')).toBeVisible();
});
