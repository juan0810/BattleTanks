# T05-06 — Estrella de aparición y HUD de enemigos y vidas

> **Estado**: ✅ Hecha · **Fase**: [05 — Enemigos e IA](../phases/05-enemigos.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: #34

## Objetivo

Las apariciones en curso (`state.spawns`) se ven como una estrella que crece y encoge. El HUD muestra un icono por enemigo pendiente y las vidas de reserva.

## Depende de

- `T05-05` (fusionada): comparte `sprites.ts` y `renderer.ts`.

## Contexto mínimo

- [Fase 05 → Render](../phases/05-enemigos.md#render) y la pregunta resuelta *Contador de vidas*.
- `Spawn` y `state.spawns` en `sim/types.ts`. `HUD_X` y `FIELD_Y` en `render/layout.ts`.

## Archivos

**Crear o modificar**:
- `src/render/sprites.ts`: sprites `spawnStar` y `enemyIcon`.
- `src/render/renderer.ts`: dibujar `state.spawns`.
- `src/render/hud.ts`: iconos de enemigos y vidas de reserva, con su lógica exportada.
- `tests/hud.test.ts` (nuevo).

**No tocar**: `sim/`, `tankLook.ts`, `effects.ts`, `font.ts`, `layout.ts`, `scenes/`.

## Contrato

```ts
// render/sprites.ts
export interface Sprites {
  // …campos actuales…
  /** 4 fotogramas de 16×16, del más pequeño al más grande. */
  spawnStar: Canvas[];
  /** Icono de enemigo pendiente, 7×7. */
  enemyIcon: Canvas;
}

// render/hud.ts — funciones puras, sin canvas
/** Fotograma de la estrella (0..3) para una aparición a la que le quedan `ticks`: secuencia 0,1,2,3,2,1 cada 4 ticks. */
export function starFrame(ticks: number): number;
/** Iconos de enemigo que se dibujan: uno por cada enemigo de `spawnQueue`. */
export function pendingEnemyIcons(state: GameState): number;
/** Vidas de reserva del jugador `i`: max(lives − 1, 0), o 0 si no existe. */
export function reserveLives(state: GameState, i: number): number;
```

`starFrame(ticks) = [0, 1, 2, 3, 2, 1][(ticks >> 2) % 6]`.

**Estrella**: una estrella blanca de 4 puntas centrada en 16×16. El fotograma 0 mide 4 px de lado a lado, y los siguientes 8, 12 y 16. El trazo exacto lo decides tú.

**Icono**: silueta de tanque de 7×7 en gris oscuro (`#202020`), mirando hacia arriba.

**Disposición del HUD** (x desde `HUD_X`, y desde `FIELD_Y`):
- iconos en 2 columnas de 8 px (x = 0 y x = 8), en filas de 8 px desde y = 0, de izquierda a derecha y de arriba abajo. Con 20 iconos ocupan 10 filas, hasta y = 80;
- `VIDAS` en y = 88 y el número `reserveLives(state, 0)` en y = 98;
- `PTS` en y = 128 y la puntuación en y = 138.

Se quita el texto `ENEM` con el número.

## Pasos

1. Sprites `spawnStar` y `enemyIcon` en `createSprites`.
2. En `renderer.ts`, dibujar cada `spawn` con `sprites.spawnStar[starFrame(spawn.ticks)]` en su `x, y`, en la capa de los tanques y antes que ellos. Actualizar el comentario de las capas.
3. En `hud.ts`, las funciones puras del contrato y la nueva disposición.

## Criterios de aceptación

- [x] Se ve la estrella antes de cada enemigo.
- [x] Al empezar, el HUD muestra 20 iconos y 2 vidas.
- [x] Las funciones puras se pueden importar en Node sin canvas.

## Tests obligatorios

`tests/hud.test.ts`:
- `starFrame` para `ticks` 0, 4, 8, 12, 16, 20 y 24 da 0, 1, 2, 3, 2, 1 y 0;
- `pendingEnemyIcons` vale 20 con una oleada de 20 y baja en 1 cuando el spawner saca un enemigo;
- `reserveLives` vale 2 con `lives` 3, 0 con `lives` 1, 0 con `lives` 0 y 0 si el jugador no existe.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Registro de cambios

- 2026-12-15 — Ficha creada.
- 2026-12-15 — Implementado: `spawnStar`/`enemyIcon`, render de spawns, HUD con iconos y vidas de reserva, y tests puros (`npm run typecheck && npm run lint && npm run format:check && npm test && npm run build`).
