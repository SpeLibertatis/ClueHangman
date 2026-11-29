# Clue Hangman

Two teams play on one shared screen. Teams alternate letter guesses and the team that reveals the last letter scores a point. Six misses end the round without a point. The first turn alternates each round. Entries are drawn randomly without replacement until the list runs out.

## Publish on GitHub Pages

Put these files at the root of the new repository. In **Settings → Pages**, select **Deploy from a branch**, then select the default branch and **/ (root)**. The game requires no dependencies, build, or server-side code.

Link to the published game from your existing site:

```html
<a href="https://OWNER.github.io/REPO/">Play Team Hangman</a>
```

To include the game directly on another page, replace the placeholder URL:

```html
<iframe src="https://OWNER.github.io/REPO/"
        title="Team Hangman" width="100%" height="850"
        style="border:0" loading="lazy"></iframe>
```

## Customize

Use **Game setup** to paste one word or phrase per line and rename both teams. These changes last until the page reloads. Edit [config.mjs](config.mjs) to change the published defaults.

To replace the built-in artwork, add images to the repository and set `background` and/or `stages` in `config.mjs`. Paths are relative to that file. Stage images are indexed by the number of misses, zero through six. Empty or missing stages use the built-in drawing. PNG, WebP, or GIF files work, including animated files.

```js
background: './art/background.webp',
stages: [
  './art/start.webp',
  './art/miss-1.webp',
  '',
  '',
  '',
  '',
  './art/round-over.webp',
],
```

## Verify locally

Run `node game.test.mjs` and `node clues.test.mjs` to check scoring, word rules, and picture reveal timing. Serve the directory with `python -m http.server 8000` and visit `http://localhost:8000/` to play.

## Illustrated-clue classroom prototype

The prototype opens in two-team mode. Before a comparison, open **Game setup**, choose **Whole class**, and set **Round art** to **Decorative picture** or **Illustrated clue**. Use one sample word per match to control which word appears. The sample words are Lighthouse and Windmill.

- Ask the class to talk briefly about each new detail before making another guess. Both modes show a new detail after guesses two and four and complete the scene when a round finishes. Keep discussion time comparable between rounds.
- From the back row, check whether the word board, remaining guesses, and letter marks are readable. Count distinct contributors. Ask which detail helped a guess and which round students would replay.
- With another group, swap which word gets clue art and which mode goes first. Try team turns separately.
- After either a win or a loss, the game shows the answer and the configured discussion prompt.

Words with a matching entry in `config.mjs` use the corresponding illustration and prompt. Words without a configured illustration use the decorative picture. Set **Round art** to **Classic Hangman** to use custom miss-stage images from the original game.

## Lesson packs and embed events

Link to `?pack=daniel` or use it as the iframe URL. Publish additional packs as
`packs/<id>.json` in the Hangman repository. Pack IDs use lowercase letters,
numbers, and hyphens. See [Daniel's pack](packs/daniel.json) for a complete
example. Each entry has a unique `word`, an optional `prompt`, and optional
`stages` containing four `{image, alt}` entries. Image paths are relative to
the pack JSON directory. The four stages appear at the start, after two guesses,
after four guesses, and when the round ends. A missing pack falls back to the
default game with a visible message.

To receive results, include the exact origin of the host page as the
URL-encoded `parentOrigin`. The game sends a version 1 `round-complete` message
once per finished round, with `pack`, `round`, `result` (`solved` or `missed`),
`answer`, `misses`, `scores`, and `winner`. The winner is a zero-based team index
or null. Scores are null in whole-class mode. Round numbering starts over when
the player starts a new match.

See [embed-test.html](embed-test.html) and [embed-test.mjs](embed-test.mjs) for a
working example. For a separate host site, change `gameUrl` to the published
Hangman URL and keep the origin and window checks in the message listener.
Direct links require only the pack ID. No credentials or server are required.
