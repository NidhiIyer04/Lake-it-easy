import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const habit = (name, x) => ({ name, kind: 'tick', target: 1, ...x });
function evening({ energy = 3, now = '2027-03-04T19:00:00', tasks = {} } = {}) {
  const app = load({ now, names: ['fit', 'guess', 'needT', 'threads'] });
  app.S.habits = {
    study: habit('Study', { order: 0, mins: 30, tmins: 5, need: 3 }),
    read: habit('Read', { order: 1, mins: 15, tmins: 5, need: 1 }),
    people: habit('Call someone', { order: 2, mins: 15, tmins: 5, need: 1 }),
  };
  app.S.days = { [now.slice(0, 10)]: { h: {}, plan: { en: energy } } };
  app.S.tasks = tasks;
  return app;
}
const real = (p) => p.R.filter((x) => x.ty !== 'busy');

test('nothing overlaps and everything fits between the two times', () => {
  for (const energy of [1, 2, 3, 4])
    for (const [from, to] of [
      [1140, 1365],
      [1200, 1260],
      [1300, 1330],
    ]) {
      const plan = real(evening({ energy }).fit(from, to));
      plan.forEach((x, i) => {
        assert.ok(x.s >= from && x.e <= to, `${x.n} is outside`);
        if (i) assert.ok(x.s >= plan[i - 1].e, `${x.n} overlaps`);
      });
    }
});

test('nothing is placed over busy time', () => {
  const tasks = { d: { kind: 'busy', text: 'Dinner', from: 1200, to: 1260, date: '2027-03-04' } };
  for (const x of real(evening({ tasks }).fit(1140, 1365)))
    assert.ok(x.e <= 1200 || x.s >= 1260, x.n);
});

test('less energy means smaller things', () => {
  const minutes = (energy) =>
    real(evening({ energy }).fit(1140, 1365))
      .filter((x) => x.ty === 'hab')
      .reduce((a, x) => a + x.m, 0);
  assert.ok(minutes(1) < minutes(4));
});

test('the bank is not called at night', () => {
  const tasks = { b: { text: 'Call the bank', min: 10, date: '2027-03-04', must: true } };
  const plan = evening({ now: '2027-03-04T21:30:00', tasks }).fit(1290, 1400);
  assert.equal(
    plan.R.some((x) => x.id === 'b'),
    false,
  );
  assert.equal(plan.out.find((x) => x.id === 'b').why, 'late');
});

test('no time left gives an empty plan, not an error', () => {
  const plan = evening().fit(1365, 1365);
  assert.equal(plan.n, 0);
});

test('a jumble of thoughts is pulled into separate ones', () => {
  const got = evening().threads(
    'call the bank and finish the report, also what if I mess up the interview',
  );
  assert.equal(got.length, 3);
  assert.equal(got[2].f, 1); // a worry, not a task
});
