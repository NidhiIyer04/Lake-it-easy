import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const plain = (x) => JSON.parse(JSON.stringify(x));

test('every exercise in every session has words and a pose', () => {
  const { MOVES, POSES, SESSIONS, figure } = load({
    names: ['MOVES', 'POSES', 'SESSIONS', 'figure'],
  });
  for (const places of Object.values(SESSIONS))
    for (const s of Object.values(places))
      for (const [k] of s.x) {
        assert.ok(MOVES[k], `${k} has no words`);
        assert.ok(POSES[k], `${k} has no pose`);
      }
  for (const k of Object.keys(POSES))
    for (const e of [0, 0.5, 1]) assert.doesNotMatch(figure(k, e), /NaN|undefined/, k);
});

test('rows pasted from a spreadsheet become letters', () => {
  const { readJobs } = load({ names: ['readJobs'] });
  const sheet = [
    'Company\tRole\tStatus\tReferral / contact\tDate applied\tNext step\tNext step date\tRole type\tLocation\tLink\tNotes',
    'Northwind\tEngineer\tTo apply\tSam\t\tApply\t2027-01-03\tPlatform\tPune\thttps://example.com/a\t"Two\nlines, and a ""quote"""',
    'Contoso\tAnalyst\tApplied\t\t2026-12-20\t\t\t\t\tjavascript:alert(1)\t',
    'Fabrikam\tDeveloper\tNot accepting applications\t\t\t\t\t\t\t\t',
    '\tNo company\tTo apply',
  ].join('\n');
  const got = plain(readJobs(sheet));
  assert.equal(got.length, 3);
  assert.deepEqual(got[0], {
    company: 'Northwind',
    role: 'Engineer',
    stage: 'todo',
    who: 'Sam',
    sent: '',
    next: 'Apply',
    by: '2027-01-03',
    kind: 'Platform',
    place: 'Pune',
    link: 'https://example.com/a',
    notes: 'Two\nlines, and a "quote"',
  });
  assert.deepEqual([got[1].stage, got[1].sent, got[1].link], ['sent', '2026-12-20', '']);
  assert.equal(got[2].stage, 'closed');
  assert.equal(readJobs('just some words'), null);
});

test("today's letter is the nearest deadline, and skips what was set aside", () => {
  const { S, todaysLetter } = load({ names: ['todaysLetter'] });
  const j = (o) => ({ company: 'A', role: 'B', stage: 'todo', ...o });
  S.jobs = {
    a: j({ at: 9 }),
    b: j({ at: 1, by: '2027-03-10' }),
    c: j({ at: 2, by: '2027-03-05', later: '2027-03-07' }),
    d: j({ stage: 'sent', by: '2027-03-01' }),
  };
  assert.equal(todaysLetter().id, 'b');
  delete S.jobs.b;
  assert.equal(todaysLetter().id, 'a');
});
