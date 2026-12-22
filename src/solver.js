import { isRotatable, isSolved, rotate } from './engine.js';

// Brute force is 2^n traces; 16 pieces is 65k traces, still instant in a browser.
export const MAX_PIECES = 16;

const popcount = (n) => n.toString(2).replaceAll('0', '').length;

/**
 * Find the fewest pieces to turn so the board is solved.
 * Returns an array of [x, y] cells (empty if already solved), or null if no solution exists
 * or the board has more than MAX_PIECES rotatable pieces.
 */
export function solve(grid) {
  const pieces = grid.flatMap((row, y) => row.flatMap((ch, x) => (isRotatable(ch) ? [[x, y]] : [])));
  if (pieces.length > MAX_PIECES) return null;
  const masks = Array.from({ length: 1 << pieces.length }, (_, mask) => mask);
  masks.sort((a, b) => popcount(a) - popcount(b));
  for (const mask of masks) {
    const attempt = grid.map((row) => [...row]);
    const turned = pieces.filter((_, i) => mask & (1 << i));
    turned.forEach(([x, y]) => rotate(attempt, x, y));
    if (isSolved(attempt)) return turned;
  }
  return null;
}

/** One piece to turn next, or null when the board is solved or cannot be solved from here. */
export const hint = (grid) => solve(grid)?.[0] ?? null;
