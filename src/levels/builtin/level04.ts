// src/levels/builtin/level04.ts
import { levelFromCells } from '../format';

/** Nivel 4 — «Bosque». Diseño propio. */
export const level04 = levelFromCells(
  'Bosque',
  [
    '.............',
    '.GGG.....GGG.',
    '.G.G.BBB.G.G.',
    '.GGG.B.B.GGG.',
    '....B...B....',
    '.GG.B...B.GG.',
    '.GGG.....GGG.',
    '.GG.B.B.B.GG.',
    '....B...B....',
    '.GGG.BBB.GGG.',
    '.G.G.....G.G.',
    '.GGG.....GGG.',
    '.............',
  ],
  [
    'basic',
    'fast',
    'basic',
    'fast',
    'rapid',
    'armored',
    'basic',
    'basic',
    'fast',
    'basic',
    'fast',
    'rapid',
    'armored',
    'basic',
    'fast',
    'basic',
    'basic',
    'fast',
    'rapid',
    'armored',
  ],
);
