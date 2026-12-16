# beamfold

A browser puzzle game: turn mirrors to fold a laser beam through every target.

## Features

- [x] Beam tracing with rotatable mirrors and walls
- [x] Ten levels, each proven solvable by the test suite
- [x] Move counter, reset, keyboard play (Tab between mirrors, Enter to turn)
- [x] No dependencies, no build step
- [x] Beam splitters (the beam passes straight on and a second beam reflects off the cell)
- [x] Saved progress: best move count per level, kept in `localStorage`; the game resumes at the first unsolved level
- [ ] Solver-backed hints, level editor, shareable level links
- [ ] Sound, polish, CI and a 1.0.0 release

## Tech stack

Vanilla JavaScript (ES modules), CSS grid, SVG, and the Node.js built-in test runner.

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

## Project structure

```
index.html      page markup
style.css       styles
serve.js        small static server for local play
src/engine.js   board parsing, beam tracing (with splitters), win check
src/progress.js saved best scores
src/levels.js   level data
src/main.js     rendering and input
test/           engine and level tests
```

## License

MIT
