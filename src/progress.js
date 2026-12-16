const KEY = 'beamfold:progress';

/** Best move count per level name, e.g. { Knot: 7 }. Bad or missing data reads as empty. */
export function loadProgress(storage) {
  try {
    const data = JSON.parse(storage.getItem(KEY));
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

/** Remember a win, keeping the best (lowest) move count. Returns the updated progress. */
export function recordWin(storage, name, moves) {
  const progress = loadProgress(storage);
  if (!(progress[name] <= moves)) progress[name] = moves;
  try {
    storage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // storage full or blocked (private mode): the game still works, it just forgets
  }
  return progress;
}
