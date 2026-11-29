import test from 'node:test';
import assert from 'node:assert/strict';
import { loadPack, readOptions, roundMessage } from './integration.mjs';

test('URL accepts named packs and exact HTTPS origins', () => {
  assert.deepEqual(readOptions('?pack=daniel&parentOrigin=https%3A%2F%2Fexample.com'), {
    pack: 'daniel', parentOrigin: 'https://example.com',
  });
  for (const query of ['?pack=../daniel', '?pack=https://example.com']) {
    assert.throws(() => readOptions(query), /pack/);
  }
  for (const origin of ['*', 'https://example.com/path', 'https://user@example.com', 'javascript:alert(1)']) {
    assert.equal(readOptions('?parentOrigin=' + encodeURIComponent(origin)).parentOrigin, null);
  }
});

test('pack loading normalizes answers and confines artwork to pack assets', async () => {
  const fixture = { title: 'Daniel', entries: [{ word: 'Lions', prompt: 'Daniel 6', stages: [
    { image: 'art/cave.png', alt: 'A cave' },
    { image: 'art/eyes.png', alt: 'Eyes in the dark' },
    { image: 'art/paws.png', alt: 'Large paws' },
    { image: 'art/lions.png', alt: 'Lions in the den' },
  ] }] };
  const fetcher = async url => {
    assert.match(url.href, /\/packs\/daniel\.json$/);
    return { ok: true, json: async () => fixture };
  };
  const pack = await loadPack('daniel', fetcher);
  assert.deepEqual(pack.words, ['LIONS']);
  assert.match(pack.clues.LIONS.stages[3].image, /\/packs\/art\/lions\.png$/);
  fixture.entries[0].stages[0].image = '../escape.png';
  await assert.rejects(loadPack('daniel', fetcher), /image/);
  await assert.rejects(loadPack('daniel', async () => ({ ok: false })), /load/);
});

test('completion includes scores only in team mode', () => {
  const round = { word: 'LION', result: 'solved', turn: 1, misses: 2 };
  const teams = roundMessage({ round, roundNumber: 2, players: 'teams', scores: [0, 1], pack: 'daniel' });
  assert.deepEqual(teams, {
    source: 'clue-hangman', version: 1, type: 'round-complete', pack: 'daniel',
    round: 2, result: 'solved', answer: 'LION', misses: 2, scores: [0, 1], winner: 1,
  });
  const solo = roundMessage({ round, roundNumber: 1, players: 'class', scores: [0, 1], pack: null });
  assert.equal(solo.scores, null);
  assert.equal(solo.winner, null);
});
