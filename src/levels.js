// Every level ships scrambled; test/levels.test.js proves each one is solvable.
export const LEVELS = [
  {
    name: 'First fold',
    rows: ['..T..', '.....', '>.\\..', '.....', '.....'],
  },
  {
    name: 'Around the corner',
    rows: ['...\\.T', '......', '......', '>..\\..'],
  },
  {
    name: 'U-turn',
    rows: ['>.../.', '......', '.T.#T.', '......', './..\\.'],
  },
  {
    name: 'Switchback',
    rows: ['.......', '..\\.T/.', '.......', '..T#...', '...../T', '>.\\./..'],
  },
  {
    name: 'Knot',
    rows: ['.v....T', '..\\T/..', '......T', './..\\..', '..T....', '../...\\'],
  },
  {
    name: 'Split',
    rows: ['v....', '.....', '.....', '/.T&.', '...T\\'],
  },
  {
    name: 'Fork',
    rows: ['......', 'T&.\\..', '.T.Tv.', '.../\\.', '..%..#'],
  },
  {
    name: 'Prism',
    rows: ['..v...', '..%.TT', 'T../.#', '...T..', '..&/..', '/#....'],
  },
  {
    name: 'Hall of mirrors',
    rows: ['.T.....', '.T..#..', '.T%..#.', '&/.\\...', 'T/.&...', '.>T\\...'],
  },
  {
    name: 'Lattice',
    rows: ['T......', '...#.#.', '......#', './.\\...', 'T.T%.T/', 'TT..>.\\', '&\\&....'],
  },
];
