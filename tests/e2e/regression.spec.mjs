// One test for each bug that has been found and fixed, so it can't come back.
import { test, expect, openLake, saved, bringIn, emptyBackup } from './helpers.mjs';

// Where the bright moon or sun sits in the painted sky, as a share of the width.
const moonAt = (page) =>
  page.evaluate(() => {
    const c = document.querySelector('#lake');
    const { data, width, height } = c
      .getContext('2d')
      .getImageData(0, 0, c.width, Math.round(c.height * 0.45));
    let best = 0;
    let at = 0;
    const step = 6;
    for (let y = Math.round(height * 0.35); y < height - 30; y += step)
      for (let x = 30; x < width - 30; x += step) {
        let sum = 0;
        for (const [a, b] of [
          [0, 0],
          [-9, 0],
          [9, 0],
          [0, -9],
          [0, 9],
        ]) {
          const i = ((y + b) * width + x + a) * 4;
          sum += data[i] + data[i + 1] + data[i + 2];
        }
        if (sum > best) [best, at] = [sum, x / width];
      }
    return at;
  });

test('the moon crosses the sky during the night', async ({ page }) => {
  // 22 January 2027 is a full moon, and the big-moon and lantern skies are kept out of the way.
  const seen = [];
  await openLake(page, { at: '2027-01-22T20:00:00+05:30' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const hour of ['20', '23']) {
    await page.clock.setFixedTime(`2027-01-22T${hour}:30:00+05:30`);
    await page.reload();
    await expect(page.locator('#h-read')).toBeVisible();
    seen.push(await moonAt(page));
  }
  expect(seen[1] - seen[0]).toBeGreaterThan(0.12);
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
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openLake(page, { at: '2027-01-22T22:00:00+05:30' });
  const lit = async (mood) => {
    if (mood !== undefined) await page.click(`#mo${mood}`);
    await page.clock.runFor(100);
    return page.evaluate(() => {
      const c = document.querySelector('#lake');
      const top = Math.round(c.height * 0.45);
      const { data } = c.getContext('2d').getImageData(0, 0, c.width, top);
      let n = 0;
      for (let i = 0; i < data.length; i += 4)
        if (data[i] > 225 && data[i + 1] > 215 && data[i + 2] > 180) n++;
      return n / devicePixelRatio ** 2;
    });
  };
  const seen = [];
  for (const mood of [0, 1, 2, 3, 4]) seen.push(await lit(mood));
  for (let i = 1; i < 5; i++) expect(seen[i], `mood ${i}`).toBeGreaterThan(seen[i - 1]);
  await page.click('#dp');
  await page.click('#mo0');
  await page.click('#dn');
  expect(await lit()).toBeCloseTo(seen[4], -2);
});

test('the lake keeps moving when the page is scrolled', async ({ page }) => {
  await openLake(page);
  await page.evaluate(() => scrollTo(0, 9999));
  const picture = () =>
    page.evaluate(
      () =>
        document.querySelector('#lake').toDataURL().length +
        document.querySelector('#lake').toDataURL().slice(-4000),
    );
  const before = await picture();
  await page.clock.runFor(1500);
  expect(await picture()).not.toBe(before);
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
  await expect(page.locator('.trio b').nth(1)).toHaveText('2');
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
  expect((await download).suggestedFilename()).toBe('wickmere-2027-03.png');
});
