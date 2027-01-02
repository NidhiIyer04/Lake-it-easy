import { test as base, expect } from '@playwright/test';

export { expect };

// Every test fails if the page throws, even when nothing else notices.
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await use(page);
    expect(errors).toEqual([]);
  },
});

export async function openLake(page, { at = '2027-03-04T20:00:00+05:30', name = 'Asha' } = {}) {
  await page.clock.install({ time: at });
  await page.goto('./');
  await page.fill('#hn', name);
  await page.click('#bg_');
  await expect(page.locator('#hi')).toContainText(name || 'Good');
}

// What is really on disk, read the way a fresh visit would.
export const saved = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const r = indexedDB.open('lantern-lake', 1);
        r.onerror = () => reject(r.error);
        r.onsuccess = () => {
          const o = r.result.transaction('records').objectStore('records');
          const keys = o.getAllKeys();
          const all = o.getAll();
          all.onsuccess = () => {
            r.result.close();
            resolve(Object.fromEntries(keys.result.map((k, i) => [k, all.result[i]])));
          };
        };
      }),
  );

export async function bringIn(page, text, how = 'swap') {
  await page.goto('./#settings');
  await page.click('#restore-');
  await page.fill('#f-t', text);
  await page.selectOption('#f-how', how);
  await page.click('#ff .go');
}

export const emptyBackup = {
  settings: { main: { name: 'Asha', start: '2027-01-01' } },
  habits: { read: { name: 'Read', kind: 'tick', order: 0, target: 1 } },
};
