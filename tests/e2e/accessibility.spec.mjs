import AxeBuilder from '@axe-core/playwright';
import { test, expect, openLake } from './helpers.mjs';

const scan = async (page) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  return violations.map(
    (v) =>
      `${v.id}: ${v.nodes
        .map((n) => n.target.join(' '))
        .slice(0, 4)
        .join(', ')}`,
  );
};

test('the welcome and the written pages pass', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['./', 'about/', 'how/', 'privacy/', 'terms/']) {
    await page.goto(path);
    await expect(page.locator('h1:visible').first()).toBeVisible();
    expect(await scan(page), path).toEqual([]);
  }
});

test('every view passes', async ({ page }) => {
  test.slow();
  const found = [];
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openLake(page);
  for (const view of [
    'home',
    'plan',
    'tangle',
    'journal',
    'body',
    'page',
    'progress',
    'vision',
    'drawer',
    'books',
    'days',
    'letters',
    'settings',
    'habits',
    'money',
    'move',
    'watch',
    'post',
    'dawdle',
  ]) {
    await page.goto(`./#${view}`);
    await page.clock.runFor(1000);
    for (const p of await scan(page)) found.push(`${view}: ${p}`);
  }
  expect(found).toEqual([]);
});

test('the lake and the garden pass at every hour', async ({ page }) => {
  test.slow();
  const found = [];
  await openLake(page);
  for (const hour of ['07', '12', '17']) {
    await page.clock.setFixedTime(`2027-03-04T${hour}:30:00+05:30`);
    for (const view of ['home', 'progress', 'body', 'journal', 'post', 'watch', 'move']) {
      await page.goto(`./#${view}`);
      await page.reload();
      await page.clock.runFor(1000);
      for (const p of await scan(page)) found.push(`${hour} ${view}: ${p}`);
    }
  }
  expect(found).toEqual([]);
});

test('a day can be filled in with only a keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones have no Tab key');
  await openLake(page);
  await page.locator('#h-read').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#h-read')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#h-read')).toBeFocused();
  await page.goto('./#plan');
  await page.locator('#ht').focus();
  const before = await page.locator('#ht').getAttribute('aria-valuenow');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#ht')).not.toHaveAttribute('aria-valuenow', before);
});
