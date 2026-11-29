import { parseWords } from './game.mjs';

const packId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const imagePath = /^(?:[\w-]+\/)*[\w-]+\.(?:png|jpe?g|webp|avif|gif|svg)$/i;

export function readOptions(search) {
  const params = new URLSearchParams(search);
  const pack = params.get('pack');
  if (pack !== null && (pack.length > 60 || !packId.test(pack))) {
    throw new Error('Invalid lesson pack name.');
  }
  const requested = params.get('parentOrigin');
  let parentOrigin = null;
  if (requested) {
    try {
      const url = new URL(requested);
      const local = url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname);
      if ((url.protocol === 'https:' || local) && url.origin === requested) parentOrigin = url.origin;
    } catch {
      // Ignore malformed or wildcard origins.
    }
  }
  return { pack, parentOrigin };
}

export async function loadPack(id, fetcher = fetch) {
  if (typeof id !== 'string' || id.length > 60 || !packId.test(id)) throw new Error('Invalid lesson pack name.');
  const url = new URL(`./packs/${id}.json`, import.meta.url);
  const response = await fetcher(url, { redirect: 'error' });
  if (!response.ok) throw new Error('Could not load lesson pack.');
  const data = await response.json();
  if (typeof data?.title !== 'string' || !data.title.trim() || data.title.length > 100 ||
      !Array.isArray(data.entries) || !data.entries.length || data.entries.length > 100) {
    throw new Error('Invalid lesson pack.');
  }
  const clues = Object.create(null);
  const words = [];
  for (const entry of data.entries) {
    const [word] = typeof entry?.word === 'string' && !/[\r\n]/.test(entry.word)
      ? parseWords(entry.word) : [];
    if (!word || Object.hasOwn(clues, word)) throw new Error('Invalid or duplicate word.');
    const prompt = entry.prompt ?? '';
    if (typeof prompt !== 'string' || prompt.length > 500) throw new Error('Invalid discussion prompt.');
    let stages;
    if (entry.stages !== undefined) {
      if (!Array.isArray(entry.stages) || entry.stages.length !== 4) throw new Error('Expected four image stages.');
      stages = entry.stages.map(stage => {
        if (typeof stage?.image !== 'string' || !imagePath.test(stage.image) ||
            typeof stage.alt !== 'string' || !stage.alt.trim() || stage.alt.length > 200) {
          throw new Error('Invalid clue image or description.');
        }
        return { image: new URL(stage.image, url).href, alt: stage.alt };
      });
    }
    words.push(word);
    clues[word] = { prompt, stages };
  }
  return { title: data.title, words, clues };
}

export function roundMessage({ round, roundNumber, players, scores, pack }) {
  return {
    source: 'clue-hangman',
    version: 1,
    type: 'round-complete',
    pack,
    round: roundNumber,
    result: round.result,
    answer: round.word,
    misses: round.misses,
    scores: players === 'teams' ? scores.slice() : null,
    winner: players === 'teams' && round.result === 'solved' ? round.turn : null,
  };
}
