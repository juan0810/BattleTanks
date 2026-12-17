# T09-01 — Modelo del editor: pincel, espejo, zonas protegidas y deshacer


> **Estado**: ✅ Hecha · **Fase**: [09 — Editor de niveles](../phases/09-editor.md) · **Tipo**: contrato · **Tamaño**: S · **Issue**: —

## Objetivo

Existe `src/editor/model.ts`, sin DOM y testeable en Node, con el estado del nivel en edición: pintar sub-bloques o celdas, simetría horizontal, zonas protegidas y deshacer/rehacer por pinceladas completas. Todavía no hay escena ni conversión a `LevelData`: eso es T09-02 y T09-04.

## Depende de

- —

## Contexto mínimo

- [Fase 09](../phases/09-editor.md), sección «Modelo (`src/editor/model.ts`, sin DOM)».
- [ADR-0003](../decisions/0003-rejilla-sub-bloques.md): 13 celdas de 16 px = 26×26 sub-bloques de 8 px.
- `src/sim/map.ts` ya expone `isBaseRingSub(sx, sy)` (base de 2×2 sub-bloques y su anillo).
- `src/sim/types.ts` ya expone `GRID_SUBS`, `GRID_CELLS`, `BASE_CELL`, `PLAYER_SPAWN_CELLS`, `ENEMY_SPAWN_CELLS` y `Terrain`.
- `src/levels/format.ts` (`tilesToRows`, `levelToTiles`) se usa a partir de T09-02; aquí no se toca.

## Archivos

**Crear o modificar**:
- `src/editor/model.ts` (nuevo): modelo y pintado.
- `tests/editor.test.ts` (nuevo).

**No tocar**: `src/editor/editor.ts`, `src/input/`, `src/levels/`, `src/render/`, `src/scenes/`, los demás tests.

## Contrato

```ts
// src/editor/model.ts
import type { EnemyKind, Terrain } from '../sim/types';

export interface EditorModel {
  name: string;
  /** GRID_SUBS × GRID_SUBS valores de Terrain, por filas. */
  tiles: number[];
  wave: Record<EnemyKind, number>;
  brush: Terrain;
  /** 1 = sub-bloque de 8 px; 2 = celda de 16 px. */
  brushSize: 1 | 2;
  /** Simetría horizontal. */
  mirror: boolean;
  /** Instantáneas de `tiles` anteriores; la más antigua primero. */
  undo: number[][];
  redo: number[][];
}

export const MAX_UNDO = 50;
export const WAVE_TOTAL = 20;

/** Modelo nuevo: 26×26 vacío, oleada de 20 `basic`, pincel de ladrillo de 8 px, sin espejo. */
export function createModel(name?: string): EditorModel;

/** ¿Es (sx, sy) una de las zonas que no se pueden pintar? */
export function isProtected(sx: number, sy: number): boolean;

/** Abre una pincelada: guarda la instantánea que se apilará al cerrarla. */
export function beginStroke(model: EditorModel): void;

/** Pinta (o borra con `erase`) en el sub-bloque (sx, sy), respetando pincel, espejo y zonas protegidas. */
export function paint(model: EditorModel, sx: number, sy: number, erase?: boolean): void;

/** Cierra la pincelada. Devuelve `true` si cambió algo y apiló una entrada de deshacer. */
export function endStroke(model: EditorModel): boolean;

/** Deshace la última pincelada; `false` si no hay nada que deshacer. */
export function undo(model: EditorModel): boolean;

/** Rehace la última pincelada deshecha; `false` si no hay nada que rehacer. */
export function redo(model: EditorModel): boolean;

/** Deja el modelo como uno nuevo (`N`), conservando la referencia del objeto. */
export function resetModel(model: EditorModel, name?: string): void;
```

Comportamiento exacto:

- `createModel(name = 'NUEVO')`: `tiles` con los 676 sub-bloques a `Terrain.Empty`, `wave` = `{ basic: 20, fast: 0, rapid: 0, armored: 0 }`, `brush: Terrain.Brick`, `brushSize: 1`, `mirror: false`, `undo: []`, `redo: []`.
- **Zonas protegidas**: la base y su anillo (`isBaseRingSub`), las 2 celdas de `PLAYER_SPAWN_CELLS` y las 3 de `ENEMY_SPAWN_CELLS`. Una celda ocupa sus 2×2 sub-bloques. `isProtected` es `false` fuera del tablero.
- `beginStroke`: guarda una copia de `model.tiles` en un estado interno del módulo. Si ya había una pincelada abierta, la sustituye.
- `paint`:
  - fuera de `0..GRID_SUBS-1` en `sx` o `sy`: no hace nada (no lanza);
  - sin `beginStroke` previo: lanza `Error('Falta beginStroke')`;
  - terreno = `erase ? Terrain.Empty : model.brush`;
  - `brushSize === 1`: pinta el sub-bloque `(sx, sy)`;
  - `brushSize === 2`: pinta los 2×2 sub-bloques de la celda que contiene `(sx, sy)`, es decir, desde `(sx >> 1) * 2, (sy >> 1) * 2`;
  - con `mirror`, repite la misma pincelada en el espejo horizontal: sub-bloque `GRID_SUBS - 1 - sx` con pincel 1, o celda `GRID_CELLS - 1 - cellX` con pincel 2;
  - nunca escribe en un sub-bloque protegido; los demás del pincel sí se pintan;
  - no toca el historial.
- `endStroke`: si `tiles` es igual a la instantánea, no hace nada y devuelve `false`. Si cambió, apila la instantánea en `model.undo`, borra la más antigua cuando hay más de `MAX_UNDO`, vacía `model.redo` y devuelve `true`.
- `undo`: si `undo` está vacío devuelve `false`. Saca la última instantánea, apila la copia de los `tiles` actuales en `redo`, la restaura en `tiles` y devuelve `true`.
- `redo`: simétrico (saca de `redo`, apila en `undo`, restaura).
- `resetModel`: deja el objeto igual que `createModel(name)` en la misma referencia (`tiles` se rellena, no se reasigna la propiedad a otro array; `undo` y `redo` se vacían).

## Pasos

1. Crea `src/editor/model.ts` con el contrato, las constantes y los tipos.
2. Implementa `isProtected` reutilizando `isBaseRingSub` y las constantes de `sim/types`.
3. Implementa el pintado con pincel 1 y 2, borrado, espejo y omisión de zonas protegidas.
4. Implementa el historial por pinceladas con el límite de `MAX_UNDO`.
5. Implementa `resetModel`.
6. Escribe `tests/editor.test.ts` con los casos de abajo.

## Criterios de aceptación

- [x] `src/editor/model.ts` no importa nada de `render/`, `scenes/`, `input/`, `audio/` ni usa `document`, `window`, `localStorage`, `Date`, `performance`, `setTimeout` ni `Math.random`.
- [x] El modelo es JSON plano: `tiles` es un array de números y el resto campos simples o arrays de números.
- [x] Ninguna operación escribe en un sub-bloque de `isProtected`, aunque el pincel 2 toque varios.
- [x] Una pincelada completa produce una sola entrada de deshacer.
- [x] `npm run build` incluye el módulo sin errores de tipos.

## Tests obligatorios

`tests/editor.test.ts`:
- `createModel` deja 676 sub-bloques vacíos, `wave` `{ basic: 20, fast: 0, rapid: 0, armored: 0 }`, `brush: Terrain.Brick`, `brushSize: 1` y `mirror: false`;
- pincel 1 pinta solo el sub-bloque indicado;
- pincel 2 con `(3, 5)` pinta los sub-bloques `(2..3, 4..5)` y no toca ninguno más;
- `erase` pinta `Terrain.Empty` aunque el pincel sea otro;
- con `mirror`, pincel 1 en `(3, 5)` pinta también `(22, 5)`; pincel 2 en celda 1 pinta también la celda 11 (subs `22..23`);
- las zonas protegidas no se pintan: base `(12, 24)`, anillo `(11, 23)`, spawns de jugador `(4, 12)` en celdas (subs `8..9, 24..25`) y de enemigo `(0, 0)` (subs `0..1, 0..1`); la misma pincelada con espejo tampoco;
- fuera de rango (`-1`, `26`) no cambia nada y no lanza;
- `beginStroke` → varios `paint` → `endStroke` deja una sola entrada en `undo` y `endStroke` devuelve `true`; `undo` restaura y `undo` otra vez devuelve `false`;
- `endStroke` sin cambios devuelve `false` y no apila;
- tras 51 pinceladas con cambio, `undo.length` es `50` y la primera pincelada ya no se puede deshacer;
- `undo` → `redo` restaura; pintar después de `undo` vacía `redo`;
- `resetModel` vacía los tiles, la oleada, el historial y el nombre por defecto, conservando la referencia del objeto.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-17 — Implementada: `src/editor/model.ts` y `tests/editor.test.ts`.
