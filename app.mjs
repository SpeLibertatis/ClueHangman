import { pictureStage } from './clues.mjs';
import { loadPack, readOptions, roundMessage } from './integration.mjs';
import defaults from './config.mjs';
import { alphabet, guess, maxMisses, parseWords, startRound } from './game.mjs';

const element = id => document.getElementById(id);
const keys = new Map();
const dialog = element('setup');
const drawing = element('drawing');
const picture = element('picture');
const pictureGroups = picture.querySelectorAll('[data-picture]');
const scoreboard = document.querySelector('.scoreboard');
const teamFields = [element('name-0').parentElement, element('name-1').parentElement];
let artMode = 'clue';
let players = 'teams';
const stage = element('stage');
let activeStage = '';
let names = defaults.teams.slice();
let wordList = parseWords(defaults.words.join('\n'));
let clues = defaults.clues;
let pack = null;
let parentOrigin = null;
const packImage = element('pack-stage');
let packImageSource = '';
let scores;
let remainingWords;
let round;
let roundNumber;

function asset(path) {
  return new URL(path, import.meta.url).href;
}

if (defaults.background) {
  const background = new Image();
  background.onload = () => document.body.style.setProperty('--background', `url(${JSON.stringify(background.src)})`);
  background.src = asset(defaults.background);
}

stage.addEventListener('load', () => {
  if (!activeStage || stage.src !== activeStage) return;
  stage.hidden = false;
  drawing.setAttribute('hidden', '');
});
stage.addEventListener('error', () => {
  stage.hidden = true;
  drawing.removeAttribute('hidden');
});

packImage.addEventListener('load', () => {
  if (!packImageSource || packImage.src !== packImageSource) return;
  picture.setAttribute('hidden', '');
  packImage.hidden = false;
});

function renderArt(clue) {
  const level = pictureStage(round.used.size, round.result);
  const custom = artMode === 'clue' ? clue?.stages?.[level] : null;
  if ((custom?.image ?? '') !== packImageSource) {
    packImageSource = custom?.image ?? '';
    packImage.hidden = true;
    if (custom) {
      packImage.alt = custom.alt;
      packImage.src = custom.image;
    } else {
      packImage.removeAttribute('src');
    }
  }
  if (artMode !== 'classic') {
    stage.hidden = true;
    drawing.setAttribute('hidden', '');
    activeStage = '';
    stage.removeAttribute('src');
    picture.toggleAttribute('hidden', !packImage.hidden);
    const id = artMode === 'clue' && clue?.picture ? clue.picture : 'decorative';
    for (const group of pictureGroups) {
      group.toggleAttribute('hidden', group.dataset.picture !== id);
      for (const layer of group.querySelectorAll('[data-reveal]')) {
        layer.classList.toggle('visible', Number(layer.dataset.reveal) <= level);
      }
    }
    const text = id === 'decorative'
      ? 'Decorative picture, detail ' + level + ' of 3'
      : clue.descriptions[level];
    picture.setAttribute('aria-label', text);
    return custom?.alt ?? text;
  }

  picture.setAttribute('hidden', '');
  drawing.toggleAttribute('hidden', !stage.hidden);
  for (const part of drawing.querySelectorAll('[data-stage]')) {
    part.classList.toggle('visible', Number(part.dataset.stage) <= round.misses);
  }
  const path = defaults.stages[round.misses];
  const source = path ? asset(path) : '';
  if (source === activeStage) return '';
  activeStage = source;
  stage.hidden = true;
  drawing.removeAttribute('hidden');
  if (source) stage.src = source;
  else stage.removeAttribute('src');
  return '';
}

function render() {
  const clue = clues[round.word];
  const pictureDescription = renderArt(clue);
  scoreboard.hidden = players === 'class';
  for (const [index, name] of names.entries()) {
    const card = element(`team-${index}`);
    card.querySelector('span').textContent = name;
    card.querySelector('strong').textContent = scores[index];
    card.classList.toggle('active', !round.result && round.turn === index);
  }

  element('round').textContent = `Round ${roundNumber}`;
  let status = players === 'class' ? 'Choose a letter' : 'Turn · ' + names[round.turn];
  if (round.result === 'solved') {
    status = players === 'class' ? 'Solved!' : names[round.turn] + ' scores!';
  } else if (round.result === 'missed') {
    status = 'Out of guesses.';
  }
  element('status').textContent = status + (pictureDescription && !round.result
    ? ' · ' + pictureDescription : '');
  element('discussion').textContent = round.result
    ? [round.word, clue?.prompt].filter(Boolean).join(' · ')
    : '';
  element('misses').textContent = `Misses ${round.misses} / ${maxMisses}`;

  const board = element('word');
  board.replaceChildren();
  const label = [];
  for (const word of round.word.split(' ')) {
    const group = document.createElement('span');
    group.className = 'word-group';
    const spoken = [];
    for (const char of word) {
      const isLetter = alphabet.includes(char);
      const hidden = isLetter && !round.result && !round.used.has(char);
      const tile = document.createElement('span');
      tile.className = isLetter ? 'tile' : 'punctuation';
      tile.textContent = hidden ? '' : char;
      spoken.push(hidden ? 'blank' : char);
      group.append(tile);
    }
    label.push(spoken.join(' '));
    board.append(group);
  }
  board.setAttribute('aria-label', label.join(', '));
  for (const [letter, button] of keys) {
    const used = round.used.has(letter);
    button.disabled = Boolean(round.result) || used;
    button.classList.toggle('hit', used && round.word.includes(letter));
    button.classList.toggle('miss', used && !round.word.includes(letter));
  }
  element('next').disabled = !round.result;
}

function play(letter) {
  if (!round || !guess(round, scores, letter)) return;
  const hadFocus = document.activeElement === keys.get(letter);
  render();
  if (round.result) {
    element('next').focus();
    if (parentOrigin && window.parent !== window) {
      window.parent.postMessage(roundMessage({ round, roundNumber, players, scores, pack }), parentOrigin);
    }
  }
  else if (hadFocus) [...keys.values()].find(button => !button.disabled)?.focus();
}

function nextRound() {
  if (!remainingWords.length) remainingWords = wordList.slice();
  const index = Math.floor(Math.random() * remainingWords.length);
  const [word] = remainingWords.splice(index, 1);
  round = startRound(word, roundNumber % 2);
  roundNumber++;
  render();
}

function startMatch() {
  scores = [0, 0];
  remainingWords = [];
  roundNumber = 0;
  nextRound();
}

for (const letter of alphabet) {
  const button = document.createElement('button');
  button.textContent = letter;
  button.disabled = true;
  button.addEventListener('click', () => play(letter));
  keys.set(letter, button);
  element('keyboard').append(button);
}

document.addEventListener('keydown', event => {
  if (dialog.open || event.repeat || event.isComposing || event.ctrlKey ||
      event.metaKey || event.altKey || !/^[a-z]$/i.test(event.key)) return;
  play(event.key.toUpperCase());
});

element('next').addEventListener('click', () => {
  nextRound();
  keys.get('A').focus();
});
element('players').addEventListener('change', () => {
  teamFields.forEach(field => field.hidden = element('players').value === 'class');
});
element('setup-open').addEventListener('click', () => {
  element('art').value = artMode;
  element('players').value = players;
  teamFields.forEach(field => field.hidden = players === 'class');
  names.forEach((name, index) => element(`name-${index}`).value = name);
  element('words').value = wordList.join('\n');
  element('words').removeAttribute('aria-invalid');
  element('error').textContent = '';
  dialog.showModal();
});
element('cancel').addEventListener('click', () => dialog.close());
element('settings').addEventListener('submit', event => {
  event.preventDefault();
  const input = element('words');
  const lines = input.value.split(/\r?\n/).filter(line => line.trim());
  const invalid = lines.findIndex(line => !parseWords(line).length);
  if (!lines.length || invalid !== -1) {
    element('error').textContent = !lines.length
      ? 'Enter at least one word or phrase.'
      : `Check entry ${invalid + 1}. Use the supported characters and 80 characters or fewer.`;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  names = defaults.teams.map((name, index) => element(`name-${index}`).value.trim() || name);
  players = element('players').value;
  artMode = element('art').value;
  wordList = parseWords(input.value);
  dialog.close();
  startMatch();
  keys.get('A').focus();
});

async function initialize() {
  const status = element('pack-status');
  try {
    ({ pack, parentOrigin } = readOptions(location.search));
    if (pack) {
      status.hidden = false;
      status.textContent = 'Loading lesson pack…';
      const lesson = await loadPack(pack);
      wordList = lesson.words;
      clues = lesson.clues;
      status.textContent = lesson.title;
    }
  } catch {
    pack = null;
    status.hidden = false;
    status.textContent = 'Lesson pack unavailable. Playing with the default words.';
  }
  startMatch();
  element('setup-open').disabled = false;
}

initialize();
