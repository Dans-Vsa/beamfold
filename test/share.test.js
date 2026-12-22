import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEVELS } from '../src/levels.js';
import { decodeLevel, encodeLevel } from '../src/share.js';

test('every level survives a round trip through the URL hash', () => {
  for (const level of LEVELS) assert.deepEqual(decodeLevel(encodeLevel(level)), level);
});

test('a name with spaces and symbols round-trips', () => {
  const level = { name: 'Café & mirrors #2', rows: ['>.T', '...', '...'] };
  assert.deepEqual(decodeLevel(encodeLevel(level)), level);
});

test('a missing or blank name becomes "Shared level"', () => {
  assert.equal(decodeLevel('#rows=>.T-...-...').name, 'Shared level');
  assert.equal(decodeLevel(encodeLevel({ name: '  ', rows: ['>.T', '...', '...'] })).name, 'Shared level');
});

test('malformed hashes are rejected', () => {
  const bad = [
    '',
    '#',
    '#rows=',
    '#rows=>.T-..', // not rectangular
    '#rows=>T', // too small
    `#rows=${Array(11).fill('>.T').join('-')}`, // too tall
    '#rows=>.T-.x.-...', // unknown tile
    '#rows=...-.T.-...', // no emitter
    '#rows=>.<-.T.-...', // two emitters
    '#rows=>..-...-...', // no target
  ];
  for (const hash of bad) assert.equal(decodeLevel(hash), null, hash);
});

test('long names are cut to 40 characters', () => {
  const level = decodeLevel(encodeLevel({ name: 'x'.repeat(100), rows: ['>.T', '...', '...'] }));
  assert.equal(level.name.length, 40);
});
