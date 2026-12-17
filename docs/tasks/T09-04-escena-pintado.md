# T09-04 — Escena del editor: rejilla, cursor y pintado

> **Estado**: ✅ Hecha · **Fase**: [09 — Editor de niveles](../phases/09-editor.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

El editor deja de ser una pantalla «EN CONSTRUCCION»: pinta y borra terreno con el ratón sobre el campo, muestra la rejilla, el cursor, las zonas protegidas y responde a los atajos de pincel, espejo y deshacer.

## Depende de

- `T09-01` y `T09-03` (fusionadas en `main`).

## Contexto mínimo

- [Fase 09](../phases/09-editor.md), sección «Escena (`src/editor/editor.ts`)»: disposición, ratón y atajos.
- `T09-01`: `EditorModel`, `createModel`, `beginStroke`, `paint`, `endStroke`, `undo`, `redo`, `isProtected`.
- `T09-03`: `App.mouse`, `Mouse.state()`, `Keyboard.consumeShortcut`.
- `src/render/layout.ts`: `SCREEN_W` (256), `SCREEN_H` (224), `FIELD_X` (8), `FIELD_Y` (8); `FIELD_PX` en `sim/types` (208).
- `src/editor/editor.ts` actual es un stub con `EditorScene` que vuelve al título con `Esc`.

## Archivos

**Crear o modificar**:
- `src/editor/layout.ts` (nuevo): geometría pura del editor.
- `src/editor/editor.ts`: escena.
- `tests/editor.test.ts`: casos nuevos.

**No tocar**: `src/editor/model.ts`, `src/input/`, `src/scenes/`, `src/render/`, el resto de tests.

## Contrato

```ts
// src/editor/layout.ts
/** Panel lateral del editor. */
export const PANEL_X = 220;
export const PANEL_W = 36;

/** Píxeles de pantalla → sub-bloque del campo; `null` si está fuera del campo. */
export function subAt(px: number, py: number): { sx: number; sy: number } | null;

// src/editor/editor.ts
export class EditorScene implements Scene {
  constructor(app: App, model?: EditorModel);
}
```

Comportamiento exacto:

- **Campo**: 208×208 en `(FIELD_X, FIELD_Y)`. Cada sub-bloque de 8 px se pinta con un color plano (`Terrain.Empty` negro, `Brick` rojo, `Rock` gris, `Water` azul, `Bush` verde, `Ice` blanco azulado).
- **Rejilla**: líneas de 1 px cada 8 px en `rgba(255,255,255,0.08)` y cada 16 px en `rgba(255,255,255,0.16)`.
- **Zonas protegidas**: los sub-bloques con `isProtected` se sombrean con rayado diagonal cada 4 px (`rgba(255,255,255,0.12)`), además del color del terreno.
- **Cursor**: rectángulo de 8×8 (pincel 1) o 16×16 alineado a celda (pincel 2) sobre el sub-bloque o celda bajo el ratón, solo si `subAt` no es `null` y ningún diálogo está abierto; borde blanco de 1 px.
- **Pintado**:
  - `subAt(mouse.x, mouse.y)` da el sub-bloque; si es `null` no se pinta;
  - botón izquierdo pinta con `model.brush`; botón derecho con `erase = true`;
  - al pasar de «ningún botón» a «algún botón» con el puntero dentro del campo: `beginStroke(model)` y primer `paint`;
  - mientras siga pulsado, cada tick `paint` en el sub-bloque actual (es idempotente; el historial solo se apila al cerrar);
  - al soltar los dos botones: `endStroke(model)`.
- **Atajos de teclado** (cada tick, antes que el ratón):
  - `Digit1`…`Digit6` → `brush` = `Terrain.Empty`…`Terrain.Ice`;
  - `KeyZ` → `brushSize = 1`, `KeyX` → `brushSize = 2`;
  - `KeyH` → `mirror = !mirror`;
  - `consumeShortcut('KeyZ')` → `undo(model)`; `consumeShortcut('KeyY')` → `redo(model)`;
  - `Escape` → `this.app.scenes.change(new TitleScene(this.app))`.
- La escena no usa `localStorage` ni diálogos en esta ficha; el modelo por defecto es `createModel()` si no se pasa.

## Pasos

1. Crea `src/editor/layout.ts` con `PANEL_X`, `PANEL_W` y `subAt` (`sx = Math.floor((px - FIELD_X) / SUB)`, igual para `sy`; `null` fuera de `0..GRID_SUBS-1`).
2. Sustituye el render del stub: fondo, campo con tiles, rejilla, sombreado de protegidas y cursor.
3. Implementa el estado de pincelada en `update` con `app.mouse.state()`, `beginStroke`/`paint`/`endStroke`.
4. Implementa los atajos listados.
5. Añade los tests de `subAt`.

## Criterios de aceptación

- [x] Arrastrar con el botón izquierdo pinta todos los sub-bloques por los que pasa el puntero; con el derecho borra.
- [x] Con `mirror`, la pincelada se repite en el espejo horizontal.
- [x] Las zonas protegidas se ven sombreadas y nunca cambian al pintar.
- [x] `1`–`6`, `Z`/`X`, `H`, `Ctrl+Z`/`Ctrl+Y` (y `Cmd` en macOS) funcionan.
- [x] Una pincelada (pulsar, arrastrar, soltar) es una sola entrada de deshacer.
- [x] `Esc` vuelve al título.
- [x] La escena se construye sin argumento de modelo o con un `EditorModel` existente.

## Tests obligatorios

`tests/editor.test.ts`:
- `subAt(FIELD_X, FIELD_Y)` es `{ sx: 0, sy: 0 }` y `subAt(FIELD_X + 7, FIELD_Y + 7)` también;
- `subAt(FIELD_X + 8, FIELD_Y)` es `{ sx: 1, sy: 0 }`;
- la esquina inferior derecha `subAt(FIELD_X + 207, FIELD_Y + 207)` es `{ sx: 25, sy: 25 }`;
- `subAt(FIELD_X - 1, FIELD_Y)` y `subAt(FIELD_X + 208, FIELD_Y + 100)` son `null`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-17 — Implementada: `src/editor/layout.ts` (`subAt`) y escena de pintado en `src/editor/editor.ts`, con tests en `tests/editor.test.ts`.
