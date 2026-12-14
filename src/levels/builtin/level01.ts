import { levelFromCells } from '../format';

/** Nivel 1 — «Primer contacto». Diseño propio. */
export const level01 = levelFromCells(
  'Primer contacto',
  [
    '.............',
    '.B.B.R.R.B.B.',
    '.B.B.....B.B.',
    '.B.BGGBGGB.B.',
    '....GG.GG....',
    'WW.B..R..B.WW',
    'R..BB.B.BB..R',
    '..GG.....GG..',
    '.B.B.III.B.B.',
    '.B.B.BBB.B.B.',
    '.B.........B.',
    '.B.B.....B.B.',
    '.............',
  ],
  [
    'basic', 'basic', 'basic', 'basic', 'fast',
    'basic', 'basic', 'basic', 'fast', 'basic',
    'basic', 'rapid', 'basic', 'basic', 'fast',
    'basic', 'rapid', 'basic', 'basic', 'armored',
  ],
);
