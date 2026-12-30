import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const lake = (flow, now = '2027-03-04T20:00:00') => {
  const app = load({ now, names: ['cycles'] });
  app.S.body = Object.fromEntries(Object.entries(flow).map(([k, v]) => [k, { flow: v }]));
  return app.cycles();
};

test('with nothing or one period there is no cycle to report', () => {
  assert.equal(lake({}).long, 0);
  assert.equal(lake({ '2027-02-01': 3, '2027-02-02': 2 }).long, 0);
});

test('a cycle runs from the first day of one period to the first day of the next', () => {
  const c = lake({
    '2027-01-01': 3,
    '2027-01-02': 3,
    '2027-01-04': 2,
    '2027-01-30': 3,
    '2027-01-31': 2,
  });
  assert.equal(c.list.length, 2);
  assert.equal(c.list[0].days, 4); // the unmarked third day doesn't split it
  assert.equal(c.long, 29);
  assert.equal(c.next, '2027-02-28');
  assert.equal(c.at, 34);
});

test('spotting alone is not a period, and a missed log is not a long cycle', () => {
  const c = lake({
    '2026-10-01': 3,
    '2026-10-29': 3,
    '2026-11-12': 1, // spotting
    '2027-01-20': 3, // the ones in between were never marked
    '2027-02-17': 3,
  });
  assert.equal(c.list.length, 4);
  assert.deepEqual([...c.known.map((p) => p.gap)], [28, 28]);
  assert.equal(c.long, 28);
});
