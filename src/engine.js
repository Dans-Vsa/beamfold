// Board legend: . empty   # wall   T target   / and a backslash = mirror   % & = splitter (like / and a backslash, the beam also passes straight on)
//               > < ^ v emitter. Mirrors and splitters are rotatable.
const EMITTERS = { '>': [1, 0], '<': [-1, 0], '^': [0, -1], v: [0, 1] };

export const parse = (rows) => rows.map((row) => [...row]);

export const isMirror = (ch) => ch === '/' || ch === '\\';

export const isSplitter = (ch) => ch === '%' || ch === '&';

export const isRotatable = (ch) => isMirror(ch) || isSplitter(ch);

const FLIP = { '/': '\\', '\\': '/', '%': '&', '&': '%' };

export function rotate(grid, x, y) {
  if (!isRotatable(grid[y][x])) return false;
  grid[y][x] = FLIP[grid[y][x]];
  return true;
}

/** Follow the beam. Returns one polyline per beam segment (cell coordinates) and the lit targets. */
export function trace(grid) {
  let start;
  grid.forEach((row, ry) =>
    row.forEach((ch, rx) => {
      if (EMITTERS[ch]) start = { x: rx, y: ry, dir: EMITTERS[ch] };
    }),
  );
  const paths = [];
  const lit = new Set();
  const seen = new Set(); // x,y,dx,dy states already walked: splitters can make beams loop
  const queue = [{ x: start.x, y: start.y, dir: start.dir, path: [[start.x, start.y]] }];
  while (queue.length) {
    const beam = queue.pop();
    let { x, y } = beam;
    let [dx, dy] = beam.dir;
    const { path } = beam;
    paths.push(path);
    for (;;) {
      const ch = grid[y + dy]?.[x + dx];
      if (ch === undefined || ch === '#' || EMITTERS[ch]) {
        path.push([x + dx / 2, y + dy / 2]); // stop on the cell edge
        break;
      }
      [x, y] = [x + dx, y + dy];
      const key = `${x},${y},${dx},${dy}`;
      if (seen.has(key)) {
        path.push([x, y]);
        break;
      }
      seen.add(key);
      if (ch === 'T') lit.add(`${x},${y}`);
      if (isMirror(ch) || isSplitter(ch)) {
        const back = ch === '\\' || ch === '&';
        const turned = back ? [dy, dx] : [-dy, -dx];
        if (isSplitter(ch)) queue.push({ x, y, dir: turned, path: [[x, y]] }); // reflected half
        else [dx, dy] = turned;
        path.push([x, y]);
      }
    }
  }
  return { paths, lit };
}

export function isSolved(grid, lit = trace(grid).lit) {
  return lit.size === grid.flat().filter((ch) => ch === 'T').length;
}
