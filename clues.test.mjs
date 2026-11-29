import test from 'node:test';
import assert from 'node:assert/strict';
import { pictureStage } from './clues.mjs';

test('both picture modes share the same reveal cadence and final reveal', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(count => pictureStage(count, null)), [0, 0, 1, 1, 2]);
  assert.equal(pictureStage(1, 'solved'), 3);
  assert.equal(pictureStage(6, 'missed'), 3);
  assert.equal(pictureStage(20, null), 2);
});
