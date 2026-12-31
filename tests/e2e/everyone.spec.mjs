// The app started as one person's lake. These check that it fits whoever opens it, and keeps to itself.
import { test, expect, openLake, saved } from './helpers.mjs';

test('nothing is ever sent anywhere: every request is for a file of this site', async ({
  page,
  baseURL,
}) => {
  test.slow();
  const seen = [];
  page.on('request', (r) => seen.push([r.method(), r.url(), r.postData()]));
  await openLake(page, { name: 'Secretname' });
  await page.fill('#note', 'Secretnote');
  await page.click('#tm-heart');
  await page.fill('#sparkt', 'Secretspark');
  await page.click('#sparkgo');
  for (const v of 'plan journal page progress vision drawer body books sparks money dates days settings move watch post dawdle tangle'.split(
    ' ',
  )) {
    await page.goto(`./#${v}`);
    await page.clock.runFor(400);
  }
  const home = new URL(baseURL).origin;
  for (const [method, url, body] of seen) {
    if (/^(data|blob):/.test(url)) continue;
    expect(new URL(url).origin, url).toBe(home);
    expect(method).toBe('GET');
    expect(body).toBeNull();
    expect(url).not.toMatch(/secret/i);
  }
  expect(await page.evaluate(() => document.cookie)).toBe('');
});

test('emptying the lake leaves nothing behind in the browser', async ({ page }) => {
  await openLake(page);
  await page.goto('./#tangle');
  await page.fill('#mess', 'half a thought');
  await page.goto('./#settings');
  await page.getByRole('button', { name: 'Empty this lake' }).click();
  await page.click('#ey');
  await expect.poll(async () => Object.keys(await saved(page))).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});

test('the film quiz changes what is on, and leaves out what someone would rather not see', async ({
  page,
}) => {
  await openLake(page);
  await page.goto('./#watch');
  await page.click('#wqs');
  await page.click('#wq-like-w');
  await page.click('#wq-like-o');
  await page.click('#wqn');
  await page.click('#wq-skip-r');
  await page.click('#wq-skip-d');
  await page.click('#wqn');
  await page.click('#wqn');
  await page.click('#wt-calm');
  const titles = await page.locator('.wtshelf .sr, .wtabout h2').allTextContents();
  expect(titles.join()).toMatch(/Planet Earth II/);
  expect(titles.join()).not.toMatch(/Palm Springs|My Octopus Teacher/);
  await page.reload();
  await expect(page.locator('#wqs')).toHaveText('Change what I like');
  await page.click('#wtown');
  await page.fill('#f-t', 'Home <i>videos</i>');
  await page.click('#ff .go');
  await expect(page.locator('.wtabout h2')).toHaveText('Home <i>videos</i>');
  await page.click('#wtx');
  await expect(page.locator('.wtabout h2')).not.toHaveText(/videos/);
});

test('every mood has something on, however picky the answers', async ({ page }) => {
  await openLake(page);
  await page.goto('./#watch');
  await page.click('#wqs');
  await page.click('#wqn');
  for (const k of ['s', 'v', 'd', 'r']) await page.click(`#wq-skip-${k}`);
  await page.click('#wqn');
  await page.click('#wqn');
  for (const m of ['bright', 'fired', 'heavy', 'calm', 'doom']) {
    await page.click(`#wt-${m}`);
    expect(await page.locator('.wtshelf button').count(), m).toBeGreaterThan(4);
  }
});

test('the post office can be about something other than jobs', async ({ page }) => {
  await openLake(page);
  await page.goto('./#post');
  await page.click('#pk-study');
  await page.click('#po-new');
  await page.getByLabel('School or university').fill('Northwind College');
  await page.getByLabel('Course', { exact: true }).fill('Pottery');
  await page.click('#ff .go');
  await expect(page.locator('.letter h2')).toHaveText('Northwind College');
  await expect(page.locator('#pt-offer')).toContainText('Places offered');
  await page.click('#po-mine');
  await page.fill('#f-shelf3', 'Said <b>yes');
  await page.click('#ff .go');
  await expect(page.locator('#pt-offer')).toContainText('Said <b>yes');
  await page.reload();
  await expect(page.locator('#pt-offer')).toContainText('Said <b>yes');
});

test('job searches are made from someone’s own answers', async ({ page }) => {
  await openLake(page);
  await page.goto('./#post');
  await page.click('#po-new');
  await page.fill('#f-company', 'Northwind');
  await page.fill('#f-role', 'Gardener');
  await page.click('#ff .go');
  await page.click('#po-find');
  await page.fill('#f-what', 'Gardener & florist');
  await page.fill('#f-where', 'Leeds');
  await page.selectOption('#f-lv', '2');
  await page.selectOption('#f-how', '3');
  await page.click('#ff .go');
  const url = new URL(await page.getByRole('link', { name: 'LinkedIn' }).getAttribute('href'));
  expect(Object.fromEntries(url.searchParams)).toEqual({
    keywords: 'Gardener & florist',
    location: 'Leeds',
    f_E: '2',
    f_WT: '3',
  });
});

test('moves someone asked to go easy on are swapped out', async ({ page }) => {
  await openLake(page);
  await page.goto('./#move');
  await page.click('#mf-okay');
  await page.click('#mp-floor');
  await page.click('#me-knees');
  await page.click('#me-wrists');
  await page.click('#mvs');
  const names = [];
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.mvbar .on')).toHaveCount(i + 1);
    names.push(await page.locator('.mvtext h1').innerText());
    await page.click('#mvn');
  }
  await expect(page.getByText('That counts.')).toBeVisible();
  expect(names.join()).not.toMatch(/Squat|lunge|push-up/i);
  expect(new Set(names).size).toBe(5);
});

test('periods only appear for people who want them, and the figure can look like anyone', async ({
  page,
}) => {
  await openLake(page);
  await page.goto('./#body');
  await expect(page.locator('#period')).toHaveCount(0);
  await page.getByRole('button', { name: 'No, leave it out' }).click();
  await expect(page.getByText('Do you want to track periods?')).toHaveCount(0);
  await expect(page.locator('.bstat')).not.toContainText(/your cycle|pregnan/i);
  const before = await page.locator('.person').innerHTML();
  await page.click('#hair-bun');
  await page.click('#skin-4');
  await expect(page.locator('#skin-4')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.locator('.person').innerHTML()).not.toBe(before);
  await page.getByRole('button', { name: 'Track periods too' }).click();
  await expect(page.locator('#period')).toBeVisible();
});
