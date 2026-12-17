// src/levels/builtin/level03.ts
import { levelFromCells } from '../format';

/** Nivel 3 — «Islas». Diseño propio. */
export const level03 = levelFromCells(
  'Islas',
  [
    '.............',
    '.WWW.....WWW.',
    '.W.W.BBB.W.W.',
    '.WWW.B.B.WWW.',
    '.............',
    '..BB.WWW.BB..',
    '..B..W.W..B..',
    '..BB.WWW.BB..',
    '.............',
    '.WWW.BBB.WWW.',
    '.W.W.....W.W.',
    '.WWW.....WWW.',
    '.............',
  ],
  [
    'basic',
    'basic',
    'fast',
    'basic',
    'rapid',
    'basic',
    'fast',
    'basic',
    'armored',
    'basic',
    'fast',
    'rapid',
    'basic',
    'basic',
    'fast',
    'basic',
    'basic',
    'fast',
    'rapid',
    'armored',
  ],
);
