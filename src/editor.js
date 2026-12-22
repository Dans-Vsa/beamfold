import { isSolved, parse } from './engine.js';
import { kindOf, paintCell } from './paint.js';
import { MAX_SIZE, MIN_SIZE, TILES, decodeLevel, encodeLevel } from './share.js';
import { solve } from './solver.js';

const $ = (id) => document.getElementById(id);
const TILE_NAMES = {
  '.': 'Empty', '#': 'Wall', T: 'Target', '/': 'Mirror /', '\\': 'Mirror \\',
  '%': 'Splitter /', '&': 'Splitter \\', '>': 'Emitter right', '<': 'Emitter left',
  '^': 'Emitter up', v: 'Emitter down',
};

let rows;
let brush = 'T';

/** Check a level before it is played or shared. Returns an error message, or '' when it is fine. */
export function problemWith(level) {
  if (!decodeLevel(encodeLevel(level))) return 'Needs exactly one emitter and at least one target.';
  const grid = parse(level.rows);
  if (isSolved(grid)) return 'It starts solved: turn some mirrors first.';
  if (!solve(grid)) return 'No mirror setting lights every target (or more than 16 mirrors).';
  return '';
}

function render() {
  $('ed-cells').style.gridTemplateColumns = `repeat(${rows[0].length}, 1fr)`;
  $('ed-cells').replaceChildren(
    ...rows.flatMap((row, y) =>
      [...row].map((ch, x) => {
        const cell = document.createElement('button');
        paintCell(cell, ch);
        cell.setAttribute('aria-label', `${kindOf(ch)}, row ${y + 1}, column ${x + 1}`);
        cell.onclick = () => {
          // only one emitter per level: placing a new one clears the old
          if ('<>^v'.includes(brush)) rows = rows.map((r) => r.replace(/[<>^v]/, '.'));
          rows[y] = rows[y].slice(0, x) + brush + rows[y].slice(x + 1);
          render();
        };
        return cell;
      }),
    ),
  );
  $('ed-w').value = rows[0].length;
  $('ed-h').value = rows.length;
}

function resize() {
  const clamp = (input) => Math.min(MAX_SIZE, Math.max(MIN_SIZE, Number(input.value) || MIN_SIZE));
  const [width, height] = [clamp($('ed-w')), clamp($('ed-h'))];
  rows = Array.from({ length: height }, (_, y) => (rows[y] ?? '').padEnd(width, '.').slice(0, width));
  render();
}

function level() {
  return { name: $('ed-name').value.trim() || 'My level', rows: [...rows] };
}

/** Open the editor with a copy of the given level. */
export function openEditor({ name, rows: start }) {
  rows = [...start];
  $('ed-name').value = name;
  $('ed-msg').textContent = '';
  render();
}

$('palette').replaceChildren(
  ...[...TILES].map((ch) => {
    const tile = document.createElement('button');
    paintCell(tile, ch);
    tile.title = TILE_NAMES[ch];
    tile.setAttribute('aria-label', TILE_NAMES[ch]);
    tile.setAttribute('aria-pressed', ch === brush);
    tile.onclick = () => {
      brush = ch;
      for (const t of $('palette').children) t.setAttribute('aria-pressed', t === tile);
    };
    return tile;
  }),
);
$('ed-w').onchange = resize;
$('ed-h').onchange = resize;
$('ed-play').onclick = () => {
  const problem = problemWith(level());
  $('ed-msg').textContent = problem;
  if (problem) return;
  // main.js plays any level in the hash; setting the same hash again fires no event
  const before = location.hash;
  location.hash = encodeLevel(level());
  if (location.hash === before) window.dispatchEvent(new HashChangeEvent('hashchange'));
};
$('ed-share').onclick = async () => {
  const problem = problemWith(level());
  if (problem) return ($('ed-msg').textContent = problem);
  const url = `${location.origin}${location.pathname}${encodeLevel(level())}`;
  try {
    await navigator.clipboard.writeText(url);
    $('ed-msg').textContent = 'Link copied.';
  } catch {
    $('ed-msg').textContent = url; // clipboard blocked: show the link to copy by hand
  }
};
