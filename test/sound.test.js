import assert from 'node:assert/strict';
import test from 'node:test';
import { loadMuted, notesFor, play, saveMuted } from '../src/sound.js';

function fakeStorage() {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
}

test('a plain turn clicks, also when a target goes dark', () => {
  assert.deepEqual(notesFor({ solved: false, lit: 1, wasLit: 1 }), [220]);
  assert.deepEqual(notesFor({ solved: false, lit: 0, wasLit: 1 }), [220]);
});

test('each newly lit target plays a higher note', () => {
  const [first] = notesFor({ solved: false, lit: 1, wasLit: 0 });
  const [second] = notesFor({ solved: false, lit: 2, wasLit: 1 });
  assert.ok(second > first && first > 220);
});

test('many targets stay on the scale', () => {
  assert.deepEqual(notesFor({ solved: false, lit: 40, wasLit: 1 }), [1047]);
});

test('a win plays a fanfare', () => {
  assert.equal(notesFor({ solved: true, lit: 2, wasLit: 1 }).length, 4);
});

test('the mute choice is saved, and sound is on by default', () => {
  const storage = fakeStorage();
  assert.equal(loadMuted(storage), false);
  saveMuted(storage, true);
  assert.equal(loadMuted(storage), true);
  saveMuted(storage, false);
  assert.equal(loadMuted(storage), false);
});

test('blocked storage and missing WebAudio do not throw', () => {
  const blocked = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); },
  };
  assert.equal(loadMuted(blocked), false);
  saveMuted(blocked, true);
  play([440]);
});
