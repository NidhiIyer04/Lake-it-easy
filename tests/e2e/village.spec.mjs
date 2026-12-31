// The village on the Today page: a 3D scene, with ordinary buttons laid over the buildings.
import { test, expect, openLake, saved, bringIn, emptyBackup } from './helpers.mjs';

// Some test browsers can't draw 3D at all. They get the tiles, which have a test of their own below.
const needs3D = async (page) =>
  test.skip(
    await page.evaluate(() => !document.createElement('canvas').getContext('webgl2')),
    'this browser has no 3D here',
  );
const ready = async (page) => {
  await needs3D(page);
  await expect(page.locator('#stage')).toHaveClass(/built/, { timeout: 60_000 });
};

test('every building has its own label, on the screen and clear of the others', async ({
  page,
}) => {
  await openLake(page);
  await ready(page);
  const { width } = page.viewportSize();
  const boxes = await page
    .locator('#did .pin')
    .evaluateAll((all) =>
      all.map((e) => ((r) => [r.left, r.top, r.right, r.bottom])(e.getBoundingClientRect())),
    );
  expect(boxes.length).toBeGreaterThan(4);
  for (const [i, a] of boxes.entries()) {
    expect(a[0]).toBeGreaterThanOrEqual(0);
    expect(a[2]).toBeLessThanOrEqual(width);
    for (const b of boxes.slice(i + 1)) {
      const over =
        Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 2 &&
        Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 2;
      expect(over, `${a} covers ${b}`).toBe(false);
    }
  }
});

test('tapping a building itself, not only its label, lights it', async ({ page }) => {
  await openLake(page);
  await ready(page);
  const box = await page.locator('#h-read').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.4);
  await expect(page.locator('#h-read')).toHaveAttribute('aria-pressed', 'true');
});

test('the scene moves, and holds still for people who ask for less motion', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'the same scene, too slow at phone sharpness without a graphics card');
  test.slow();
  const frame = () => page.locator('#lake').screenshot();
  await openLake(page);
  await ready(page);
  const quiet = await frame();
  await page.clock.runFor(1500);
  expect((await frame()).equals(quiet)).toBe(true);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect
    .poll(
      async () => {
        await page.clock.runFor(200);
        return (await frame()).equals(quiet);
      },
      { timeout: 90_000 },
    )
    .toBe(false);
});

test('without 3D graphics the habits are still there as tiles', async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
      return /webgl/.test(kind) ? null : real.call(this, kind, ...rest);
    };
  });
  await openLake(page);
  await expect(page.locator('#stage')).toHaveClass(/flat/);
  await page.click('#h-read');
  await expect(page.locator('#h-read')).toHaveAttribute('aria-pressed', 'true');
  await page.click('#mo2');
  expect((await saved(page))['days/2027-03-04']).toMatchObject({ h: { read: 1 }, mood: 3 });
});

test('a day can be filled in while the village is still on its way', async ({ page }) => {
  let arrive;
  const wait = new Promise((r) => (arrive = r));
  await page.route('**/village.*.js', async (route) => {
    await wait;
    await route.continue();
  });
  await page.goto('./', { waitUntil: 'commit' });
  await page.fill('#hn', 'Asha');
  await page.click('#bg_');
  await page.click('#h-read');
  await expect(page.locator('#h-read')).toHaveAttribute('aria-pressed', 'true');
  await needs3D(page);
  arrive();
  await ready(page);
  await expect(page.locator('#h-read')).toHaveAttribute('aria-pressed', 'true');
});

test('habits beyond the eight buildings wait below the hill', async ({ page }) => {
  await openLake(page);
  await needs3D(page);
  const habits = Object.fromEntries(
    Array.from({ length: 10 }, (_, i) => [
      `n${i}`,
      { name: `Habit ${i}`, kind: 'tick', order: i, target: 1 },
    ]),
  );
  await bringIn(page, JSON.stringify({ ...emptyBackup, habits }));
  await page.goto('./#home');
  await expect(page.locator('#did .pin')).toHaveCount(10); // eight buildings, the boat and the cat
  await page.locator('#also').getByRole('button', { name: 'Habit 9' }).click();
  await expect(page.locator('#h-n9')).toHaveAttribute('aria-pressed', 'true');
});

test('the line under the greeting changes when tapped, and knows which day is open', async ({
  page,
}) => {
  await openLake(page);
  const line = page.locator('#place');
  const first = await line.textContent();
  await line.click();
  await expect(line).not.toHaveText(first);
  await page.click('#dp');
  await expect(line).toContainText('3 March');
});

test('the village is drawn at least twice as fine as the page on a sharp screen', async ({
  page,
}) => {
  await openLake(page);
  await ready(page);
  const sharpness = () =>
    page.locator('#lake').evaluate((c) => [c.width / c.clientWidth, Math.min(2, devicePixelRatio)]);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.runFor(200);
  const [drawn, least] = await sharpness();
  expect(drawn).toBeGreaterThanOrEqual(least - 0.05);
});
