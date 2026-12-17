import type { SimEvent, TileMap } from '../sim/types';

/** ¿Algún evento obliga a redibujar el terreno estático? (brickHit o rockHit) */
export function invalidatesTerrain(events: readonly SimEvent[]): boolean {
  return events.some((event) => event.type === 'brickHit' || event.type === 'rockHit');
}

/** Decisión pura de cuándo hay que redibujar el canvas de terreno. */
export class TerrainCacheState {
  private dirty = true;
  private lastMap: TileMap | null = null;
  private lastFortified = false;

  /** Marca sucia la caché si `invalidatesTerrain(events)`. */
  handle(events: readonly SimEvent[]): void {
    if (invalidatesTerrain(events)) this.dirty = true;
  }

  /**
   * true (y marca limpia) si toca redibujar: primera vez, mapa distinto,
   * cambio en `fortified`, o suciedad pendiente de handle()/invalidate().
   */
  needsRedraw(map: TileMap, fortified: boolean): boolean {
    const mapChanged = map !== this.lastMap;
    const fortifyChanged = fortified !== this.lastFortified;
    this.lastMap = map;
    this.lastFortified = fortified;
    if (this.dirty || mapChanged || fortifyChanged) {
      this.dirty = false;
      return true;
    }
    return false;
  }

  invalidate(): void {
    this.dirty = true;
  }
}
