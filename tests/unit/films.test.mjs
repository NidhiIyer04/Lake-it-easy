import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const { FILMS, LIKES, SKIPS, LENGTHS } = load({ names: ['FILMS', 'LIKES', 'SKIPS', 'LENGTHS'] });

test('every film has a reason, a length and only tags that exist', () => {
  assert.ok(FILMS.length > 80);
  for (const f of FILMS) {
    assert.ok(f.t && f.kind && f.why, f.t);
    assert.ok(LENGTHS[f.len], f.t + ' length');
    assert.match(f.moods, /^[bfhcd]+$/, f.t);
    for (const l of f.likes) assert.ok(LIKES[l], `${f.t}: ${l}`);
    for (const l of f.flags) assert.ok(SKIPS[l], `${f.t}: ${l}`);
  }
});

test('nothing is listed twice, and every taste has a few things to offer', () => {
  assert.equal(new Set(FILMS.map((f) => f.t)).size, FILMS.length);
  for (const l of Object.keys(LIKES))
    assert.ok(FILMS.filter((f) => f.likes.includes(l)).length >= 3, LIKES[l]);
});
