import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isRotatable, isSolved, parse, rotate, trace } from '../src/engine.js';
import { LEVELS } from '../src/levels.js';

/** Try every mirror and splitter orientation. */
function solvable(grid, accept = isSolved) {
  const mirrors = grid.flatMap((row, y) => row.flatMap((ch, x) => (isRotatable(ch) ? [[x, y]] : [])));
  for (let mask = 0; mask < 1 << mirrors.length; mask++) {
    const attempt = grid.map((row) => [...row]);
    mirrors.forEach(([x, y], i) => mask & (1 << i) && rotate(attempt, x, y));
    if (accept(attempt)) return true;
  }
  return false;
}

for (const { name, rows } of LEVELS) {
  test(`level "${name}" is well formed, starts unsolved and can be solved`, () => {
    assert.ok(rows.every((row) => row.length === rows[0].length), 'rectangular');
    assert.equal(rows.join('').match(/[<>^v]/g).length, 1, 'one emitter');
    assert.equal(isSolved(parse(rows)), false, 'starts unsolved');
    assert.equal(solvable(parse(rows)), true, 'solvable');
  });
}

test('splitter levels need the splitter: no solution works with a single beam', () => {
  for (const { name, rows } of LEVELS.filter(({ rows }) => /[%&]/.test(rows.join('')))) {
    const solvedWithOneBeam = (g) => isSolved(g) && trace(g).paths.length < 2;
    assert.equal(solvable(parse(rows), solvedWithOneBeam), false, name);
  }
});
