import { readFile } from 'node:fs/promises';
import { test, expect, openLake, saved, bringIn, emptyBackup } from './helpers.mjs';

test('a tap writes one record, not the whole lake', async ({ page }) => {
  await openLake(page);
  await page.evaluate(() => {
    window.writes = [];
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (v, k) {
      window.writes.push(k);
      return put.call(this, v, k);
    };
  });
  await page.click('#h-read');
  await expect.poll(() => page.evaluate(() => window.writes)).toEqual(['days/2027-03-04']);
});

test('days survive the browser cache being cleared', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'uses the Chrome developer protocol');
  await openLake(page);
  await page.click('#h-read');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.clearBrowserCache');
  await page.evaluate(async () => {
    for (const k of await caches.keys()) await caches.delete(k);
  });
  await page.reload();
  await expect(page.locator('#hi')).toContainText('Asha');
  await expect(page.locator('#h-read')).toHaveAttribute('aria-pressed', 'true');
});

test('a backup file restores everything after all site data is wiped', async ({ page }) => {
  await openLake(page);
  await page.click('#h-read');
  await page.fill('#note', 'A line with "quotes", <b>tags</b> and 🌙');
  await page.locator('#note').blur();
  await page.goto('./#settings');
  const download = page.waitForEvent('download');
  await page.click('#savefile-');
  const file = await (await download).path();
  await expect(page.locator('#toast')).toHaveText('Backup saved');
  const before = await saved(page);

  await page.goto('about/');
  await page.evaluate(
    () => new Promise((r) => (indexedDB.deleteDatabase('lantern-lake').onsuccess = r)),
  );
  await page.goto('./');
  await expect(page.locator('#hello')).toBeVisible();

  await page.click('#hr_');
  await page.setInputFiles('#f-file', {
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: await readFile(file),
  });
  await expect(page.locator('#f-t')).toHaveValue(/Asha/);
  await page.click('#ff .go');
  await expect(page.locator('#hi')).toContainText('Asha');
  const after = await saved(page);
  delete before['settings/main'].backup;
  delete after['settings/main'].backup;
  expect(after).toEqual(before);
});

test('lakes saved by the first version are carried over', async ({ page }) => {
  await page.route('**/village.*.js', (route) => route.abort()); // this is about data, not drawing
  await page.goto('about/');
  await page.evaluate(
    (b) => localStorage.setItem('lantern-lake:v1', JSON.stringify(b)),
    emptyBackup,
  );
  await page.goto('./');
  await expect(page.locator('#hi')).toContainText('Asha');
  expect((await saved(page))['habits/read'].name).toBe('Read');
});

test('it still saves when the browser blocks IndexedDB', async ({ page }) => {
  await page.addInitScript(
    () =>
      (IDBFactory.prototype.open = () => {
        throw new Error('blocked');
      }),
  );
  await openLake(page);
  await page.click('#h-read');
  await page.clock.runFor(500);
  await page.reload();
  await expect(page.locator('#h-read')).toHaveAttribute('aria-pressed', 'true');
});

test('something that is not a backup changes nothing', async ({ page }) => {
  await openLake(page);
  const before = await saved(page);
  await bringIn(page, 'hello');
  await expect(page.locator('#toast')).toContainText('doesn’t look like');
  expect(await saved(page)).toEqual(before);
});

test('a backup with code hidden in it cannot run that code', async ({ page }) => {
  await openLake(page);
  const bad = '"><img src=x onerror="window.hacked=1">';
  await bringIn(
    page,
    JSON.stringify({
      settings: {
        main: {
          name: bad,
          start: '2027-01-01',
          limit: bad,
          cur: bad,
          season: bad,
          links: [{ url: 'javascript:window.hacked=1', name: bad }],
        },
      },
      habits: { [bad]: { name: 'x' }, ok: { name: bad, kind: 'count', target: bad, unit: bad } },
      books: { b: { title: bad, author: bad, page: bad, pages: bad, status: 'now' } },
      goals: { g: { title: bad, why: bad, steps: [{ t: bad }, null, 4] } },
      days: { '2027-03-04': { h: { ok: bad }, mood: bad, note: bad } },
      spends: { s: { amt: 5, date: '2027-03-01', what: bad, cat: bad }, t: { amt: bad } },
      tasks: { t: { text: bad, date: '2027-03-04', min: bad } },
      journal: { 'd-2027-03-04': { st: [{ i: bad, x: bad, y: 0.5, s: bad, r: bad }] } },
    }),
  );
  for (const view of [
    'home',
    'plan',
    'journal',
    'page',
    'progress',
    'vision',
    'books',
    'money',
    'links',
    'habits',
    'letters',
    'settings',
    'goal-g',
    'habit-ok',
    'tangle',
  ]) {
    await page.goto(`./#${view}`);
    await page.clock.runFor(300);
  }
  expect(await page.evaluate(() => window.hacked)).toBeUndefined();
  expect(await page.locator('img[src="x"]').count()).toBe(0);
});

test('five years of days open and save quickly', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'timings are only compared on one engine');
  const habits = {};
  const days = {};
  for (let i = 0; i < 8; i++)
    habits[`h${i}`] = { name: `Habit ${i}`, kind: 'tick', order: i, target: 1 };
  for (let i = 0; i < 1825; i++) {
    const d = new Date(Date.UTC(2027, 2, 4) - i * 864e5).toISOString().slice(0, 10);
    days[d] = {
      h: Object.fromEntries(Object.keys(habits).map((k) => [k, 1])),
      mood: 4,
      note: 'A line about the day, long enough to be real. '.repeat(4),
    };
  }
  await page.route('**/village.*.js', (route) => route.abort()); // this is about data, not drawing
  await page.goto('about/');
  await page.evaluate(
    (b) =>
      new Promise((resolve) => {
        const r = indexedDB.open('lantern-lake', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('records');
        r.onsuccess = () => {
          const t = r.result.transaction('records', 'readwrite');
          for (const [c, all] of Object.entries(b))
            for (const [k, v] of Object.entries(all)) t.objectStore('records').put(v, `${c}/${k}`);
          t.oncomplete = () => {
            r.result.close();
            resolve();
          };
        };
      }),
    { habits, days, settings: { main: { name: 'Asha', start: '2022-03-04' } } },
  );

  const start = Date.now();
  await page.goto('./');
  await expect(page.locator('#hi')).toContainText('Asha');
  await expect(page.locator('#h-h0')).toBeVisible();
  const open = Date.now() - start;
  const tap = await page.evaluate(async () => {
    const times = [];
    for (let i = 0; i < 9; i++) {
      document.querySelector('#h-h1').click();
      // The page redraws in the next frame. This runs right after it, in the same frame.
      await new Promise((r) =>
        requestAnimationFrame((start) => {
          times.push(performance.now() - start);
          r();
        }),
      );
    }
    return times.sort((a, b) => a - b)[4];
  });
  console.log(`five years: opened in ${open} ms, redrawing after a tap took ${tap.toFixed(1)} ms`);
  expect(open).toBeLessThan(5000);
  expect(tap).toBeLessThan(100);
});

test('a lake from another device is added to this one, and can be undone', async ({ page }) => {
  await openLake(page);
  await page.click('#h-read');
  const before = await saved(page);
  const other = { ...emptyBackup, days: { '2027-03-01': { h: { read: 1 }, note: 'Elsewhere' } } };
  await bringIn(page, JSON.stringify(other), 'add');
  await expect(page.locator('#toast')).toContainText('one now');
  await expect.poll(async () => (await saved(page))['days/2027-03-01']?.note).toBe('Elsewhere');
  expect((await saved(page))['days/2027-03-04'].h.read).toBe(1);
  await page.click('#toast button');
  await expect.poll(async () => (await saved(page))['days/2027-03-01']).toBe(undefined);
  expect(await saved(page)).toEqual(before);
});
