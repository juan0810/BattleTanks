import { levelToTiles, tilesToRows, validateLevel, type LevelData } from '../levels/format';
import { isBaseRingSub } from '../sim/map';
import {
  BASE_CELL,
  ENEMY_SPAWN_CELLS,
  GRID_CELLS,
  GRID_SUBS,
  PLAYER_SPAWN_CELLS,
  Terrain,
  type EnemyKind,
} from '../sim/types';

export interface EditorModel {
  name: string;
  /** GRID_SUBS × GRID_SUBS valores de Terrain, por filas. */
  tiles: number[];
  wave: Record<EnemyKind, number>;
  brush: Terrain;
  /** 1 = sub-bloque de 8 px; 2 = celda de 16 px. */
  brushSize: 1 | 2;
  /** Simetría horizontal. */
  mirror: boolean;
  /** Instantáneas de `tiles` anteriores; la más antigua primero. */
  undo: number[][];
  redo: number[][];
}

export const MAX_UNDO = 50;
export const WAVE_TOTAL = 20;

/** Instantánea tomada al abrir la pincelada en curso; `null` si no hay ninguna abierta. */
let strokeSnapshot: number[] | null = null;

function emptyWave(): Record<EnemyKind, number> {
  return { basic: WAVE_TOTAL, fast: 0, rapid: 0, armored: 0 };
}

/** ¿Pertenece (sx, sy) a la base o a su anillo protector? */
function isBaseProtected(sx: number, sy: number): boolean {
  const bx = BASE_CELL.x * 2;
  const by = BASE_CELL.y * 2;
  const isBase = sx >= bx && sx <= bx + 1 && sy >= by && sy <= by + 1;
  return isBase || isBaseRingSub(sx, sy);
}

/** ¿Pertenece (sx, sy) a la celda de aparición indicada? */
function isSpawnSub(cell: { readonly x: number; readonly y: number }, sx: number, sy: number): boolean {
  const cx = cell.x * 2;
  const cy = cell.y * 2;
  return sx >= cx && sx <= cx + 1 && sy >= cy && sy <= cy + 1;
}

/** Modelo nuevo: 26×26 vacío, oleada de 20 `basic`, pincel de ladrillo de 8 px, sin espejo. */
export function createModel(name = 'NUEVO'): EditorModel {
  return {
    name,
    tiles: new Array<number>(GRID_SUBS * GRID_SUBS).fill(Terrain.Empty),
    wave: emptyWave(),
    brush: Terrain.Brick,
    brushSize: 1,
    mirror: false,
    undo: [],
    redo: [],
  };
}

/** ¿Es (sx, sy) una de las zonas que no se pueden pintar? */
export function isProtected(sx: number, sy: number): boolean {
  if (sx < 0 || sy < 0 || sx >= GRID_SUBS || sy >= GRID_SUBS) return false;
  if (isBaseProtected(sx, sy)) return true;
  return (
    PLAYER_SPAWN_CELLS.some((cell) => isSpawnSub(cell, sx, sy)) ||
    ENEMY_SPAWN_CELLS.some((cell) => isSpawnSub(cell, sx, sy))
  );
}

/** Abre una pincelada: guarda la instantánea que se apilará al cerrarla. */
export function beginStroke(model: EditorModel): void {
  strokeSnapshot = model.tiles.slice();
}

/** Escribe un sub-bloque si está dentro del tablero y no está protegido. */
function setSub(model: EditorModel, sx: number, sy: number, terrain: number): void {
  if (sx < 0 || sy < 0 || sx >= GRID_SUBS || sy >= GRID_SUBS) return;
  if (isProtected(sx, sy)) return;
  model.tiles[sy * GRID_SUBS + sx] = terrain;
}

/** Aplica el pincel en una posición ya espejada o no. */
function paintAt(model: EditorModel, sx: number, sy: number, terrain: number): void {
  if (model.brushSize === 1) {
    setSub(model, sx, sy, terrain);
    return;
  }
  const x0 = (sx >> 1) * 2;
  const y0 = (sy >> 1) * 2;
  for (let y = y0; y <= y0 + 1; y++) {
    for (let x = x0; x <= x0 + 1; x++) {
      setSub(model, x, y, terrain);
    }
  }
}

/** Pinta (o borra con `erase`) en el sub-bloque (sx, sy), respetando pincel, espejo y zonas protegidas. */
export function paint(model: EditorModel, sx: number, sy: number, erase = false): void {
  if (sx < 0 || sy < 0 || sx >= GRID_SUBS || sy >= GRID_SUBS) return;
  if (strokeSnapshot === null) throw new Error('Falta beginStroke');
  const terrain = erase ? Terrain.Empty : model.brush;
  paintAt(model, sx, sy, terrain);
  if (!model.mirror) return;
  if (model.brushSize === 1) {
    paintAt(model, GRID_SUBS - 1 - sx, sy, terrain);
  } else {
    const mirrorX = (GRID_CELLS - 1 - (sx >> 1)) * 2;
    const y0 = (sy >> 1) * 2;
    for (let y = y0; y <= y0 + 1; y++) {
      for (let x = mirrorX; x <= mirrorX + 1; x++) {
        setSub(model, x, y, terrain);
      }
    }
  }
}

function sameTiles(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((value, index) => value === b[index]);
}

/** Cierra la pincelada. Devuelve `true` si cambió algo y apiló una entrada de deshacer. */
export function endStroke(model: EditorModel): boolean {
  if (strokeSnapshot === null) return false;
  const snapshot = strokeSnapshot;
  strokeSnapshot = null;
  if (sameTiles(snapshot, model.tiles)) return false;
  model.undo.push(snapshot);
  if (model.undo.length > MAX_UNDO) model.undo.shift();
  model.redo.length = 0;
  return true;
}

/** Sustituye el contenido de `tiles` conservando la referencia del array. */
function restoreTiles(model: EditorModel, snapshot: number[]): void {
  for (let i = 0; i < snapshot.length; i++) model.tiles[i] = snapshot[i] as number;
}

/** Deshace la última pincelada; `false` si no hay nada que deshacer. */
export function undo(model: EditorModel): boolean {
  const snapshot = model.undo.pop();
  if (snapshot === undefined) return false;
  model.redo.push(model.tiles.slice());
  restoreTiles(model, snapshot);
  return true;
}

/** Rehace la última pincelada deshecha; `false` si no hay nada que rehacer. */
export function redo(model: EditorModel): boolean {
  const snapshot = model.redo.pop();
  if (snapshot === undefined) return false;
  model.undo.push(model.tiles.slice());
  restoreTiles(model, snapshot);
  return true;
}

/** Deja el modelo como uno nuevo (`N`), conservando la referencia del objeto. */
export function resetModel(model: EditorModel, name = 'NUEVO'): void {
  model.name = name;
  model.tiles.fill(Terrain.Empty);
  model.wave = emptyWave();
  model.brush = Terrain.Brick;
  model.brushSize = 1;
  model.mirror = false;
  model.undo.length = 0;
  model.redo.length = 0;
  strokeSnapshot = null;
}

const WAVE_KINDS: readonly EnemyKind[] = ['basic', 'fast', 'rapid', 'armored'];

/** Suma de los cuatro contadores de la oleada. */
export function waveTotal(counts: Record<EnemyKind, number>): number {
  return counts.basic + counts.fast + counts.rapid + counts.armored;
}

/**
 * Orden de aparición determinista a partir de los contadores.
 * Devuelve exactamente `waveTotal(counts)` elementos.
 */
export function buildWave(counts: Record<EnemyKind, number>): EnemyKind[] {
  const wave: EnemyKind[] = [];
  const used: Record<EnemyKind, number> = { basic: 0, fast: 0, rapid: 0, armored: 0 };
  const total = waveTotal(counts);
  for (let n = 0; n < total; n++) {
    let best: EnemyKind | null = null;
    for (const kind of WAVE_KINDS) {
      if (used[kind] >= counts[kind]) continue;
      if (best === null || (used[kind] + 1) * counts[best] < (used[best] + 1) * counts[kind]) best = kind;
    }
    if (best === null) break;
    used[best]++;
    wave.push(best);
  }
  return wave;
}

/**
 * Suma `delta` al contador de `kind` manteniendo constante la suma total.
 * Devuelve `false` sin tocar nada si el contador saldría de `0..total`.
 */
export function setWaveCount(model: EditorModel, kind: EnemyKind, delta: number): boolean {
  const total = waveTotal(model.wave);
  const next = model.wave[kind] + delta;
  if (next < 0 || next > total) return false;
  if (delta === 0) return true;
  model.wave[kind] = next;
  if (delta > 0) {
    let remaining = delta;
    for (const other of WAVE_KINDS) {
      if (other === kind) continue;
      const take = Math.min(remaining, model.wave[other]);
      model.wave[other] -= take;
      remaining -= take;
      if (remaining === 0) break;
    }
  } else {
    for (const other of WAVE_KINDS) {
      if (other === kind) continue;
      model.wave[other] += -delta;
      break;
    }
  }
  return true;
}

/** Nivel listo para jugar o guardar. */
export function toLevel(model: EditorModel): LevelData {
  return validateLevel({
    name: model.name.trim() || 'SIN NOMBRE',
    rows: tilesToRows(model.tiles),
    wave: buildWave(model.wave),
  });
}

/** Modelo del editor a partir de un nivel guardado o importado. */
export function fromLevel(level: LevelData): EditorModel {
  const model = createModel(level.name);
  model.tiles = levelToTiles(level);
  const wave: Record<EnemyKind, number> = { basic: 0, fast: 0, rapid: 0, armored: 0 };
  for (const kind of level.wave) wave[kind]++;
  model.wave = wave;
  return model;
}
