# T07-03 — Iconos de power-up, agua animada y parpadeo de fortificación

> **Estado**: ✅ Hecha · **Fase**: [07 — Power-ups y terreno completo](../phases/07-powerups.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Los power-ups se ven con iconos de 16×16 propios, el agua parpadea entre 2 fotogramas y el anillo fortificado alterna visualmente entre ladrillo y roca en sus últimos 180 ticks.

## Depende de

- — (la lógica visual solo consume `PowerUp` y `fortifyTicks`, que ya existen en `sim/types.ts`; puede ir en paralelo con T07-01 y T07-02).

## Contexto mínimo

- [Fase 07 → Render y Terreno pendiente](../phases/07-powerups.md#render) y [Resueltas](../phases/07-powerups.md#resueltas-2026-12-16).
- [ADR-0004](../decisions/0004-contenido-original-procedural.md): arte generado por código, sin assets.
- [ADR-0009](../decisions/0009-efectos-fuera-de-sim.md): nada de esto toca `sim/`.
- `src/render/sprites.ts`, `src/render/renderer.ts`, `src/render/layout.ts`.

## Archivos

**Crear o modificar**:
- `src/render/visuals.ts` (nuevo): lógica pura de animación, sin DOM.
- `src/render/sprites.ts`: 2 fotogramas de agua y 6 iconos de power-up 16×16.
- `src/render/renderer.ts`: usar el agua animada, pintar power-ups por encima de arbustos y alternar el sprite del anillo fortificado.
- `tests/visuals.test.ts` (nuevo): tests de las funciones puras.

**No tocar**: `sim/`, `scenes/`, `audio/`, `input/`, `levels/`, `tests/helpers.ts`.

## Contrato

```ts
// render/visuals.ts (sin DOM ni canvas)
export const WATER_FRAME_TICKS = 32;
export const POWER_UP_BLINK_TICKS = 180;
export const FORTIFY_BLINK_TICKS = 180;
export const FORTIFY_BLINK_EVERY = 16;

export function waterFrame(tick: number): 0 | 1;
// (Math.floor(tick / 32)) & 1

export function powerUpVisible(ttl: number): boolean;
// false si ttl <= 0; true si ttl > 180; si no, ((ttl >> 2) & 1) === 1

export function fortifyShowsBrick(fortifyTicks: number): boolean;
// true si 0 < fortifyTicks <= 180 y ((fortifyTicks >> 4) & 1) === 1
```

`Sprites` (`sprites.ts`):
- Añade `water: Canvas[]` con 2 fotogramas de `SUB`×`SUB` (olas distintas).
- Añade `powerUps: Record<PowerUpKind, Canvas>` con 6 iconos de 16×16 generados por código: fondo oscuro y borde claro, con silueta propia para `shield` (casco), `weapon` (estrella), `freeze` (reloj de arena), `fortify` (pala), `bomb` (granada) y `life` (tanque pequeño).
- El renderer deja de usar `tiles[Terrain.Water]` y dibuja `sprites.water[waterFrame(state.tick)]`.

`Renderer`:
- **Terreno**: en la pasada normal, si el tile es `Terrain.Water`, usa `sprites.water[waterFrame(state.tick)]`. Si es `Terrain.Rock`, está en el anillo de la base (`isBaseRingSub(sx, sy)`) y `fortifyShowsBrick(state.fortifyTicks)` es true, dibuja `sprites.tiles[Terrain.Brick]` en su lugar. Los sub-bloques vacíos no se dibujan.
- **Power-ups**: después de los arbustos (pasada `bushPass`) y antes de `drawHud`, recorre `state.powerUps` y, si `powerUpVisible(powerUp.ttl)`, dibuja `sprites.powerUps[powerUp.kind]` en `FIELD_X + powerUp.x`, `FIELD_Y + powerUp.y`. Quedan por encima de tanques, balas y arbustos.

## Pasos

1. Crea `render/visuals.ts` con las constantes y funciones puras.
2. Añade los sprites (agua de 2 fotogramas e iconos de los 6 power-ups) en `sprites.ts`.
3. Actualiza `renderer.ts` con el agua animada, el parpadeo del anillo y los power-ups por encima de arbustos.
4. Escribe `tests/visuals.test.ts` y ejecuta la verificación.

## Criterios de aceptación

- [x] El agua alterna entre 2 dibujos cada 32 ticks.
- [x] Hay un icono propio de 16×16 para cada uno de los 6 tipos, generado por código.
- [x] Los power-ups se ven por encima de los arbustos y parpadean en los últimos 180 ticks de `ttl`.
- [x] En los últimos 180 ticks de una fortificación activa, el anillo alterna cada 16 ticks entre el sprite de roca y el de ladrillo; el mapa no cambia (es solo dibujo).
- [x] `render/visuals.ts` se importa en Node sin DOM y sus funciones se prueban en `tests/visuals.test.ts`.
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

`tests/visuals.test.ts`:
- `waterFrame`: 0, 31 → 0; 32, 63 → 1; 64 → 0;
- `powerUpVisible`: `ttl = 1200` true; `ttl = 181` true; `ttl = 180` true; `ttl = 176` false; `ttl = 0` o negativo false;
- `fortifyShowsBrick`: 181 o 0 o negativo false; 180 true; 175 false; 160 false; 159 true; 16 true; 15 false.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Notas

- No uses fuentes, imágenes ni assets externos; todo se dibuja con `fillRect` u operaciones de canvas.
- No metas lógica de juego en el renderer: las fórmulas de animación viven en `visuals.ts`.

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- **No edites otros documentos** (fases, tableros, README).

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-16 — Visuales de power-ups/agua/fortificación implementadas; ficha verificada.
