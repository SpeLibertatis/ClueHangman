import test from 'node:test';
import assert from 'node:assert/strict';
import { parseWords, startRound, guess } from './game.mjs';

test('word lists normalize, deduplicate and accept phrases', () => {
  assert.deepEqual(parseWords(" Daniel\ndANIEL\nNoah's Ark\n123\n☃"), ['DANIEL', "NOAH'S ARK"]);
});
test('alternating guesses award exactly one point for solving', () => {
  const round = startRound('ABA', 0);
  const scores = [0, 0];
  assert.equal(guess(round, scores, 'A'), true);
  assert.equal(round.turn, 1);
  assert.equal(guess(round, scores, 'A'), false);
  assert.equal(round.turn, 1);
  guess(round, scores, 'B');
  assert.equal(round.result, 'solved');
  assert.deepEqual(scores, [0, 1]);
  assert.equal(guess(round, scores, 'C'), false);
});
test('six misses end the round without points', () => {
  const round = startRound('A', 1);
  const scores = [0, 0];
  for (const letter of 'BCDEFG') guess(round, scores, letter);
  assert.equal(round.result, 'missed');
  assert.deepEqual(scores, [0, 0]);
});
