import { BASE_CELL, CELL, GRID_SUBS, SUB, Terrain, type TileMap } from './types';

export function createMap(tiles: number[]): TileMap {
  if (tiles.length !== GRID_SUBS * GRID_SUBS) throw new Error('Tamaño de mapa incorrecto');
  return { tiles: tiles.slice() };
}

export function inBounds(sx: number, sy: number): boolean {
  return sx >= 0 && sy >= 0 && sx < GRID_SUBS && sy < GRID_SUBS;
}

/** Terreno del sub-bloque (sx, sy). Fuera del campo cuenta como roca. */
export function getTile(map: TileMap, sx: number, sy: number): Terrain {
  if (!inBounds(sx, sy)) return Terrain.Rock;
  return map.tiles[sy * GRID_SUBS + sx] as Terrain;
}

export function setTile(map: TileMap, sx: number, sy: number, terrain: Terrain): void {
  if (inBounds(sx, sy)) map.tiles[sy * GRID_SUBS + sx] = terrain;
}

export function blocksTank(terrain: Terrain): boolean {
  return terrain === Terrain.Brick || terrain === Terrain.Rock || terrain === Terrain.Water;
}

export function blocksBullet(terrain: Terrain): boolean {
  return terrain === Terrain.Brick || terrain === Terrain.Rock;
}

/** ¿Hay algo que bloquee a un tanque en el rectángulo (px del campo)? */
export function rectBlockedForTank(map: TileMap, x: number, y: number, w: number, h: number): boolean {
  const x0 = Math.floor(x / SUB);
  const y0 = Math.floor(y / SUB);
  const x1 = Math.floor((x + w - 1) / SUB);
  const y1 = Math.floor((y + h - 1) / SUB);
  for (let sy = y0; sy <= y1; sy++) {
    for (let sx = x0; sx <= x1; sx++) {
      if (blocksTank(getTile(map, sx, sy))) return true;
    }
  }
  return false;
}

export type HitResult = 'none' | 'brick' | 'rock';

/**
 * Aplica el impacto de una bala a un sub-bloque.
 * El ladrillo se destruye; la roca solo si `breaksRock`.
 * Devuelve qué se golpeó ('none' si la bala sigue su camino).
 */
export function damageTile(map: TileMap, sx: number, sy: number, breaksRock: boolean): HitResult {
  const terrain = getTile(map, sx, sy);
  if (terrain === Terrain.Brick) {
    setTile(map, sx, sy, Terrain.Empty);
    return 'brick';
  }
  if (terrain === Terrain.Rock) {
    if (breaksRock) setTile(map, sx, sy, Terrain.Empty);
    return 'rock';
  }
  return 'none';
}

/** Sub-bloques que ocupa la base (2×2). */
export function baseSubs(): { x: number; y: number }[] {
  const bx = BASE_CELL.x * 2;
  const by = BASE_CELL.y * 2;
  return [
    { x: bx, y: by },
    { x: bx + 1, y: by },
    { x: bx, y: by + 1 },
    { x: bx + 1, y: by + 1 },
  ];
}

/** Los 8 sub-bloques del anillo de la base, en orden: y ascendente y luego x ascendente. */
export function baseRingSubs(): { x: number; y: number }[] {
  const bx = BASE_CELL.x * 2;
  const by = BASE_CELL.y * 2;
  const subs: { x: number; y: number }[] = [];
  for (let sy = by - 1; sy <= by + 1; sy++) {
    for (let sx = bx - 1; sx <= bx + 2; sx++) {
      const isBase = sx >= bx && sx <= bx + 1 && sy >= by;
      if (!isBase) subs.push({ x: sx, y: sy });
    }
  }
  return subs;
}

/** Rodea la base con un anillo de `terrain` (ladrillo normal, roca con el power-up). */
export function fortifyBase(map: TileMap, terrain: Terrain): void {
  for (const sub of baseRingSubs()) {
    setTile(map, sub.x, sub.y, terrain);
  }
}

/** Indica si el sub-bloque (sx,sy) pertenece al anillo de 8 sub-bloques que rodea la base. */
export function isBaseRingSub(sx: number, sy: number): boolean {
  const bx = BASE_CELL.x * 2;
  const by = BASE_CELL.y * 2;
  const inRect = sx >= bx - 1 && sx <= bx + 2 && sy >= by - 1 && sy <= by + 1;
  const isBase = sx >= bx && sx <= bx + 1 && sy >= by && sy <= by + 1;
  return inRect && !isBase;
}

export function cellToPx(cell: number): number {
  return cell * CELL;
}
