import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const lake = (starts, more = {}) => {
  const app = load({ now: '2027-03-04T20:00:00', names: ['cycles'] });
  app.S.body = { ...Object.fromEntries(starts.map((k) => [k, { period: 1 }])), ...more };
  return app.cycles();
};

test('one start is not enough to know a cycle', () => {
  assert.equal(lake([]).long, 0);
  assert.equal(lake(['2027-02-01']).long, 0);
});

test('a cycle runs from one start to the next', () => {
  const c = lake(['2027-01-01', '2027-01-30']);
  assert.equal(c.long, 29);
  assert.equal(c.next, '2027-02-28');
  assert.equal(c.at, 34);
});

test('a start that was never logged does not become a long cycle', () => {
  const c = lake(['2026-10-01', '2026-10-29', '2027-01-20', '2027-02-17']);
  assert.deepEqual([...c.known.map((p) => p.gap)], [28, 28]);
  assert.equal(c.long, 28);
});

test('days logged with a flow by the first version still count once', () => {
  const c = lake(['2027-02-08'], {
    '2027-01-10': { flow: 3 },
    '2027-01-11': { flow: 3 },
    '2027-01-12': { flow: 2 },
  });
  assert.equal(c.list.length, 2);
  assert.equal(c.long, 29);
});
