# T09-06 — Editor de la oleada

> **Estado**: ✅ Hecha · **Fase**: [09 — Editor de niveles](../phases/09-editor.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

La oleada del nivel se edita con cuatro contadores (un botón `−` y uno `+` por tipo de enemigo) que siempre suman lo mismo, en un panel superpuesto al campo.

## Depende de

- `T09-02` y `T09-05` (fusionadas en `main`).

## Contexto mínimo

- [Fase 09](../phases/09-editor.md), secciones «Modelo» (oleada) y «Escena» (disposición).
- En el lateral de 36 px no caben cuatro contadores con botones; el editor de la oleada es un panel superpuesto que se abre con `O` (decisión anotada en la fase).
- `T09-02`: `setWaveCount(model, kind, delta)`, `waveTotal(counts)`.
- `T09-05`: `EditorScene` con paleta y `src/editor/layout.ts`.

## Archivos

**Crear o modificar**:
- `src/editor/layout.ts`: `waveHit` y constantes del panel.
- `src/editor/editor.ts`: panel superpuesto y clic.
- `tests/editor.test.ts`: casos nuevos.

**No tocar**: cualquier otro archivo.

## Contrato

```ts
// src/editor/layout.ts
export interface WaveHit {
  kind: EnemyKind;
  delta: 1 | -1;
}

export const WAVE_PANEL = { x: 40, y: 68, w: 176, h: 88 } as const;

/** Botón `−`/`+` del panel de oleada que hay en (px, py); `null` si no hay ninguno. */
export function waveHit(px: number, py: number): WaveHit | null;
```

Comportamiento exacto:

- **Panel** (dibujo): rectángulo oscuro `#101010` con borde `#e8c020` en `WAVE_PANEL`, centrado sobre el campo, solo cuando `waveOpen` es `true`.
  - Cabecera `OLEADA` y a la derecha `TOTAL` con `waveTotal(model.wave)`.
  - Cuatro filas desde `y = WAVE_PANEL.y + 24`, alto 14, en el orden `basic`, `fast`, `rapid`, `armored` con las etiquetas `BASICO`, `RAPIDO`, `TIRO RAPIDO`, `BLINDADO`.
  - En cada fila: etiqueta en `x = WAVE_PANEL.x + 8`; contador centrado en `x = WAVE_PANEL.x + 96`; botón `−` de 12×12 en `x = WAVE_PANEL.x + 120`; botón `+` de 12×12 en `x = WAVE_PANEL.x + 140`. Contador a 0 se dibuja en rojo.
- `waveHit`: para cada fila `i` (`kind` en ese orden) y cada botón, su rectángulo es `{ x: WAVE_PANEL.x + 120 | 140, y: WAVE_PANEL.y + 24 + i * 14, w: 12, h: 12 }`; devuelve `{ kind, delta: -1 | 1 }` si `(px, py)` cae dentro, `null` si no.
- **Apertura**: `KeyO` alterna `waveOpen`. Con el panel abierto, `Escape` lo cierra (no sale al título); el resto del teclado de la escena sigue activo salvo `Escape`, y el clic en la rejilla no pinta mientras el panel esté abierto.
- **Clic**: con el panel abierto, `consumeDown('left')` en un `waveHit` no nulo llama a `setWaveCount(model, kind, delta)` (si devuelve `false` no cambia nada, sin mensaje).
- Al cerrar con `O` o `Escape` se vuelve a la edición normal.

## Pasos

1. Añade a `src/editor/layout.ts` el tipo `WaveHit`, `WAVE_PANEL` y `waveHit`.
2. Añade el estado `waveOpen` y el render del panel a `EditorScene`.
3. Conecta `KeyO`, `Escape` (cierra antes de salir) y el clic en los botones.
4. Añade los tests de `waveHit`.

## Criterios de aceptación

- [x] `O` abre y cierra el panel; `Escape` con el panel abierto solo lo cierra.
- [x] Se ven los cuatro contadores, su etiqueta, el total y los botones `−`/`+`.
- [x] Pulsar `+`/`−` cambia los contadores manteniendo la suma; bajar de 0 o pasar del total no cambia nada.
- [x] Con el panel abierto no se pinta en el campo.

## Tests obligatorios

`tests/editor.test.ts`:
- el `+` de la fila 0 devuelve `{ kind: 'basic', delta: 1 }` y el `−` `{ kind: 'basic', delta: -1 }`;
- las filas 1, 2 y 3 devuelven `'fast'`, `'rapid'` y `'armored'` en sus dos botones;
- el centro de un botón (`+6`, `+6` en píxeles) devuelve el mismo resultado, igual que su esquina superior izquierda y la inferior derecha (`+11`, `+11`);
- un píxel entre el botón `−` y el `+`, o fuera de `WAVE_PANEL`, devuelve `null`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-17 — Implementado: `waveHit` y `WAVE_PANEL` en `src/editor/layout.ts`, panel de oleada en `src/editor/editor.ts` y tests en `tests/editor.test.ts`.
