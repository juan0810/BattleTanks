# T10-04 — Niveles 8–10: Puentes, Acero, Asedio final

> **Estado**: ✅ Hecha · **Fase**: [10 — Contenido y pulido](../phases/10-contenido-pulido.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Existen los archivos de los niveles 8, 9 y 10 de la campaña con el diseño y la oleada exactos de esta ficha.

## Depende de

- —

## Contexto mínimo

- [Fase 10](../phases/10-contenido-pulido.md), sección «Campaña», tabla de niveles: Puentes (4/6/5/5), Acero (4/4/6/6) y Asedio final (2/5/5/8) (básico / rápido / disparo rápido / blindado).
- `src/levels/format.ts`: `levelFromCells(name, cellRows, wave)` espera 13 filas de 13 caracteres (un carácter por celda: `.` vacío, `B` ladrillo, `R` roca, `W` agua, `G` arbustos, `I` hielo) y expande cada celda a 2×2 sub-bloques.
- `src/levels/builtin/level01.ts` es el modelo de estilo.
- El anillo de la base lo añade el juego al crear la partida; en los niveles las celdas protegidas (puntos de aparición y zona de la base/anillo) van con `.`.
- `src/levels/builtin/index.ts` **no se toca en esta ficha**; los niveles se enlazan en T10-05.

## Archivos

**Crear o modificar**:
- `src/levels/builtin/level08.ts` (nuevo).
- `src/levels/builtin/level09.ts` (nuevo).
- `src/levels/builtin/level10.ts` (nuevo).

**No tocar**: `src/levels/builtin/index.ts`, `src/levels/format.ts`, `tests/`, cualquier otro archivo.

## Contrato

Exactamente estos archivos (con los mismos nombres de export y contenido; Prettier puede reformatear el formato pero no los datos):

```ts
// src/levels/builtin/level08.ts
import { levelFromCells } from '../format';

/** Nivel 8 — «Puentes». Diseño propio. */
export const level08 = levelFromCells(
  'Puentes',
  [
    '.............',
    '..B.......B..',
    '..B.G.G.G.B..',
    '.WWWWW.WWWWW.',
    '...B.....B...',
    '.B.B.BBB.B.B.',
    '.B.B.....B.B.',
    '...B.....B...',
    'WW.WWW.WWW.WW',
    '.G.G.....G.G.',
    '.G.G.BBB.G.G.',
    '.G.G.....G.G.',
    '.............',
  ],
  [
    'fast',
    'rapid',
    'armored',
    'basic',
    'fast',
    'rapid',
    'armored',
    'basic',
    'fast',
    'rapid',
    'armored',
    'fast',
    'basic',
    'rapid',
    'armored',
    'fast',
    'basic',
    'fast',
    'rapid',
    'armored',
  ],
);
```

```ts
// src/levels/builtin/level09.ts
import { levelFromCells } from '../format';

/** Nivel 9 — «Acero». Diseño propio. */
export const level09 = levelFromCells(
  'Acero',
  [
    '.............',
    '.RRR.RRR.RRR.',
    '.R.........R.',
    '.R.RR.R.RR.R.',
    '.R.R..R..R.R.',
    '....R...R....',
    'RR..R.B.R..RR',
    '....R...R....',
    '.R.R..R..R.R.',
    '.R.RR...RR.R.',
    '.R.........R.',
    '.RRR.....RRR.',
    '.............',
  ],
  [
    'rapid',
    'armored',
    'basic',
    'fast',
    'rapid',
    'armored',
    'basic',
    'fast',
    'rapid',
    'armored',
    'rapid',
    'armored',
    'basic',
    'fast',
    'rapid',
    'armored',
    'basic',
    'fast',
    'rapid',
    'armored',
  ],
);
```

```ts
// src/levels/builtin/level10.ts
import { levelFromCells } from '../format';

/** Nivel 10 — «Asedio final». Diseño propio. */
export const level10 = levelFromCells(
  'Asedio final',
  [
    '.............',
    '.R.B.WWW.B.R.',
    '.R.B.III.B.R.',
    '.R...I.I...R.',
    '...BB.R.BB...',
    '.WW.B...B.WW.',
    '.WW..GGG..WW.',
    '.WW..B.B..WW.',
    '...RR...RR...',
    '.G.BBIIIBB.G.',
    '..R.......R..',
    '..BB.....BB..',
    '.............',
  ],
  [
    'armored',
    'fast',
    'rapid',
    'armored',
    'armored',
    'fast',
    'rapid',
    'basic',
    'armored',
    'fast',
    'rapid',
    'armored',
    'armored',
    'fast',
    'rapid',
    'armored',
    'basic',
    'fast',
    'rapid',
    'armored',
  ],
);
```

## Pasos

1. Crea `level08.ts`, `level09.ts` y `level10.ts` con el contenido exacto.
2. Pasa la verificación completa.

## Criterios de aceptación

- [x] Los tres archivos existen con los nombres `level08`, `level09`, `level10`, los nombres de nivel `Puentes`, `Acero`, `Asedio final`, las 13 filas exactas y las oleadas exactas de 20 enemigos.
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
- 2026-12-17 — Creados `level08.ts`, `level09.ts`, `level10.ts` con los datos exactos de la ficha. Verificación completa en verde.
