import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const { clean } = load({ names: ['clean'] });
const bring = (o) => JSON.parse(JSON.stringify(clean(JSON.stringify(o))));

test('things that are not a backup are turned away', () => {
  for (const t of ['', 'hello', '[]', '4', 'null', '{}', '{"days":4}'])
    assert.equal(clean(t), null, t);
});

test('a good backup comes through unchanged', () => {
  const good = {
    days: {
      '2027-03-04': {
        h: { read: 1, water: 6 },
        mood: 4,
        note: 'Fine',
        energy: '',
        plan: { from: 1200, to: 1365, en: 3, skip: ['care'] },
      },
    },
    habits: { water: { name: 'Water', kind: 'count', target: 8, unit: 'glasses', order: 0 } },
    goals: {
      g: { title: 'Drive', why: '', steps: [{ t: 'Book a lesson', d: true, on: '2027-03-01' }] },
    },
    spends: { s: { amt: 120.5, what: 'Tea', cat: 'Food', date: '2027-03-01', at: 1 } },
    settings: { main: { name: 'Asha', start: '2027-01-01', season: 'monsoon' } },
    journal: { 'd-2027-03-04': { st: [{ i: 'owl', x: 0.5, y: 0.25, s: 1, r: -8 }] } },
  };
  const out = bring(good);
  for (const [n, v] of Object.entries(good)) assert.deepEqual(out[n], v, n);
});

test('numbers, dates and choices are forced to be what they should be', () => {
  const out = bring({
    books: { b: { title: 'A', page: '<img>', pages: '300', finished: 'soon' } },
    days: { '2027-03-04': { h: { read: '<b>' }, mood: 'x' }, 'not-a-day': { mood: 1 } },
    settings: { main: { season: 'x', sky: 'night', wx: { k: '2027-03-04', v: 'frogs' } } },
  });
  assert.deepEqual(out.books.b, { title: 'A', page: 0, pages: 300, finished: '' });
  assert.deepEqual(out.days, { '2027-03-04': { h: { read: 0 }, mood: 0 } });
  assert.deepEqual(out.settings.main, { sky: 'night' });
});

test('records missing what a page needs are left out', () => {
  const out = bring({
    habits: { a: {}, b: { name: 'Read' } },
    spends: { a: { amt: 3 }, b: { amt: -1, date: '2027-01-01' } },
    goals: { g: { title: 'G', steps: [null, 4, { t: '' }, { t: 'ok' }] } },
  });
  assert.deepEqual(Object.keys(out.habits), ['b']);
  assert.deepEqual(out.spends, {});
  assert.deepEqual(out.goals.g.steps, [{ t: 'ok' }]);
});

test('prototype tricks do not get in', () => {
  clean('{"days":{"__proto__":{"polluted":1}},"settings":{"main":{"__proto__":{"polluted":1}}}}');
  assert.equal({}.polluted, undefined);
});
