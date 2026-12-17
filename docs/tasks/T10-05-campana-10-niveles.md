# T10-05 — Campaña de 10 niveles y determinismo con el nivel 10

> **Estado**: ✅ Hecha · **Fase**: [10 — Contenido y pulido](../phases/10-contenido-pulido.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

La campaña incluye los 10 niveles en orden y los tests verifican su composición de oleada y el determinismo de la simulación con el nivel 10.

## Depende de

- `T10-01`, `T10-02`, `T10-03` y `T10-04` (fusionadas en `main`).

## Contexto mínimo

- [Fase 10](../phases/10-contenido-pulido.md), secciones «Campaña» y «Tests».
- `src/levels/builtin/index.ts`: hoy solo exporta `[level01]`.
- `src/levels/builtin/level01.ts` … `level10.ts` ya existen tras T10-01…T10-04.
- `tests/sim.test.ts`: `niveles incluidos` (con BFS desde T10-01) y el test de determinismo con `BUILTIN_LEVELS[0]`.
- [ADR-0002](../decisions/0002-simulacion-determinista.md): misma semilla + mismas entradas ⇒ mismo hash.

## Archivos

**Crear o modificar**:
- `src/levels/builtin/index.ts`: enlazar los 10 niveles.
- `tests/sim.test.ts`: tests nuevos.

**No tocar**: cualquier otro archivo.

## Contrato

```ts
// src/levels/builtin/index.ts
import type { LevelData } from '../format';
import { level01 } from './level01';
import { level02 } from './level02';
import { level03 } from './level03';
import { level04 } from './level04';
import { level05 } from './level05';
import { level06 } from './level06';
import { level07 } from './level07';
import { level08 } from './level08';
import { level09 } from './level09';
import { level10 } from './level10';

/** Niveles de la campaña, en orden. */
export const BUILTIN_LEVELS: LevelData[] = [
  level01,
  level02,
  level03,
  level04,
  level05,
  level06,
  level07,
  level08,
  level09,
  level10,
];
```

Comportamiento exacto:

- `BUILTIN_LEVELS` tiene 10 elementos en el orden `level01`…`level10`.
- Sus nombres en orden son: `Primer contacto`, `Muralla`, `Islas`, `Bosque`, `Fortaleza`, `Lago helado`, `Laberinto`, `Puentes`, `Acero`, `Asedio final`.
- La repetición de combate sigue siendo determinista con el nivel 10: misma semilla y mismas entradas ⇒ mismo `hashState`.

## Pasos

1. Actualiza `src/levels/builtin/index.ts` con los 10 imports y el array en orden.
2. Añade a `tests/sim.test.ts`:
   - un test que compruebe que `BUILTIN_LEVELS` tiene los 10 niveles en el orden de nombres del contrato;
   - un test que compruebe los contadores de oleada por nivel de la tabla de abajo;
   - un test de determinismo con `BUILTIN_LEVELS[9]!` (nivel 10).
3. Pasa la verificación completa (el `it.each` de niveles incluidos de T10-01 debe pasar con los 10).

## Criterios de aceptación

- [x] `BUILTIN_LEVELS` exporta los 10 niveles en orden.
- [x] El test `it.each` de `tests/sim.test.ts` pasa con los 10 niveles (suma 20, puntos libres y camino BFS).
- [x] Existe un test de determinismo con el nivel 10: dos ejecuciones con la misma semilla y 600 ticks de entradas dan el mismo hash; con otra semilla, distinto.
- [x] La tabla de contadores de oleada de los 10 niveles queda fijada en un test.
- [x] La verificación completa pasa.

## Tests obligatorios

`tests/sim.test.ts`:
- nombres de `BUILTIN_LEVELS` en orden (lista exacta del contrato);
- contadores de oleada por nivel:

  | Nivel | basic | fast | rapid | armored |
  | --- | --- | --- | --- | --- |
  | 1 | 14 | 3 | 2 | 1 |
  | 2 | 12 | 4 | 2 | 2 |
  | 3 | 10 | 5 | 3 | 2 |
  | 4 | 8 | 6 | 3 | 3 |
  | 5 | 8 | 4 | 5 | 3 |
  | 6 | 6 | 6 | 4 | 4 |
  | 7 | 6 | 5 | 5 | 4 |
  | 8 | 4 | 6 | 5 | 5 |
  | 9 | 4 | 4 | 6 | 6 |
  | 10 | 2 | 5 | 5 | 8 |

- determinismo con `BUILTIN_LEVELS[9]!`: jugador con `{ lives: START_LIVES, score: 0, weaponLevel: 0 }`, 600 ticks con entradas `{ dir: ((i >> 4) % 4) as Dir, fire: i % 7 === 0 }`; la misma semilla (p. ej. 42) da el mismo `hashState` en dos ejecuciones y con semilla 43 da uno distinto; posiciones enteras (opcional, ya cubierto para el nivel 1).

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-17 — Ficha creada.
- 2026-12-17 — Campaña enlazada con 10 niveles y tests de orden, oleadas y determinismo nivel 10.
