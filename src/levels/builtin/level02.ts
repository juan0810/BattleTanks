// src/levels/builtin/level02.ts
import { levelFromCells } from '../format';

/** Nivel 2 — «Muralla». Diseño propio. */
export const level02 = levelFromCells(
  'Muralla',
  [
    '.............',
    '..B.......B..',
    '..B.RRRRR.B..',
    '..B.......B..',
    '...B.....B...',
    '...B.....B...',
    'BBBB.BBB.BBBB',
    '.............',
    '.B.B.....B.B.',
    '.B.B.BBB.B.B.',
    '.B.B.....B.B.',
    '..R.......R..',
    '.............',
  ],
  [
    'basic',
    'basic',
    'basic',
    'fast',
    'basic',
    'basic',
    'basic',
    'fast',
    'rapid',
    'armored',
    'basic',
    'basic',
    'basic',
    'fast',
    'basic',
    'basic',
    'basic',
    'fast',
    'rapid',
    'armored',
  ],
);
