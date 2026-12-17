# T09-05 — Panel lateral: paleta, pincel y espejo

> **Estado**: ✅ Hecha · **Fase**: [09 — Editor de niveles](../phases/09-editor.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

El panel lateral del editor muestra la paleta con los seis terrenos, el tamaño del pincel y el estado del espejo; hacer clic en un terreno lo selecciona como pincel.

## Depende de

- `T09-04` (fusionada en `main`).

## Contexto mínimo

- [Fase 09](../phases/09-editor.md), sección «Escena (`src/editor/editor.ts`)»: disposición con «paleta / pincel / espejo» a la derecha.
- `T09-04` dejó `EditorScene(app, model?)` y `src/editor/layout.ts` con `PANEL_X` (220) y `PANEL_W` (36).
- `src/render/font.ts`: `drawText` con fuente de 8 px por carácter.

## Archivos

**Crear o modificar**:
- `src/editor/layout.ts`: constante y `paletteAt`.
- `src/editor/editor.ts`: render y clic del panel.
- `tests/editor.test.ts`: casos nuevos.

**No tocar**: cualquier otro archivo.

## Contrato

```ts
// src/editor/layout.ts
export const PALETTE_Y = 32;
export const PALETTE_ROW_H = 14;
/** Terreno de la fila de la paleta que hay en (px, py); `null` si no hay ninguna. */
export function paletteAt(px: number, py: number): Terrain | null;
```

Comportamiento exacto:

- **Paleta**: 6 filas apiladas desde `y = PALETTE_Y`, alto `PALETTE_ROW_H`, ancho `PANEL_W` (toda la fila es zona de clic). La fila `i` (0..5) es el terreno `i` de `Terrain` (`.`, `B`, `R`, `W`, `G`, `I`). Cada fila dibuja la letra a la izquierda (`PANEL_X + 2`) y una muestra de 10×10 a la derecha (`PANEL_X + 22`); la fila del `model.brush` actual se resalta con borde amarillo `#e8c020` y la letra en amarillo.
- `paletteAt`: `py` en `[PALETTE_Y, PALETTE_Y + 6 * PALETTE_ROW_H)` y `px` en `[PANEL_X, PANEL_X + PANEL_W)` → el `Terrain` de la fila; en cualquier otro caso `null`.
- **Clic**: en `update`, si `app.mouse.consumeDown('left')` y `paletteAt(mouse.x, mouse.y)` no es `null`, `model.brush` pasa a ser ese terreno. Un clic en la paleta nunca inicia pincelada (solo se pinta si `subAt` no es `null`).
- **Indicadores** bajo la paleta (`y = PALETTE_Y + 6 * PALETTE_ROW_H + 4` = 120): `P 8` o `P 16` según `model.brushSize` y `ESP SI` / `ESP NO` según `model.mirror`, en blanco.
- Los atajos de teclado de `T09-04` siguen funcionando y actualizan la paleta.

## Pasos

1. Añade `PALETTE_Y`, `PALETTE_ROW_H` y `paletteAt` a `src/editor/layout.ts`.
2. Dibuja la paleta y los indicadores en `EditorScene.render`.
3. Procesa el clic de la paleta en `EditorScene.update`.
4. Añade los tests de `paletteAt`.

## Criterios de aceptación

- [x] Se ven los seis terrenos con su letra y muestra, y el pincel actual resaltado.
- [x] Clic en una fila cambia el pincel y el cambio se refleja al pintar en el campo.
- [x] Clic en la paleta no pinta ni ensucia el terreno.
- [x] Se ven el tamaño de pincel (`8`/`16`) y el espejo (`SI`/`NO`).

## Tests obligatorios

`tests/editor.test.ts`:
- `paletteAt(PANEL_X, PALETTE_Y)` es `Terrain.Empty`; en cada fila `i` (0..5) `paletteAt(PANEL_X + PANEL_W - 1, PALETTE_Y + i * PALETTE_ROW_H)` es el terreno `i`;
- `paletteAt(PANEL_X, PALETTE_Y - 1)` y `paletteAt(PANEL_X, PALETTE_Y + 6 * PALETTE_ROW_H)` son `null`;
- `paletteAt(PANEL_X - 1, PALETTE_Y)` y `paletteAt(PANEL_X + PANEL_W, PALETTE_Y)` son `null`;
- la frontera entre dos filas (`PALETTE_Y + PALETTE_ROW_H`) pertenece a la fila 1.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-17 — Implementada: `paletteAt` en `src/editor/layout.ts`, paleta e indicadores en `src/editor/editor.ts` y tests en `tests/editor.test.ts`.
- 2026-12-17 — Revisión de UI: panel más ancho (88 px) con nombres de terreno y muestras tramadas; campo dibujado a 6 px por sub-bloque para dejar sitio a la paleta y a la ayuda.
