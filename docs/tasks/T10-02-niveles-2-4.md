# T10-02 — Niveles 2–4: Muralla, Islas, Bosque

> **Estado**: ✅ Hecha · **Fase**: [10 — Contenido y pulido](../phases/10-contenido-pulido.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Existen los archivos de los niveles 2, 3 y 4 de la campaña con el diseño y la oleada exactos de esta ficha.

## Depende de

- —

## Contexto mínimo

- [Fase 10](../phases/10-contenido-pulido.md), sección «Campaña», tabla de niveles: Muralla (12/4/2/2), Islas (10/5/3/2) y Bosque (8/6/3/3) (básico / rápido / disparo rápido / blindado).
- `src/levels/format.ts`: `levelFromCells(name, cellRows, wave)` espera 13 filas de 13 caracteres (un carácter por celda: `.` vacío, `B` ladrillo, `R` roca, `W` agua, `G` arbustos, `I` hielo) y expande cada celda a 2×2 sub-bloques.
- `src/levels/builtin/level01.ts` es el modelo de estilo.
- El anillo de la base lo añade el juego al crear la partida; en los niveles las celdas protegidas (puntos de aparición y zona de la base/anillo) van con `.`.
- `src/levels/builtin/index.ts` **no se toca en esta ficha**; los niveles se enlazan en T10-05.

## Archivos

**Crear o modificar**:
- `src/levels/builtin/level02.ts` (nuevo).
- `src/levels/builtin/level03.ts` (nuevo).
- `src/levels/builtin/level04.ts` (nuevo).

**No tocar**: `src/levels/builtin/index.ts`, `src/levels/format.ts`, `tests/`, cualquier otro archivo.

## Contrato

Exactamente estos archivos (con los mismos nombres de export y contenido; Prettier puede reformatear el formato pero no los datos):

```ts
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
```

```ts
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
```

```ts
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
```

## Pasos

1. Crea `level02.ts`, `level03.ts` y `level04.ts` con el contenido exacto.
2. Pasa la verificación completa.

## Criterios de aceptación

- [x] Los tres archivos existen con los nombres `level02`, `level03`, `level04`, los nombres de nivel `Muralla`, `Islas`, `Bosque`, las 13 filas exactas y las oleadas exactas de 20 enemigos.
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
- 2026-12-17 — Implementados `level02`-`level04` (Muralla, Islas, Bosque) con oleadas exactas; verificación completa en verde.
