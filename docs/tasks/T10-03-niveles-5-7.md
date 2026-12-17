# T10-03 — Niveles 5–7: Fortaleza, Lago helado, Laberinto

> **Estado**: ✅ Hecha · **Fase**: [10 — Contenido y pulido](../phases/10-contenido-pulido.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Existen los archivos de los niveles 5, 6 y 7 de la campaña con el diseño y la oleada exactos de esta ficha.

## Depende de

- —

## Contexto mínimo

- [Fase 10](../phases/10-contenido-pulido.md), sección «Campaña», tabla de niveles: Fortaleza (8/4/5/3), Lago helado (6/6/4/4) y Laberinto (6/5/5/4) (básico / rápido / disparo rápido / blindado).
- `src/levels/format.ts`: `levelFromCells(name, cellRows, wave)` espera 13 filas de 13 caracteres (un carácter por celda: `.` vacío, `B` ladrillo, `R` roca, `W` agua, `G` arbustos, `I` hielo) y expande cada celda a 2×2 sub-bloques.
- `src/levels/builtin/level01.ts` es el modelo de estilo.
- El anillo de la base lo añade el juego al crear la partida; en los niveles las celdas protegidas (puntos de aparición y zona de la base/anillo) van con `.`.
- `src/levels/builtin/index.ts` **no se toca en esta ficha**; los niveles se enlazan en T10-05.

## Archivos

**Crear o modificar**:
- `src/levels/builtin/level05.ts` (nuevo).
- `src/levels/builtin/level06.ts` (nuevo).
- `src/levels/builtin/level07.ts` (nuevo).

**No tocar**: `src/levels/builtin/index.ts`, `src/levels/format.ts`, `tests/`, cualquier otro archivo.

## Contrato

Exactamente estos archivos (con los mismos nombres de export y contenido; Prettier puede reformatear el formato pero no los datos):

```ts
// src/levels/builtin/level05.ts
import { levelFromCells } from '../format';

/** Nivel 5 — «Fortaleza». Diseño propio. */
export const level05 = levelFromCells(
  'Fortaleza',
  [
    '.............',
    '...RR...RR...',
    '..R..BBB..R..',
    '.R..B...B..R.',
    '.R.B.....B.R.',
    '...B.....B...',
    'RR.B.....B.RR',
    '...B.....B...',
    '.R.B.....B.R.',
    '.R..B...B..R.',
    '..R..BBB..R..',
    '...RR.....RR.',
    '.............',
  ],
  [
    'basic',
    'rapid',
    'basic',
    'fast',
    'armored',
    'basic',
    'rapid',
    'basic',
    'fast',
    'rapid',
    'basic',
    'armored',
    'basic',
    'fast',
    'rapid',
    'basic',
    'basic',
    'fast',
    'rapid',
    'armored',
  ],
);
```

```ts
// src/levels/builtin/level06.ts
import { levelFromCells } from '../format';

/** Nivel 6 — «Lago helado». Diseño propio. */
export const level06 = levelFromCells(
  'Lago helado',
  [
    '.............',
    '.III.....III.',
    '.I.I.RRR.I.I.',
    '.III.R.R.III.',
    '.....R.R.....',
    '.WW..R.R..WW.',
    '.WW..I.I..WW.',
    '.WW..I.I..WW.',
    '.....I.I.....',
    '.III.III.III.',
    '.I.I.....I.I.',
    '.III.....III.',
    '.............',
  ],
  [
    'basic',
    'fast',
    'rapid',
    'armored',
    'basic',
    'fast',
    'basic',
    'fast',
    'rapid',
    'armored',
    'basic',
    'fast',
    'rapid',
    'armored',
    'basic',
    'fast',
    'basic',
    'fast',
    'rapid',
    'armored',
  ],
);
```

```ts
// src/levels/builtin/level07.ts
import { levelFromCells } from '../format';

/** Nivel 7 — «Laberinto». Diseño propio. */
export const level07 = levelFromCells(
  'Laberinto',
  [
    '.............',
    '.BBB.BBB.BBB.',
    '.B.........B.',
    '.B.BB.B.BB.B.',
    '....B.B.B....',
    '.BB.B...B.BB.',
    '....B.B.B....',
    '.BB.B...B.BB.',
    '....B.B.B....',
    '.B.BB.B.BB.B.',
    '.B.........B.',
    '.BBB.....BBB.',
    '.............',
  ],
  [
    'basic',
    'fast',
    'rapid',
    'armored',
    'basic',
    'fast',
    'rapid',
    'basic',
    'armored',
    'fast',
    'rapid',
    'basic',
    'armored',
    'fast',
    'rapid',
    'basic',
    'basic',
    'fast',
    'rapid',
    'armored',
  ],
);
```

## Pasos

1. Crea `level05.ts`, `level06.ts` y `level07.ts` con el contenido exacto.
2. Pasa la verificación completa.

## Criterios de aceptación

- [x] Los tres archivos existen con los nombres `level05`, `level06`, `level07`, los nombres de nivel `Fortaleza`, `Lago helado`, `Laberinto`, las 13 filas exactas y las oleadas exactas de 20 enemigos.
- [x] No se modifica ningún otro archivo.
- [x] La verificación completa pasa.

## Tests obligatorios

No hay tests nuevos en esta ficha: los niveles son datos y los cubren `tests/sim.test.ts` (jugabilidad, BFS y oleada de 20) al enlazarlos en T10-05.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-17 — Ficha creada.
- 2026-12-17 — Añadidos `level05.ts`, `level06.ts` y `level07.ts` con los diseños y oleadas exactos de la ficha.
