import { isRotatable, isSolved, parse, rotate, trace } from './engine.js';
import { LEVELS } from './levels.js';
import { loadProgress, recordWin } from './progress.js';

const $ = (id) => document.getElementById(id);
const TURN = { '>': '0deg', v: '90deg', '<': '180deg', '^': '270deg' };

let index = 0;
let grid;
let moves;
let progress = loadProgress(localStorage);

const tabs = LEVELS.map(({ name }, i) => {
  const tab = document.createElement('button');
  tab.textContent = i + 1;
  tab.title = name;
  tab.onclick = () => load(i);
  $('levels').append(tab);
  return tab;
});

function load(i) {
  index = i;
  grid = parse(LEVELS[i].rows);
  moves = 0;
  const [width, height] = [grid[0].length, grid.length];
  $('name').textContent = LEVELS[i].name;
  $('cells').style.gridTemplateColumns = `repeat(${width}, 1fr)`;
  $('beam').setAttribute('viewBox', `-0.5 -0.5 ${width} ${height}`);
  $('cells').replaceChildren(
    ...grid.flatMap((row, y) =>
      row.map((_, x) => {
        const cell = document.createElement('button');
        cell.onclick = () => {
          if (isSolved(grid) || !rotate(grid, x, y)) return;
          moves++;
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

  grid.flat().forEach((ch, n) => {
    const cell = cells[n];
    const [x, y] = [n % grid[0].length, Math.floor(n / grid[0].length)];
    let kind = 'empty';
    if (isRotatable(ch)) {
      kind = ch === '/' || ch === '%' ? 'mirror' : 'mirror back';
      if (ch === '%' || ch === '&') kind += ' splitter';
    }
    else if (ch === 'T') kind = lit.has(`${x},${y}`) ? 'target lit' : 'target';
    else if (ch === '#') kind = 'wall';
    else if (TURN[ch]) {
      kind = 'emitter';
      cell.style.setProperty('--turn', TURN[ch]);
    }
    cell.className = `cell ${kind}`;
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
  if (solved && !(progress[LEVELS[index].name] <= moves)) {
    progress = recordWin(localStorage, LEVELS[index].name, moves);
  }
  const best = progress[LEVELS[index].name];
  tabs.forEach((tab, n) => {
    const done = LEVELS[n].name in progress;
    tab.classList.toggle('done', done);
    tab.title = done ? `${LEVELS[n].name} (best: ${progress[LEVELS[n].name]})` : LEVELS[n].name;
  });
  $('status').textContent = solved ? `Solved in ${count}! Best: ${best}` : '';
  $('status').className = solved ? 'won' : '';
  $('next').disabled = !solved || index === LEVELS.length - 1;
}

$('reset').onclick = () => load(index);
$('next').onclick = () => load(index + 1);
load(Math.max(0, LEVELS.findIndex(({ name }) => !(name in progress))));
