# Team Hangman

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

Run `node --test` to check the scoring and word rules. Serve the directory with `python -m http.server 8000` and visit `http://localhost:8000/` to play.
