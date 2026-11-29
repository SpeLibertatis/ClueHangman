export const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const maxMisses = 6;

export function parseWords(input) {
  return [...new Set(input.split(/\r?\n/).map(line => line.trim().replace(/\s+/g, ' ')))]
    .filter(word => /^[A-Za-z0-9 '’-]{1,80}$/.test(word) && /[A-Za-z]/.test(word))
    .map(word => word.toUpperCase().replaceAll('’', "'"))
    .filter((word, index, words) => words.indexOf(word) === index);
}

export function startRound(word, turn) {
  return { word, turn, used: new Set(), misses: 0, result: null };
}

export function guess(round, scores, letter) {
  if (round.result || !/^[A-Z]$/.test(letter) || round.used.has(letter)) return false;
  round.used.add(letter);
  if (!round.word.includes(letter)) round.misses++;
  if ([...round.word].every(char => !alphabet.includes(char) || round.used.has(char))) {
    round.result = 'solved';
    scores[round.turn]++;
  } else if (round.misses === maxMisses) {
    round.result = 'missed';
  } else {
    round.turn = 1 - round.turn;
  }
  return true;
}
