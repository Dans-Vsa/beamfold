# beamfold

[![CI](https://github.com/Dans-Vsa/beamfold/actions/workflows/ci.yml/badge.svg)](https://github.com/Dans-Vsa/beamfold/actions/workflows/ci.yml)

A browser puzzle game: turn mirrors to fold a laser beam through every target.

## Features

- [x] Beam tracing with rotatable mirrors and walls
- [x] Ten levels, each proven solvable by the test suite
- [x] Move counter, reset, keyboard play (Tab between mirrors, Enter to turn)
- [x] No dependencies, no build step
- [x] Beam splitters (the beam passes straight on and a second beam reflects off the cell)
- [x] Saved progress: best move count per level, kept in `localStorage`; the game resumes at the first unsolved level
- [x] Solver-backed hints: the solver finds the fewest turns and highlights the next piece to turn
- [x] Level editor: paint walls, targets, mirrors, splitters and the emitter on a 3x3 to 10x10 board; it refuses levels that start solved or cannot be solved
- [x] Shareable level links: a level travels in the URL hash, so a link opens it straight away
- [x] Undo (button or Ctrl+Z / Cmd+Z)
- [x] Sound effects generated with WebAudio, with a saved on/off setting
- [x] Respects reduced-motion settings and keeps keyboard focus after a win

## Tech stack

Vanilla JavaScript (ES modules), CSS grid, SVG, WebAudio, and the Node.js built-in test runner.

## Run it

Requires Node.js 22 or newer.

```sh
npm start
```

Open <http://localhost:5173>. Set the `PORT` environment variable to use another port.

## Test

```sh
npm test
```

## How to play

The triangle fires the beam. Click a mirror to flip it between `/` and `\`. Walls stop the beam.
Targets light up when the beam passes through them; light all of them to win the level.

A cell with a glowing outline is a **splitter**. It also flips when clicked, but the beam both passes straight through it and reflects off it, so you get two beams. Levels with splitters cannot be solved with a single beam.

Stuck? **Hint** highlights one piece to turn next, and **Undo** takes back the last turn along with its move.

## Make and share levels

Click **Edit** to open the editor with a copy of the current level. Pick a tile from the palette and click cells to paint it; set width and height (3 to 10). **Play** tries your level; **Copy share link** copies a URL like `http://localhost:5173/#name=My+level&rows=..T..-.....-%3E.%5C..` (rows joined by `-`). Anyone opening that link plays the level. Shared levels are checked before they load, and their scores are not saved.

## Project structure

```
index.html      page markup
style.css       styles
serve.js        small static server for local play
src/engine.js   board parsing, beam tracing (with splitters), win check
src/progress.js saved best scores
src/solver.js   brute-force solver and hints
src/share.js    level <-> URL hash encoding and validation
src/editor.js   level editor
src/paint.js    tile classes shared by board and editor
src/sound.js    sound effects and the mute setting
src/levels.js   level data
src/main.js     rendering and input
test/           engine, level, solver, share, progress and sound tests
CHANGELOG.md    release history
```

## License

MIT
