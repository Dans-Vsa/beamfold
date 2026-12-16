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
    rows: ['..../', '..v..', '..T..', '../T.', '...%.'],
  },
  {
    name: 'Fork',
    rows: ['.....T', '../..T', '..v#..', '..\\T.&', '....\\.'],
  },
  {
    name: 'Prism',
    rows: ['T..#.\\', '...T..', '&TT&.#', './>\\..', '......', '......'],
  },
  {
    name: 'Hall of mirrors',
    rows: ['.......', 'T../...', 'T....v.', '/.&.TT\\', '#&.....', '..T.#&/'],
  },
  {
    name: 'Lattice',
    rows: ['...#.\\.', '..T..\\T', '..%..T&', '..T#...', '..T....', '#..\\\\..', '.>&/T..'],
  },
];
