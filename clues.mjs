export function pictureStage(guesses, result) {
  return result ? 3 : Math.min(2, Math.floor(guesses / 2));
}
