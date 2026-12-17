# T10-06 — Escombros al romper ladrillo y temblor de pantalla

> **Estado**: ✅ Hecha · **Fase**: [10 — Contenido y pulido](../phases/10-contenido-pulido.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Al recibir un impacto de ladrillo salen partículas de escombro que caen y se desvanecen, y la pantalla tiembla 2 px al caer la base o al usar la bomba; ambas cosas viven fuera de `sim/` y tienen lógica pura testeable.

## Depende de

- —

## Contexto mínimo

- [Fase 10](../phases/10-contenido-pulido.md), sección «Pulido visual (render, ADR-0009)»: «Escombros al romper ladrillo: 3–4 partículas de 1 px que caen y se desvanecen» y «Temblor de pantalla de 2 px al caer la base o con la bomba».
- [ADR-0009](../decisions/0009-efectos-fuera-de-sim.md): los efectos visuales viven fuera de `src/sim/` y reaccionan a `SimEvent`.
- `src/sim/types.ts`: `SimEvent` incluye `brickHit { x, y }`, `baseDestroyed` y `powerUpTaken { kind, byPlayer }`.
- `src/render/effects.ts`: `EffectsLayer` (explosiones y chispas) es el modelo de capa visual; no se toca.
- `src/scenes/gameScene.ts`: en `update()` llama a `step`, `audio.handle(events)`, `effects.handle(events)` y `effects.update()`; en `render()` dibuja `renderer.draw(ctx, this.state)` y `effects.draw(ctx, FIELD_X, FIELD_Y)`, y luego los rótulos de pausa/salida.

## Archivos

**Crear o modificar**:
- `src/render/debris.ts` (nuevo).
- `src/render/shake.ts` (nuevo).
- `src/scenes/gameScene.ts`: conectar escombros y temblor.
- `tests/debris.test.ts` (nuevo).
- `tests/shake.test.ts` (nuevo).

**No tocar**: `src/render/effects.ts`, `src/render/renderer.ts`, `src/sim/`, `tests/effects.test.ts`, cualquier otro archivo.

## Contrato

```ts
// src/render/debris.ts
import type { SimEvent } from '../sim/types';

export interface DebrisParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Ticks transcurridos desde que se creó. */
  age: number;
}

export const DEBRIS_COUNT = 4;
export const DEBRIS_LIFETIME = 24;

/**
 * Partículas de escombro (1×1 px) al romperse ladrillo. Determinista:
 * sin Math.random; las velocidades salen de una tabla fija por índice.
 */
export class DebrisLayer {
  get particles(): readonly DebrisParticle[];
  /** Cada `brickHit` crea DEBRIS_COUNT partículas en (x, y); ignora los demás eventos. */
  handle(events: readonly SimEvent[]): void;
  /** Avanza un tick: aplica gravedad, mueve y elimina por edad. */
  update(): void;
  /** Dibuja las partículas en píxeles del campo, recortando al rectángulo 208×208. */
  draw(ctx: CanvasRenderingContext2D, originX: number, originY: number): void;
  clear(): void;
}
```

```ts
// src/render/shake.ts
import type { SimEvent } from '../sim/types';

export const SHAKE_TICKS = 20;
export const SHAKE_AMPLITUDE = 2;

/** Temblor de pantalla tras caer la base o recoger la bomba. */
export class ScreenShake {
  /** Reinicia la cuenta a SHAKE_TICKS si algún evento es `baseDestroyed` o `powerUpTaken` con kind 'bomb'. */
  handle(events: readonly SimEvent[]): void;
  /** Avanza un tick: si queda temblor, baja la cuenta. */
  update(): void;
  /** Desplazamiento entero actual en píxeles; { x: 0, y: 0 } si no hay temblor. */
  offset(): { x: number; y: number };
}
```

Comportamiento exacto:

- **Escombros**:
  - `handle`: por cada evento `brickHit`, añade 4 partículas (en orden) con `x` e `y` iguales a los del evento, `age: 0`, y velocidades iniciales fijas por índice:
    `[{ vx: -1, vy: -2 }, { vx: 1, vy: -2 }, { vx: -1, vy: -1 }, { vx: 1, vy: -1 }]`.
    Ningún otro evento crea partículas (tampoco `rockHit` ni `explosion`).
  - `update`: para cada partícula (de atrás hacia delante si hace falta): `x += vx; vy += 1; y += vy; age += 1` (gravedad 1 px/tick²); si `age >= DEBRIS_LIFETIME` se elimina.
  - `draw`: recorta a `(originX, originY, 208, 208)`, pinta cada partícula como rectángulo de 1×1 px en `originX + x`, `originY + y` con color `#d07030` y `globalAlpha = Math.max(0, 1 - age / DEBRIS_LIFETIME)`; restaura `globalAlpha` al salir.
  - `clear`: vacía la lista.
- **Temblor**:
  - Al construir, la cuenta es 0 y `offset()` es `{ x: 0, y: 0 }`.
  - `handle` con al menos un evento disparador pone la cuenta a `SHAKE_TICKS` (20) (si ya estaba activo, la reinicia). Otros eventos no la tocan.
  - `update` resta 1 a la cuenta solo si es mayor que 0.
  - `offset`: con cuenta 0 devuelve `{ x: 0, y: 0 }`. Con cuenta > 0, `elapsed = SHAKE_TICKS - cuenta`, `phase = Math.floor(elapsed / 2) % 4` y devuelve, por fase, `[{ x: 2, y: 0 }, { x: -2, y: 0 }, { x: 0, y: 2 }, { x: 0, y: -2 }][phase]`. Es decir: el primer tick tras `handle` da `{ x: 2, y: 0 }`, cambia cada 2 ticks y a los 20 ticks vuelve a `{ x: 0, y: 0 }`.
- **Integración en `GameScene`**:
  - Instancia `DebrisLayer` y `ScreenShake` como campos privados.
  - Tras `step(...)`: `debris.handle(events)`, `shake.handle(events)`, y en cada tick activo avanza `effects.update()`, `debris.update()`, `shake.update()`.
  - En `render`: pinta el fondo gris (`#7c7c7c`) en toda la pantalla, aplica `ctx.translate(shake.x, shake.y)` dentro de `save`/`restore` a `renderer.draw`, `effects.draw` y `debris.draw(ctx, FIELD_X, FIELD_Y)`; los rótulos de pausa/salida se dibujan después, sin desplazamiento.

## Pasos

1. Crea `src/render/debris.ts` y `src/render/shake.ts` con los contratos exactos.
2. Conéctalos en `src/scenes/gameScene.ts`.
3. Escribe `tests/debris.test.ts` y `tests/shake.test.ts`.

## Criterios de aceptación

- [x] Cada `brickHit` crea 4 partículas de 1 px que suben y caen con gravedad y desaparecen a los 24 ticks; `rockHit`, `explosion` y demás eventos no crean escombros.
- [x] El temblor se dispara con `baseDestroyed` y con `powerUpTaken` de tipo `bomb`, dura 20 ticks con offsets de ±2 px y vuelve a `{ x: 0, y: 0 }`.
- [x] Ambos efectos viven en `src/render/` sin tocar `sim/` ni `EffectsLayer`, y no usan `Math.random`.
- [x] Los rótulos de pausa/salida no tiemblan.
- [x] La verificación completa pasa.

## Tests obligatorios

`tests/debris.test.ts`:
- `handle` con un `brickHit` en (40, 60) crea 4 partículas en (40, 60) con `age: 0` y las 4 parejas `(vx, vy)` del contrato;
- `handle` con `rockHit`, `explosion` y `shot` no crea partículas; con dos `brickHit` crea 8;
- `update` un tick mueve la primera partícula a `(39, 59)` con `vy: -1` y `age: 1`; tres ticks dan `x = 37`, `y = 60`, `vy = 1`, `age = 3`;
- a los 23 `update` sigue habiendo 4 partículas y a los 24 no queda ninguna;
- `clear()` vacía la lista.

`tests/shake.test.ts`:
- sin eventos, `offset()` es `{ x: 0, y: 0 }`;
- `baseDestroyed` activa: `offset()` es `{ x: 2, y: 0 }`; tras 2 `update` es `{ x: -2, y: 0 }`; a los 4 `update` es `{ x: 0, y: 2 }`; a los 6 es `{ x: 0, y: -2 }`; a los 8 vuelve a `{ x: 2, y: 0 }`; tras 20 `update` es `{ x: 0, y: 0 }`;
- `powerUpTaken` con `kind: 'bomb'` también lo activa; `powerUpTaken` con `kind: 'shield'`, `shot` o `explosion` no;
- un segundo disparador a mitad del temblor reinicia la cuenta a 20 (offset inicial `{ x: 2, y: 0 }`);
- tras terminar, `update` extra no deja la cuenta negativa.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-17 — Ficha creada.
- 2026-12-17 — Implementados `DebrisLayer` y `ScreenShake`, conectados en `GameScene`; tests y verificación completa en verde.
