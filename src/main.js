import { isRotatable, isSolved, parse, rotate, trace } from './engine.js';
import { openEditor } from './editor.js';
import { LEVELS } from './levels.js';
import { paintCell } from './paint.js';
import { loadProgress, recordWin } from './progress.js';
import { decodeLevel } from './share.js';
import { hint } from './solver.js';

const $ = (id) => document.getElementById(id);

let index = 0; // -1 for a level from a shared link or the editor
let level;
let grid;
let moves;
let hinted = null;
let progress = loadProgress(localStorage);

const tabs = LEVELS.map(({ name }, i) => {
  const tab = document.createElement('button');
  tab.textContent = i + 1;
  tab.title = name;
  tab.onclick = () => {
    history.replaceState(null, '', location.pathname); // leave any shared level behind
    load(i);
  };
  $('levels').append(tab);
  return tab;
});

function showEditor(open) {
  $('game').hidden = open;
  $('editor').hidden = !open;
}

function load(i, custom) {
  index = i;
  level = custom ?? LEVELS[i];
  grid = parse(level.rows);
  moves = 0;
  hinted = null;
  showEditor(false);
  const [width, height] = [grid[0].length, grid.length];
  $('name').textContent = index < 0 ? `${level.name} (custom)` : level.name;
  $('cells').style.gridTemplateColumns = `repeat(${width}, 1fr)`;
  $('beam').setAttribute('viewBox', `-0.5 -0.5 ${width} ${height}`);
  $('cells').replaceChildren(
    ...grid.flatMap((row, y) =>
      row.map((_, x) => {
        const cell = document.createElement('button');
        cell.onclick = () => {
          if (isSolved(grid) || !rotate(grid, x, y)) return;
          moves++;
          hinted = null;
          render();
        };
        return cell;
      }),
    ),
  );
  tabs.forEach((tab, n) => tab.setAttribute('aria-current', n === i));
  render();
}

function render() {
  const { paths, lit } = trace(grid);
  const solved = isSolved(grid, lit);
  const cells = $('cells').children;
  const width = grid[0].length;

  grid.flat().forEach((ch, n) => {
    const cell = cells[n];
    const [x, y] = [n % width, Math.floor(n / width)];
    const kind = paintCell(cell, ch, lit.has(`${x},${y}`));
    cell.classList.toggle('hint', hinted?.[0] === x && hinted?.[1] === y);
    // only mirrors and splitters are interactive, so keyboard users tab straight between them
    cell.disabled = !isRotatable(ch) || solved;
    cell.setAttribute('aria-label', `${kind}, row ${y + 1}, column ${x + 1}`);
  });

  $('beam').replaceChildren(
    ...paths.map((path) => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      line.setAttribute('points', path.join(' '));
      return line;
    }),
  );
  const targets = grid.flat().filter((ch) => ch === 'T').length;
  const count = `${moves} ${moves === 1 ? 'move' : 'moves'}`;
  $('stats').textContent = `${lit.size}/${targets} targets · ${count}`;
  if (index >= 0 && solved && !(progress[level.name] <= moves)) {
    progress = recordWin(localStorage, level.name, moves);
  }
  tabs.forEach((tab, n) => {
    const done = LEVELS[n].name in progress;
    tab.classList.toggle('done', done);
    tab.title = done ? `${LEVELS[n].name} (best: ${progress[LEVELS[n].name]})` : LEVELS[n].name;
  });
  let status = '';
  if (solved) status = index < 0 ? `Solved in ${count}!` : `Solved in ${count}! Best: ${progress[level.name]}`;
  else if (hinted) status = 'Turn the highlighted piece.';
  $('status').textContent = status;
  $('status').className = solved ? 'won' : '';
  $('hint').disabled = solved;
  $('next').disabled = !solved || index < 0 || index === LEVELS.length - 1;
}

const cellAt = ([x, y]) => $('cells').children[y * grid[0].length + x];

function loadFromHash() {
  const shared = decodeLevel(location.hash);
  if (shared) load(-1, shared);
  return Boolean(shared);
}

$('reset').onclick = () => load(index, index < 0 ? level : undefined);
$('next').onclick = () => load(index + 1);
$('hint').onclick = () => {
  hinted = hint(grid);
  render();
  if (hinted) cellAt(hinted).focus();
};
$('edit').onclick = () => {
  openEditor(level);
  showEditor(true);
};
$('ed-close').onclick = () => showEditor(false);
window.addEventListener('hashchange', loadFromHash);

if (!loadFromHash()) load(Math.max(0, LEVELS.findIndex(({ name }) => !(name in progress))));
