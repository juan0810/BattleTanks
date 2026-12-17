# T10-08 — Terreno pintado en caché

> **Estado**: ✅ Hecha · **Fase**: [10 — Contenido y pulido](../phases/10-contenido-pulido.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

El terreno estático (ladrillo, roca y hielo) se pinta en un canvas fuera de pantalla que solo se redibuja al recibir `brickHit`/`rockHit`, al cambiar la fortificación o al cambiar de mapa; el agua animada y el anillo parpadeante se siguen viendo igual.

## Depende de

- `T10-06` (fusionada en `main`; ambos modifican `src/scenes/gameScene.ts`).

## Contexto mínimo

- [Fase 10](../phases/10-contenido-pulido.md), sección «Pulido visual»: «Terreno pintado en un canvas fuera de pantalla que solo se redibuja al recibir `brickHit` o `rockHit` (o al fortificar)».
- `src/render/renderer.ts`: `Renderer(sprites)` con `draw(ctx, state)` recorre las 26×26 celdas cada fotograma en `drawTerrain`, dibujando terreno en dos pasadas (sin arbustos → tanques/balas → arbustos) y usando `terrainSprite` para agua animada, anillo fortificado con parpadeo (`fortifyShowsBrick`) y sprites de terreno.
- `src/scenes/gameScene.ts`: `step` devuelve `events`; tras T10-06 ya se conectan audio, efectos, escombros y temblor.
- `src/sim/map.ts`: `baseRingSubs()`, `getTile()`; `src/sim/types.ts`: `Terrain`, `FIELD_PX`, `SUB`.
- `src/render/visuals.ts`: `waterFrame(tick)`, `fortifyShowsBrick(fortifyTicks)`.
- `src/main.ts` crea un único `Renderer` para toda la vida de la app; cada partida/nivel crea un `state.map` nuevo, pero dentro de una partida `state.map.tiles` se muta en el sitio.
- Los tests no pueden usar canvas en Node: la decisión de redibujar se separa en lógica pura.

## Archivos

**Crear o modificar**:
- `src/render/terrainCache.ts` (nuevo): estado puro de invalidación.
- `src/render/renderer.ts`: usar la caché.
- `src/scenes/gameScene.ts`: avisar al renderer de los eventos.
- `tests/terrainCache.test.ts` (nuevo).

**No tocar**: `src/render/effects.ts`, `src/render/debris.ts`, `src/render/shake.ts`, `src/render/visuals.ts`, `src/sim/`, cualquier otro archivo.

## Contrato

```ts
// src/render/terrainCache.ts
import type { SimEvent, TileMap } from '../sim/types';

/** ¿Algún evento obliga a redibujar el terreno estático? (brickHit o rockHit) */
export function invalidatesTerrain(events: readonly SimEvent[]): boolean;

/** Decisión pura de cuándo hay que redibujar el canvas de terreno. */
export class TerrainCacheState {
  constructor();
  /** Marca sucia la caché si `invalidatesTerrain(events)`. */
  handle(events: readonly SimEvent[]): void;
  /**
   * true (y marca limpia) si toca redibujar: primera vez, mapa distinto,
   * cambio en `fortified`, o suciedad pendiente de handle()/invalidate().
   */
  needsRedraw(map: TileMap, fortified: boolean): boolean;
  invalidate(): void;
}
```

Comportamiento exacto:

- `invalidatesTerrain(events)` es `true` si algún evento tiene `type === 'brickHit'` o `type === 'rockHit'`; `false` en cualquier otro caso (incluidos `powerUpTaken`, `explosion`, `shot`, `baseDestroyed`).
- `TerrainCacheState`:
  - al construir: sucia (`dirty = true`), sin mapa previo (`lastMap = null`) y `lastFortified = false`;
  - `handle`: si `invalidatesTerrain(events)`, pone `dirty = true`;
  - `needsRedraw(map, fortified)`: compara `map !== lastMap` y `fortified !== lastFortified`; actualiza los valores recordados; devuelve `true` si `dirty || mapChanged || fortifyChanged` y en ese caso deja `dirty = false`; si no, devuelve `false`;
  - `invalidate`: pone `dirty = true`;
  - así, mutar `map.tiles` en el sitio sin evento ni cambio de fortificación **no** invalida la caché.

Renderer (misma firma pública `draw(ctx, state)` y constructor `(sprites)`):

- Método nuevo `handle(events: readonly SimEvent[]): void` que pasa los eventos a su `TerrainCacheState`.
- Dos canvas fuera de pantalla de `FIELD_PX × FIELD_PX` (208×208), creados de forma perezosa con `document.createElement('canvas')`:
  - **suelo**: sub-bloques con `Terrain.Brick`, `Terrain.Rock` y `Terrain.Ice`, con `sprites.tiles[terrain]` en `(sx * SUB, sy * SUB)`; se redibuja cuando `needsRedraw(state.map, state.fortifyTicks > 0)` es `true` y se vuelca en `(FIELD_X, FIELD_Y)`. Vacío, agua y arbustos no van en este canvas.
  - **arbustos**: sub-bloques con `Terrain.Bush`; se redibuja solo cuando cambia la referencia `state.map` (los arbustos no cambian durante una partida) y se vuelca **después** de tanques y balas, igual que hoy.
- Orden de dibujo en `draw` (igual que antes): fondo gris y campo negro → caché de suelo → parpadeo del anillo → base → estrellas de aparición → tanques → balas → caché de arbustos → power-ups → HUD.
- **Agua animada**: se sigue dibujando en directo cada fotograma, antes de la base, recorriendo los sub-bloques con `Terrain.Water` y usando `sprites.water[waterFrame(state.tick)]` (no se cachea para no congelar la animación).
- **Anillo fortificado con parpadeo**: la caché de suelo contiene la roca del anillo; si `state.fortifyTicks > 0 && fortifyShowsBrick(state.fortifyTicks)`, se dibuja encima el sprite de ladrillo en cada sub-bloque de `baseRingSubs()` cuyo terreno actual sea `Terrain.Rock`. Al empezar y al terminar la fortificación, `needsRedraw` recibe `fortified` distinto y redibuja la caché (al terminar, el anillo vuelve a ser ladrillo en `state.map`).
- GameScene: tras `const events = step(...)` llama a `this.app.renderer.handle(events)` (junto a `audio.handle(events)`); el resto del render no cambia.

## Pasos

1. Crea `src/render/terrainCache.ts` con `invalidatesTerrain` y `TerrainCacheState`.
2. Integra la caché en `src/render/renderer.ts` manteniendo agua animada, arbustos encima de tanques y parpadeo del anillo.
3. Llama a `renderer.handle(events)` en `src/scenes/gameScene.ts`.
4. Escribe `tests/terrainCache.test.ts`.

## Criterios de aceptación

- [x] La caché de suelo se redibuja solo por `brickHit`, `rockHit`, cambio de mapa o cambio de fortificación (inicio/fin).
- [x] Un `shot` o `explosion` no provoca redibujado.
- [x] El agua sigue alternando sus 2 fotogramas cada 32 ticks; los arbustos se siguen dibujando por encima de los tanques; el anillo fortificado sigue parpadeando en los últimos 180 ticks.
- [x] Cambiar de nivel/partida (nuevo `state.map`) redibuja la caché aunque el renderer sea el mismo.
- [x] La verificación completa pasa.

## Tests obligatorios

`tests/terrainCache.test.ts`:
- `invalidatesTerrain` es `true` con `[{ type: 'brickHit', x: 0, y: 0 }]`, `true` con `[{ type: 'rockHit', x: 0, y: 0 }]`, `true` si van mezclados con otros, y `false` con `shot`, `explosion`, `powerUpTaken` (cualquier kind), `baseDestroyed` o lista vacía;
- `new TerrainCacheState().needsRedraw(map, false)` es `true` la primera vez y `false` la segunda con el mismo mapa y fortificación;
- tras `handle([{ type: 'brickHit', x: 0, y: 0 }])`, `needsRedraw(map, false)` es `true` y la siguiente es `false`; igual con `rockHit`;
- `handle([{ type: 'shot', side: 'player' }])` no hace que la siguiente llamada devuelva `true`;
- un mapa con otra referencia (`createMap(...)` nuevo) devuelve `true` una vez aunque la fortificación sea la misma; el mismo mapa con `tiles` mutado en el sitio sin eventos devuelve `false`;
- cambiar `fortified` de `false` a `true` y de `true` a `false` devuelve `true` una vez en cada cambio;
- `invalidate()` hace que la siguiente llamada devuelva `true`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-17 — Ficha creada.
- 2026-12-17 — Caché de terreno implementada y verificada.
