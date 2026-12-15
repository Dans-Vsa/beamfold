# beamfold

A browser puzzle game: turn mirrors to fold a laser beam through every target.

## Features

- [x] Beam tracing with rotatable mirrors and walls
- [x] Five hand-made levels, each proven solvable by the test suite
- [x] Move counter, reset, keyboard play (Tab between mirrors, Enter to turn)
- [x] No dependencies, no build step
- [ ] Beam splitters, more levels, saved progress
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

## Project structure

```
index.html      page markup
style.css       styles
serve.js        small static server for local play
src/engine.js   board parsing, beam tracing, win check
src/levels.js   level data
src/main.js     rendering and input
test/           engine and level tests
```

## License

MIT
