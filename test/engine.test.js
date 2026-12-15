import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isSolved, parse, rotate, trace } from '../src/engine.js';

test('straight beam lights a target and stops at the board edge', () => {
  const { path, lit } = trace(parse(['>.T.']));
  assert.deepEqual(path, [[0, 0], [3.5, 0]]);
  assert.deepEqual([...lit], ['2,0']);
});

test('walls block the beam', () => {
  const grid = parse(['>.#T']);
  assert.deepEqual(trace(grid).path.at(-1), [1.5, 0]);
  assert.equal(isSolved(grid), false);
});

test('each mirror deflects all four directions', () => {
  // [board, expected end of the beam]
  const cases = [
    [['...', '>/.', '...'], [1, -0.5]],
    [['...', '>\\.', '...'], [1, 2.5]],
    [['...', '.\\<', '...'], [1, -0.5]],
    [['...', './<', '...'], [1, 2.5]],
    [['.v.', './.', '...'], [-0.5, 1]],
    [['.v.', '.\\.', '...'], [2.5, 1]],
    [['...', '.\\.', '.^.'], [-0.5, 1]],
    [['...', './.', '.^.'], [2.5, 1]],
  ];
  for (const [rows, end] of cases) {
    assert.deepEqual(trace(parse(rows)).path.at(-1), end, rows.join(' | '));
  }
});

test('rotate flips mirrors and ignores other cells', () => {
  const grid = parse(['>/']);
  assert.equal(rotate(grid, 1, 0), true);
  assert.equal(grid[0][1], '\\');
  assert.equal(rotate(grid, 0, 0), false);
});
