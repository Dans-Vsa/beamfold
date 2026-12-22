import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isSolved, parse, rotate } from '../src/engine.js';
import { LEVELS } from '../src/levels.js';
import { MAX_PIECES, hint, solve } from '../src/solver.js';

test('solve finds a working solution for every level', () => {
  for (const { name, rows } of LEVELS) {
    const grid = parse(rows);
    const turns = solve(grid);
    assert.ok(turns?.length > 0, name);
    turns.forEach(([x, y]) => rotate(grid, x, y));
    assert.ok(isSolved(grid), name);
  }
});

test('solve returns the fewest turns', () => {
  // first level needs exactly one turn: the single mirror
  assert.deepEqual(solve(parse(LEVELS[0].rows)), [[2, 2]]);
});

test('solve returns [] on a solved board and hint returns null', () => {
  const grid = parse(['>.T']);
  assert.deepEqual(solve(grid), []);
  assert.equal(hint(grid), null);
});

test('solve returns null when no setting works', () => {
  assert.equal(solve(parse(['>#T', '...'])), null);
});

test('solve refuses boards with too many pieces', () => {
  const rows = ['>' + '/'.repeat(MAX_PIECES + 1) + 'T'];
  assert.equal(solve(parse(rows)), null);
});

test('following hints solves a level', () => {
  const grid = parse(LEVELS.at(-1).rows);
  for (let step = 0; step < 20 && !isSolved(grid); step++) {
    const [x, y] = hint(grid);
    rotate(grid, x, y);
  }
  assert.ok(isSolved(grid));
});
