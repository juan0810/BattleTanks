# T04-06 — `EffectsLayer`: explosiones y chispas

> **Estado**: ✅ Hecha · **Fase**: [04 — Disparos y destrucción](../phases/04-disparos.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Los eventos `explosion`, `brickHit` y `rockHit` generan animaciones de explosión y chispa. Las crea una capa de efectos que vive fuera de la simulación y que `GameScene` alimenta.

## Depende de

- `T01-02` y `T01-03` (fusionadas). No depende de las demás T04: los eventos ya existen en `SimEvent`. Puede ir en paralelo con todas.

## Contexto mínimo

- [ADR-0009](../decisions/0009-efectos-fuera-de-sim.md): efectos fuera de la simulación.
- [Fase 04 → Efectos visuales](../phases/04-disparos.md#efectos-visuales-adr-0009).
- `src/scenes/gameScene.ts` y `src/render/layout.ts` (`FIELD_X`, `FIELD_Y`).

## Archivos

**Crear o modificar**:
- `src/render/effects.ts` (nuevo).
- `src/scenes/gameScene.ts`: crear la capa y reenviarle los eventos.
- `tests/effects.test.ts` (nuevo).

**No tocar**: `sim/`, `renderer.ts`, `sprites.ts`, `app.ts`.

## Contrato

```ts
// render/effects.ts
import type { SimEvent } from '../sim/types';

export type EffectKind = 'smallExplosion' | 'bigExplosion' | 'spark';

export interface Effect {
  kind: EffectKind;
  /** Centro, en píxeles del campo. */
  x: number;
  y: number;
  /** Ticks transcurridos desde que se creó. */
  age: number;
}

/** Ticks por fotograma de animación. */
export const EFFECT_FRAME_TICKS = 4;
/** Número de fotogramas de cada efecto. */
export const EFFECT_FRAMES: Record<EffectKind, number> = { smallExplosion: 3, bigExplosion: 5, spark: 2 };

export class EffectsLayer {
  /** Efectos activos, en orden de creación. Solo lectura desde fuera. */
  get effects(): readonly Effect[];
  /** explosion → small/bigExplosion según `big`; brickHit/rockHit → spark. Ignora los demás eventos. */
  handle(events: readonly SimEvent[]): void;
  /** Avanza un tick: age++ y elimina los que llegan a EFFECT_FRAMES[kind] * EFFECT_FRAME_TICKS. */
  update(): void;
  /** Pinta los efectos activos sin avanzarlos, recortando al rectángulo del campo. */
  draw(ctx: CanvasRenderingContext2D, originX: number, originY: number): void;
  clear(): void;
}
```

`update()` se llama una vez por tick de simulación, no por fotograma de pantalla, para que la duración sea la misma a cualquier tasa de refresco.

### Dibujo (procedural, [ADR-0004](../decisions/0004-contenido-original-procedural.md))

- Fotograma actual: `f = floor(age / EFFECT_FRAME_TICKS)`. Total de fotogramas: `n = EFFECT_FRAMES[kind]`.
- **Explosiones**: radio máximo `R` de 8 (pequeña) o 16 (grande). Radio del fotograma: `r = ceil(R * (f + 1) / n)`. Círculos concéntricos rellenos, de fuera hacia dentro: `r` en `#c02000`, `0.75·r` en `#f07000`, `0.5·r` en `#f8d000` y `0.25·r` en `#ffffff`.
- **Chispa**: con `f = 0`, un cuadrado blanco de 4×4 centrado; con `f = 1`, un cuadrado `#f8d000` de 2×2 centrado.
- Antes de pintar: `ctx.save()` y un recorte al rectángulo `(originX, originY, FIELD_PX, FIELD_PX)`. Al terminar, `ctx.restore()`.

### `GameScene`

- Campo `private readonly effects = new EffectsLayer();`.
- En `update()`, después de `step`: `audio.handle(events)`, luego `this.effects.handle(events)` y luego `this.effects.update()`.
- En `render()`, después de `renderer.draw`: `this.effects.draw(ctx, FIELD_X, FIELD_Y)`.

## Pasos

1. Crear `effects.ts` con el contrato. Sin `Math.random`: no hace falta.
2. Conectarlo en `GameScene` y actualizar el comentario de la clase.
3. Tests.

## Criterios de aceptación

- [x] `effects.ts` no accede al DOM al importarse: los tests en Node lo importan sin errores.
- [ ] Con `npm run dev` y la fase 04 completa, se ven las explosiones y las chispas (lo comprueba quien revisa).

## Tests obligatorios

`tests/effects.test.ts` (sin canvas, solo lógica):
- `explosion` con `big: true` crea `bigExplosion` en `(x, y)`; con `big: false`, `smallExplosion`;
- `brickHit` y `rockHit` crean `spark`; `shot` no crea nada;
- `spark` desaparece exactamente tras 8 llamadas a `update()`, `smallExplosion` tras 12 y `bigExplosion` tras 20;
- `clear()` vacía la lista.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Registro de cambios

- 2026-12-14 — Ficha creada.
- 2026-12-15 — Implementado `EffectsLayer`, conectado en `GameScene` y añadidos tests.
