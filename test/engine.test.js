import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isSolved, parse, rotate, trace } from '../src/engine.js';

test('straight beam lights a target and stops at the board edge', () => {
  const { paths, lit } = trace(parse(['>.T.']));
  assert.deepEqual(paths, [[[0, 0], [3.5, 0]]]);
  assert.deepEqual([...lit], ['2,0']);
});

test('walls block the beam', () => {
  const grid = parse(['>.#T']);
  assert.deepEqual(trace(grid).paths[0].at(-1), [1.5, 0]);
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
    assert.deepEqual(trace(parse(rows)).paths[0].at(-1), end, rows.join(' | '));
  }
});

test('rotate flips mirrors and ignores other cells', () => {
  const grid = parse(['>/']);
  assert.equal(rotate(grid, 1, 0), true);
  assert.equal(grid[0][1], '\\');
  assert.equal(rotate(grid, 0, 0), false);
});

test('a splitter passes the beam on and reflects a second one', () => {
  const grid = parse(['..T..', '.....', '>.%.T']);
  const { paths, lit } = trace(grid);
  assert.equal(paths.length, 2);
  assert.deepEqual([...lit].sort(), ['2,0', '4,2']);
  assert.equal(isSolved(grid), true);
  rotate(grid, 2, 2); // '&' reflects downwards instead
  assert.equal(isSolved(grid), false);
});

test('rotate flips splitters too', () => {
  const grid = parse(['%&']);
  rotate(grid, 0, 0);
  rotate(grid, 1, 0);
  assert.equal(grid[0].join(''), '&%');
});

test('beams that loop through splitters terminate', () => {
  // found by random search: the beam circles splitters and meets its own earlier path
  const { paths } = trace(parse(['>\\.%', '%&./', '.&\\/', '.\\/%']));
  const stoppedOnACell = (path) => path.at(-1).every(Number.isInteger);
  assert.ok(paths.some(stoppedOnACell));
});
