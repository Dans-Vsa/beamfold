import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadProgress, recordWin } from '../src/progress.js';

const fakeStorage = (initial) => {
  const data = new Map(initial ? [['beamfold:progress', initial]] : []);
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
};

test('empty, corrupt or odd data reads as no progress', () => {
  for (const raw of [undefined, 'not json', 'null', '[1,2]', '42']) {
    assert.deepEqual(loadProgress(fakeStorage(raw)), {});
  }
});

test('a win is saved and only a better score replaces it', () => {
  const storage = fakeStorage();
  assert.deepEqual(recordWin(storage, 'Knot', 9), { Knot: 9 });
  assert.deepEqual(recordWin(storage, 'Knot', 12), { Knot: 9 });
  assert.deepEqual(recordWin(storage, 'Knot', 7), { Knot: 7 });
  assert.deepEqual(loadProgress(storage), { Knot: 7 });
});

test('a storage that throws does not break the game', () => {
  const storage = { getItem: () => null, setItem: () => { throw new Error('full'); } };
  assert.deepEqual(recordWin(storage, 'Split', 2), { Split: 2 });
});
