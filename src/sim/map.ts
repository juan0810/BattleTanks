import { BASE_CELL, CELL, GRID_CELLS, GRID_SUBS, SUB, Terrain, type TileMap } from './types';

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

export interface TerrainRule {
  blocksTank: boolean;
  blocksBullet: boolean;
  /** 'bullet': cualquier bala lo destruye; 'strongBullet': solo si breaksRock; 'none': no se destruye. */
  destroyedBy: 'none' | 'bullet' | 'strongBullet';
}

export const TERRAIN_RULES: Record<Terrain, TerrainRule> = {
  [Terrain.Empty]: { blocksTank: false, blocksBullet: false, destroyedBy: 'none' },
  [Terrain.Brick]: { blocksTank: true, blocksBullet: true, destroyedBy: 'bullet' },
  [Terrain.Rock]: { blocksTank: true, blocksBullet: true, destroyedBy: 'strongBullet' },
  [Terrain.Water]: { blocksTank: true, blocksBullet: false, destroyedBy: 'none' },
  [Terrain.Bush]: { blocksTank: false, blocksBullet: false, destroyedBy: 'none' },
  [Terrain.Ice]: { blocksTank: false, blocksBullet: false, destroyedBy: 'none' },
};

export function blocksTank(terrain: Terrain): boolean {
  return TERRAIN_RULES[terrain].blocksTank;
}

export interface CellPos {
  x: number;
  y: number;
}

/** Celdas exteriores (13×13) ortogonalmente adyacentes al anillo de la base. */
export const BASE_APPROACH_CELLS: readonly CellPos[] = [
  { x: 5, y: 10 },
  { x: 6, y: 10 },
  { x: 7, y: 10 },
  { x: 4, y: 11 },
  { x: 8, y: 11 },
  { x: 4, y: 12 },
  { x: 8, y: 12 },
];

/** ¿La celda (cx, cy) está dentro del tablero y sus 4 sub-bloques dejan pasar a un tanque? */
export function isOpenCell(map: TileMap, cx: number, cy: number): boolean {
  if (cx < 0 || cy < 0 || cx >= GRID_CELLS || cy >= GRID_CELLS) return false;
  for (let sy = cy * 2; sy < cy * 2 + 2; sy++) {
    for (let sx = cx * 2; sx < cx * 2 + 2; sx++) {
      if (blocksTank(getTile(map, sx, sy))) return false;
    }
  }
  return true;
}

/** ¿Hay camino 4-direccional por celdas abiertas desde `from` hasta alguna de `goals`? */
export function hasOpenPath(map: TileMap, from: CellPos, goals: readonly CellPos[]): boolean {
  if (goals.length === 0 || !isOpenCell(map, from.x, from.y)) return false;
  const dirs: readonly CellPos[] = [
    { x: 0, y: -1 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
  ];
  const visited = new Array<boolean>(GRID_CELLS * GRID_CELLS).fill(false);
  const queue: CellPos[] = [from];
  visited[from.y * GRID_CELLS + from.x] = true;
  for (let head = 0; head < queue.length; head++) {
    const cell = queue[head];
    if (goals.some((goal) => goal.x === cell.x && goal.y === cell.y)) return true;
    for (const dir of dirs) {
      const nx = cell.x + dir.x;
      const ny = cell.y + dir.y;
      if (nx < 0 || ny < 0 || nx >= GRID_CELLS || ny >= GRID_CELLS) continue;
      const index = ny * GRID_CELLS + nx;
      if (visited[index] || !isOpenCell(map, nx, ny)) continue;
      visited[index] = true;
      queue.push({ x: nx, y: ny });
    }
  }
  return false;
}

export function blocksBullet(terrain: Terrain): boolean {
  return TERRAIN_RULES[terrain].blocksBullet;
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
  const rule = TERRAIN_RULES[terrain];
  if (rule.destroyedBy === 'none') return 'none';
  if (rule.destroyedBy === 'strongBullet' && !breaksRock) return 'rock';
  setTile(map, sx, sy, Terrain.Empty);
  return terrain === Terrain.Brick ? 'brick' : 'rock';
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
