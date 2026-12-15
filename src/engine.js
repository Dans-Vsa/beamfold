// Board legend: . empty   # wall   T target   / \ mirror (rotatable)   > < ^ v emitter
const EMITTERS = { '>': [1, 0], '<': [-1, 0], '^': [0, -1], v: [0, 1] };

export const parse = (rows) => rows.map((row) => [...row]);

export const isMirror = (ch) => ch === '/' || ch === '\\';

export function rotate(grid, x, y) {
  if (!isMirror(grid[y][x])) return false;
  grid[y][x] = grid[y][x] === '/' ? '\\' : '/';
  return true;
}

/** Follow the beam. Returns the corner points (cell coordinates) and the lit targets. */
export function trace(grid) {
  let x, y, dx, dy;
  grid.forEach((row, ry) =>
    row.forEach((ch, rx) => {
      if (EMITTERS[ch]) [x, y, [dx, dy]] = [rx, ry, EMITTERS[ch]];
    }),
  );
  const path = [[x, y]];
  const lit = new Set();
  // With one emitter and two-sided mirrors the beam is reversible, so it cannot loop.
  for (;;) {
    const nx = x + dx;
    const ny = y + dy;
    const ch = grid[ny]?.[nx];
    if (ch === undefined || ch === '#' || EMITTERS[ch]) {
      path.push([x + dx / 2, y + dy / 2]); // stop on the cell edge
      return { path, lit };
    }
    [x, y] = [nx, ny];
    if (ch === 'T') lit.add(`${x},${y}`);
    if (isMirror(ch)) {
      [dx, dy] = ch === '\\' ? [dy, dx] : [-dy, -dx];
      path.push([x, y]);
    }
  }
}

export function isSolved(grid, lit = trace(grid).lit) {
  return lit.size === grid.flat().filter((ch) => ch === 'T').length;
}
