import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const plain = (x) => JSON.parse(JSON.stringify(x));

test('adding days crosses months, years and leap days', () => {
  const { add, gap_ } = load({ names: ['add', 'gap_'] });
  assert.equal(add('2026-12-31', 1), '2027-01-01');
  assert.equal(add('2028-02-28', 1), '2028-02-29');
  assert.equal(add('2027-03-01', -1), '2027-02-28');
  assert.equal(gap_('2026-12-30', '2027-01-06'), 7);
});

test('a month has the right days', () => {
  const { mdays, mshift } = load({ names: ['mdays', 'mshift'] });
  assert.equal(mdays('2028-02').length, 29);
  assert.equal(mdays('2027-02').at(-1), '2027-02-28');
  assert.equal(mshift('2027-01', -1), '2026-12');
});

test('a day counts when something was logged, and rest is its own thing', () => {
  const { S, state } = load({ names: ['state'] });
  S.days = {
    a: { h: { read: 1 } },
    b: { h: { read: 0 } },
    c: { energy: 'rest' },
    d: { note: '  ' },
    e: { mood: 2 },
  };
  assert.deepEqual(
    ['a', 'b', 'c', 'd', 'e', 'f'].map((k) => state(k)),
    ['lit', 'blank', 'rest', 'blank', 'lit', 'blank'],
  );
});

test('runs: rest days neither break a run nor count towards it', () => {
  const { S, runNow, runBest } = load({ names: ['runNow', 'runBest'] });
  const lit = { h: { read: 1 } };
  S.days = {
    '2027-02-20': lit,
    '2027-02-21': lit,
    '2027-02-22': lit,
    '2027-02-23': lit,
    '2027-03-01': lit,
    '2027-03-02': { energy: 'rest' },
    '2027-03-03': lit,
  };
  assert.equal(runNow(), 2); // today is still empty, and that's fine
  assert.equal(runBest(), 4);
});

test('clock times read naturally', () => {
  const { clock, len } = load({ names: ['clock', 'len'] });
  assert.deepEqual([0, 720, 1365, 1440, 1505].map(clock), [
    '12:00 am',
    '12:00 pm',
    '10:45 pm',
    '12:00 am',
    '1:05 am',
  ]);
  assert.deepEqual([45, 60, 95].map(len), ['45 min', '1 h', '1 h 35 min']);
});

test('text is made safe before it goes on the page', () => {
  const { esc } = load({ names: ['esc'] });
  assert.equal(esc('<b a="1">&\'</b>').includes('<'), false);
  assert.equal(esc(null), '');
  assert.deepEqual(plain(esc(0)), '0');
});
