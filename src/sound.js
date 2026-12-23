const KEY = 'beamfold:muted';
const SCALE = [523, 587, 659, 784, 880, 1047]; // C major pentatonic, so any mix sounds fine

/** Frequencies to play after a turn: a fanfare on a win, a rising note per newly lit target, else a click. */
export function notesFor({ solved, lit, wasLit }) {
  if (solved) return [523, 659, 784, 1047];
  if (lit > wasLit) return [SCALE[Math.min(lit, SCALE.length) - 1]];
  return [220];
}

export function loadMuted(storage) {
  try {
    return storage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function saveMuted(storage, muted) {
  try {
    storage.setItem(KEY, muted ? '1' : '0');
  } catch {
    // storage blocked: the choice lasts until the page closes
  }
}

let ctx;

/** Play the notes one after another. Call it from a click, or the browser keeps audio suspended. */
export function play(notes) {
  if (!globalThis.AudioContext) return;
  ctx ??= new AudioContext();
  ctx.resume();
  notes.forEach((frequency, i) => {
    const start = ctx.currentTime + i * 0.09;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.12, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.2);
  });
}
