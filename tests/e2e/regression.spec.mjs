// One test for each bug that has been found and fixed, so it can't come back.
import { test, expect, openLake, saved, bringIn, emptyBackup } from './helpers.mjs';

const onLake = (page, name) => page.locator('#lake').getAttribute(`data-${name}`).then(Number);

test('the moon crosses the sky during the night', async ({ page }) => {
  const seen = [];
  await openLake(page, { at: '2027-01-22T20:00:00+05:30' });
  for (const hour of ['20', '23']) {
    await page.clock.setFixedTime(`2027-01-22T${hour}:30:00+05:30`);
    await page.reload();
    await expect(page.locator('#h-read')).toBeVisible();
    seen.push(await onLake(page, 'at'));
  }
  expect(seen[1]).toBeGreaterThan(seen[0]);
});

test('the mood moons update when tapped', async ({ page }) => {
  await openLake(page);
  await page.click('#mo3');
  await expect(page.locator('#mo3')).toHaveAttribute('aria-pressed', 'true');
  await page.click('#mo1');
  await expect(page.locator('#mo1')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#mo3')).toHaveAttribute('aria-pressed', 'false');
  expect((await saved(page))['days/2027-03-04'].mood).toBe(2);
});

test('the moon over the lake grows with the mood, and is remembered for each day', async ({
  page,
}) => {
  await openLake(page, { at: '2027-01-22T22:00:00+05:30' });
  const seen = [];
  for (const mood of [0, 1, 2, 3, 4]) {
    await page.click(`#mo${mood}`);
    await expect(page.locator(`#mo${mood}`)).toHaveAttribute('aria-pressed', 'true');
    seen.push(await onLake(page, 'moon'));
  }
  for (let i = 1; i < 5; i++) expect(seen[i], `mood ${i}`).toBeGreaterThan(seen[i - 1]);
  await page.click('#dp');
  await page.click('#mo0');
  await page.click('#dn');
  await expect.poll(() => onLake(page, 'moon')).toBe(seen[4]);
});

test('sliding the moon in the planner changes the stopping time and keeps it', async ({ page }) => {
  await openLake(page);
  await page.goto('./#plan');
  const moon = page.locator('#ht');
  const before = Number(await moon.getAttribute('aria-valuenow'));
  const box = await moon.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 40, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  const after = Number(await moon.getAttribute('aria-valuenow'));
  expect(after).toBeLessThan(before);
  await page.reload();
  await expect(moon).toHaveAttribute('aria-valuenow', String(after));
});

test('a missed day can be filled in, and rest does not break a run', async ({ page }) => {
  const days = {
    '2027-03-01': { h: { read: 1 } },
    '2027-03-02': { h: {}, energy: 'rest' },
    '2027-03-03': { h: { read: 1 } },
  };
  await openLake(page);
  await bringIn(page, JSON.stringify({ ...emptyBackup, days }));
  await page.goto('./#progress');
  await expect(page.locator('.gtop')).toContainText('2 in a row');
  await page.goto('./#home');
  await page.click('#dp');
  await page.click('#dp');
  await page.click('#dp');
  await page.click('#dp');
  await expect(page.locator('#place')).toContainText('28 February');
  await page.click('#h-read');
  expect((await saved(page))['days/2027-02-28'].h.read).toBe(1);
});

test('a book title is never split in the middle of a word', async ({ page }) => {
  await openLake(page);
  await bringIn(
    page,
    JSON.stringify({
      ...emptyBackup,
      books: {
        b: {
          title: 'Anxious People',
          author: 'Fredrik Backman',
          status: 'now',
          page: 40,
          pages: 350,
        },
      },
    }),
  );
  await page.goto('./#books');
  await expect(page.locator('#view').getByText('Anxious', { exact: false }).first()).toBeVisible();
});

test('nothing is wider than the screen', async ({ page }) => {
  await openLake(page);
  for (const view of [
    'home',
    'plan',
    'tangle',
    'journal',
    'page',
    'progress',
    'vision',
    'drawer',
    'books',
    'days',
    'letters',
    'settings',
    'habits',
    'move',
    'watch',
    'post',
    'dawdle',
  ]) {
    await page.goto(`./#${view}`);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(extra, view).toBeLessThanOrEqual(0);
  }
});

test('drawer labels stay inside their drawers', async ({ page }) => {
  await openLake(page);
  await page.goto('./#drawer');
  const spilled = await page.evaluate(() =>
    [...document.querySelectorAll('.slip')]
      .filter(
        (e) =>
          e.scrollWidth > e.clientWidth + 1 ||
          [...e.querySelectorAll('b')].some((b) => b.scrollWidth > b.clientWidth + 1),
      )
      .map((e) => e.textContent),
  );
  expect(spilled).toEqual([]);
});

test('a story picture can be saved', async ({ page }) => {
  await openLake(page, { at: '2027-04-02T20:00:00+05:30' });
  await bringIn(
    page,
    JSON.stringify({ ...emptyBackup, days: { '2027-03-05': { h: { read: 1 } } } }),
  );
  await page.goto('./#letter-2027-03');
  await page.click('[data-a=story]:visible');
  const download = page.waitForEvent('download');
  await page.click('#sv');
  expect((await download).suggestedFilename()).toBe('lake-it-easy-2027-03.png');
});
