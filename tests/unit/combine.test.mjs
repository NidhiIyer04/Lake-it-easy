import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const { combine: raw } = load({ names: ['combine'] });
const combine = (a, b) => JSON.parse(JSON.stringify(raw(a, b)));

const phone = {
  days: {
    '2027-03-04': { h: { read: 1, water: 3 }, mood: 0, note: 'On the bus' },
    '2027-03-05': { h: { read: 1 } },
  },
  goals: { g: { title: 'Drive', steps: [{ t: 'Book a lesson', d: false }] } },
  settings: { main: { name: 'Asha', start: '2027-02-01' } },
};
const laptop = {
  days: {
    '2027-03-04': { h: { water: 6, move: 1 }, mood: 4, note: 'At my desk' },
    '2027-03-01': { h: { read: 1 } },
  },
  goals: {
    g: { title: 'Learn to drive', steps: [{ t: 'Book a lesson', d: true }, { t: 'Pass' }] },
  },
  settings: { main: { name: 'A', start: '2027-01-01', season: 'monsoon' } },
};

test('everything from both devices is there', () => {
  const both = combine(phone, laptop);
  assert.deepEqual(Object.keys(both.days).sort(), ['2027-03-01', '2027-03-04', '2027-03-05']);
  assert.deepEqual(both.days['2027-03-04'], {
    h: { read: 1, water: 6, move: 1 },
    mood: 4,
    note: 'On the bus\n\nAt my desk',
  });
  assert.deepEqual(both.goals.g.steps, [{ t: 'Book a lesson', d: true }, { t: 'Pass' }]);
});

test('this device keeps its own name and choices, and the earliest start', () => {
  const both = combine(phone, laptop);
  assert.equal(both.goals.g.title, 'Drive');
  assert.deepEqual(both.settings.main, { name: 'Asha', start: '2027-01-01', season: 'monsoon' });
});

test('doing it twice, or bringing it back the other way, loses and repeats nothing', () => {
  const both = combine(phone, laptop);
  assert.deepEqual(combine(both, laptop), both);
  assert.deepEqual(combine(both, phone), both);
  assert.deepEqual(combine(laptop, both).days['2027-03-04'].note, 'On the bus\n\nAt my desk');
});

test('the lakes it was given are left alone', () => {
  const before = structuredClone(phone);
  combine(phone, laptop);
  assert.deepEqual(phone, before);
});
