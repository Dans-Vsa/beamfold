import { isRotatable, isSolved, parse, rotate, trace } from './engine.js';
import { openEditor } from './editor.js';
import { LEVELS } from './levels.js';
import { paintCell } from './paint.js';
import { loadProgress, recordWin } from './progress.js';
import { decodeLevel } from './share.js';
import { hint } from './solver.js';
import { loadMuted, notesFor, play, saveMuted } from './sound.js';

const $ = (id) => document.getElementById(id);

let index = 0; // -1 for a level from a shared link or the editor
let level;
let grid;
let turns; // [x, y] of every turn, for undo and the move count
let hinted = null;
let muted = loadMuted(localStorage);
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
  turns = [];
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
        cell.onclick = () => turn(x, y);
        return cell;
      }),
    ),
  );
  tabs.forEach((tab, n) => tab.setAttribute('aria-current', n === i));
  render();
}

function turn(x, y) {
  const wasLit = trace(grid).lit.size;
  if (isSolved(grid) || !rotate(grid, x, y)) return;
  turns.push([x, y]);
  hinted = null;
  render();
  const solved = isSolved(grid);
  if (!muted) play(notesFor({ solved, lit: trace(grid).lit.size, wasLit }));
  // the board is disabled after a win, which would drop keyboard focus
  if (solved) ($('next').disabled ? $('reset') : $('next')).focus();
}

function undo() {
  if (!turns.length || isSolved(grid)) return;
  const last = turns.pop();
  rotate(grid, ...last); // turning a piece twice restores it
  hinted = null;
  render();
  cellAt(last).focus();
}

function renderSound() {
  $('sound').textContent = muted ? 'Sound off' : 'Sound on';
}

function render() {
  const moves = turns.length;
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
  $('beam').classList.toggle('won', solved);
  $('undo').disabled = solved || !moves;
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
$('undo').onclick = undo;
$('sound').onclick = () => {
  muted = !muted;
  saveMuted(localStorage, muted);
  renderSound();
  if (!muted) play([523]);
};
document.addEventListener('keydown', (event) => {
  if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.key.toLowerCase() !== 'z') return;
  if ($('game').hidden) return; // leave text undo in the editor alone
  event.preventDefault();
  undo();
});
$('edit').onclick = () => {
  openEditor(level);
  showEditor(true);
};
$('ed-close').onclick = () => showEditor(false);
window.addEventListener('hashchange', loadFromHash);

renderSound();
if (!loadFromHash()) load(Math.max(0, LEVELS.findIndex(({ name }) => !(name in progress))));
