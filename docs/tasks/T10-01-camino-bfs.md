# T10-01 — Camino jugable (BFS) en los niveles

> **Estado**: ✅ Hecha · **Fase**: [10 — Contenido y pulido](../phases/10-contenido-pulido.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

`sim/map.ts` sabe qué celdas son transitables para un tanque sin destruir terreno y resuelve con un BFS si cada punto de aparición enemigo tiene camino hasta el anillo de la base; el test de niveles incluidos lo comprueba para todos los niveles.

## Depende de

- —

## Contexto mínimo

- [Fase 10](../phases/10-contenido-pulido.md), sección «Campaña»: «que exista un camino terrestre (sin contar ladrillo) desde cada punto de aparición hasta el anillo de la base, comprobado con un BFS sobre la rejilla».
- [ADR-0003](../decisions/0003-rejilla-sub-bloques.md): campo de 13×13 celdas con 26×26 sub-bloques de 8 px.
- `src/sim/types.ts`: `BASE_CELL = { x: 6, y: 12 }`, `ENEMY_SPAWN_CELLS` (0,0), (6,0), (12,0), `Terrain`.
- `src/sim/map.ts`: `createMap`, `fortifyBase`, `getTile`, `blocksTank`.
- «Sin contar ladrillo» significa que el BFS **no** atraviesa ladrillo: el camino debe existir con terreno que un tanque puede pisar sin romper nada (vacío, arbustos o hielo). Roca y agua también bloquean.
- `tests/sim.test.ts` ya tiene el test `it.each` de «niveles incluidos» que comprueba puntos de aparición libres y longitud de oleada.

## Archivos

**Crear o modificar**:
- `src/sim/map.ts`: contrato nuevo.
- `tests/sim.test.ts`: tests nuevos y ampliación del `it.each` de niveles incluidos.

**No tocar**: cualquier otro archivo (`sim/types.ts`, `levels/`, `render/`, `scenes/`…).

## Contrato

```ts
// src/sim/map.ts
export interface CellPos {
  x: number;
  y: number;
}

/** Celdas exteriores (13×13) ortogonalmente adyacentes al anillo de la base. */
export const BASE_APPROACH_CELLS: readonly CellPos[];

/** ¿La celda (cx, cy) está dentro del tablero y sus 4 sub-bloques dejan pasar a un tanque? */
export function isOpenCell(map: TileMap, cx: number, cy: number): boolean;

/** ¿Hay camino 4-direccional por celdas abiertas desde `from` hasta alguna de `goals`? */
export function hasOpenPath(map: TileMap, from: CellPos, goals: readonly CellPos[]): boolean;
```

Comportamiento exacto:

- `BASE_APPROACH_CELLS` es exactamente, en este orden:
  `{ x: 5, y: 10 }, { x: 6, y: 10 }, { x: 7, y: 10 }, { x: 4, y: 11 }, { x: 8, y: 11 }, { x: 4, y: 12 }, { x: 8, y: 12 }`.
  Son las celdas de fuera del campo de la base (base en (6,12) y anillo en (5,11), (6,11), (7,11), (5,12), (7,12)) que tocan el anillo por un lado.
- `isOpenCell(map, cx, cy)`:
  - `false` si `cx` o `cy` está fuera de `0..GRID_CELLS-1`;
  - si no, `true` solo si los 4 sub-bloques de la celda (`2*cx..2*cx+1`, `2*cy..2*cy+1`) cumplen `!blocksTank(getTile(map, sx, sy))`. Es decir, pasan vacío, arbustos e hielo; bloquean ladrillo, roca y agua. Un solo sub-bloque que bloquee invalida la celda.
- `hasOpenPath`:
  - BFS desde `from` por vecinos arriba/abajo/izquierda/derecha (sin diagonales), visitando solo celdas con `isOpenCell`;
  - devuelve `true` si alguna celda alcanzada (incluida `from`) está en `goals`; `false` si no;
  - si `from` no es una celda abierta o `goals` está vacío, devuelve `false`;
  - no muta `map`, sin RNG ni estado global.

## Pasos

1. Añade `CellPos`, `BASE_APPROACH_CELLS`, `isOpenCell` y `hasOpenPath` a `src/sim/map.ts`.
2. En `tests/sim.test.ts`, amplía el `it.each` de «niveles incluidos»: después de comprobar los puntos libres, llama a `fortifyBase(map, Terrain.Brick)` y exige `hasOpenPath(map, cell, BASE_APPROACH_CELLS) === true` para cada celda de `ENEMY_SPAWN_CELLS`.
3. Añade los tests unitarios del helper (describe nuevo, p. ej. «camino jugable (BFS)»).

## Criterios de aceptación

- [x] `isOpenCell` acepta vacío, arbustos e hielo y rechaza ladrillo, roca, agua, celdas fuera del tablero y celdas con un solo sub-bloque bloqueado.
- [x] `hasOpenPath` es 4-direccional, sin diagonales y no muta el mapa.
- [x] `BASE_APPROACH_CELLS` tiene exactamente las 7 celdas del contrato.
- [x] El test de niveles incluidos comprueba el camino BFS desde los 3 puntos de aparición enemigos hasta el anillo con el anillo ya fortificado como ladrillo.
- [x] `tests/sim.test.ts` existente sigue pasando y la verificación completa está en verde.

## Tests obligatorios

`tests/sim.test.ts` (describe «camino jugable (BFS)» o similar):
- en un mapa vacío, `isOpenCell` es `true` en (0,0) y (12,12) y `false` en (-1,0) y (13,0);
- `isOpenCell` es `true` con arbustos o hielo en los 4 sub-bloques de la celda;
- `isOpenCell` es `false` si cualquiera de los 4 sub-bloques es ladrillo, roca o agua (prueba al menos uno por bloqueo y un solo sub-bloque bloqueado);
- `hasOpenPath` en mapa vacío de (0,0) a `[{ x: 6, y: 10 }]` es `true`; a `[]` es `false`; desde una celda bloqueada es `false`;
- un muro completo de ladrillo en una fila bloquea el camino (`false`); el mismo muro con un hueco de una celda deja pasar (`true`);
- una diagonal entre dos celdas abiertas sin paso ortogonal no comunica (`false`);
- `BASE_APPROACH_CELLS` es exactamente la lista del contrato;
- el `it.each` de niveles incluidos sigue comprobando oleada de 20 y puntos libres, y añade el BFS de `ENEMY_SPAWN_CELLS` a `BASE_APPROACH_CELLS` (con `fortifyBase(map, Terrain.Brick)`).

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-17 — Ficha creada.
- 2026-12-17 — Implementado `CellPos`, `BASE_APPROACH_CELLS`, `isOpenCell` y `hasOpenPath` en `sim/map.ts`; añadidos los tests BFS y ampliado el test de niveles incluidos. Verificación completa en verde.
