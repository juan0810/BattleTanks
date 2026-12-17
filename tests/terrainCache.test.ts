import { describe, expect, it } from 'vitest';
import { invalidatesTerrain, TerrainCacheState } from '../src/render/terrainCache';
import type { SimEvent } from '../src/sim/types';
import { createMap } from '../src/sim/map';
import { GRID_SUBS } from '../src/sim/types';

function emptyMap(): ReturnType<typeof createMap> {
  return createMap(new Array<number>(GRID_SUBS * GRID_SUBS).fill(0));
}

describe('invalidatesTerrain', () => {
  it('es true con brickHit y rockHit y mezclados con otros', () => {
    expect(invalidatesTerrain([{ type: 'brickHit', x: 0, y: 0 }])).toBe(true);
    expect(invalidatesTerrain([{ type: 'rockHit', x: 0, y: 0 }])).toBe(true);
    expect(
      invalidatesTerrain([
        { type: 'shot', side: 'player' },
        { type: 'brickHit', x: 1, y: 2 },
      ] as SimEvent[]),
    ).toBe(true);
  });

  it('es false con otros eventos o lista vacía', () => {
    const events: SimEvent[] = [
      { type: 'shot', side: 'player' },
      { type: 'explosion', x: 0, y: 0, big: false },
      { type: 'powerUpTaken', kind: 'shield', byPlayer: 0 },
      { type: 'baseDestroyed' },
    ];
    expect(invalidatesTerrain(events)).toBe(false);
    expect(invalidatesTerrain([])).toBe(false);
  });
});

describe('TerrainCacheState', () => {
  it('redibuja la primera vez y no la segunda con mismo mapa y fortificación', () => {
    const cache = new TerrainCacheState();
    const map = emptyMap();
    expect(cache.needsRedraw(map, false)).toBe(true);
    expect(cache.needsRedraw(map, false)).toBe(false);
  });

  it('redibuja tras brickHit y rockHit una sola vez', () => {
    const cache = new TerrainCacheState();
    const map = emptyMap();
    cache.needsRedraw(map, false);

    cache.handle([{ type: 'brickHit', x: 0, y: 0 }]);
    expect(cache.needsRedraw(map, false)).toBe(true);
    expect(cache.needsRedraw(map, false)).toBe(false);

    cache.handle([{ type: 'rockHit', x: 0, y: 0 }]);
    expect(cache.needsRedraw(map, false)).toBe(true);
    expect(cache.needsRedraw(map, false)).toBe(false);
  });

  it('shot no fuerza redibujado', () => {
    const cache = new TerrainCacheState();
    const map = emptyMap();
    cache.needsRedraw(map, false);
    cache.handle([{ type: 'shot', side: 'player' }]);
    expect(cache.needsRedraw(map, false)).toBe(false);
  });

  it('redibuja al cambiar referencia de mapa; no por mutación in situ sin eventos', () => {
    const cache = new TerrainCacheState();
    const map = emptyMap();
    cache.needsRedraw(map, false);
    map.tiles[0] = 1;
    expect(cache.needsRedraw(map, false)).toBe(false);
    expect(cache.needsRedraw(emptyMap(), false)).toBe(true);
  });

  it('redibuja al cambiar fortificación en ambos sentidos', () => {
    const cache = new TerrainCacheState();
    const map = emptyMap();
    cache.needsRedraw(map, false);
    expect(cache.needsRedraw(map, true)).toBe(true);
    expect(cache.needsRedraw(map, true)).toBe(false);
    expect(cache.needsRedraw(map, false)).toBe(true);
    expect(cache.needsRedraw(map, false)).toBe(false);
  });

  it('invalidate fuerza un redibujado', () => {
    const cache = new TerrainCacheState();
    const map = emptyMap();
    cache.needsRedraw(map, false);
    cache.invalidate();
    expect(cache.needsRedraw(map, true)).toBe(true);
    expect(cache.needsRedraw(map, true)).toBe(false);
  });
});
