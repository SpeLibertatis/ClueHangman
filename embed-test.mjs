const game = document.getElementById('game');
const gameUrl = new URL('./', location.href);
gameUrl.search = new URLSearchParams({ pack: 'daniel', parentOrigin: location.origin });
window.addEventListener('message', event => {
  if (event.origin !== gameUrl.origin || event.source !== game.contentWindow) return;
  const result = event.data;
  if (result?.source !== 'clue-hangman' || result.version !== 1 || result.type !== 'round-complete') return;
  document.getElementById('result').textContent = `Round ${result.round} · ${result.result} · ${result.answer} · ${result.misses} misses`
    + (result.scores ? ` · Score ${result.scores.join('–')}` : '');
});
game.src = gameUrl.href;
