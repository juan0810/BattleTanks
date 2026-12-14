import { GRID_CELLS, GRID_SUBS, Terrain, type EnemyKind } from '../sim/types';

/**
 * Formato de nivel (JSON). `rows` son GRID_SUBS cadenas de GRID_SUBS caracteres,
 * un carácter por sub-bloque de 8 px:
 *   .  vacío   B  ladrillo   R  roca   W  agua   G  arbusto   I  hielo
 * `wave` es el orden de aparición de los enemigos.
 */
export interface LevelData {
  name: string;
  rows: string[];
  wave: EnemyKind[];
}

const CHAR_TO_TERRAIN: Record<string, Terrain> = {
  '.': Terrain.Empty,
  B: Terrain.Brick,
  R: Terrain.Rock,
  W: Terrain.Water,
  G: Terrain.Bush,
  I: Terrain.Ice,
};

const TERRAIN_TO_CHAR = ['.', 'B', 'R', 'W', 'G', 'I'];
const ENEMY_KINDS: readonly string[] = ['basic', 'fast', 'rapid', 'armored'];

/** Comprueba que un dato desconocido (p. ej. JSON importado) es un nivel válido. */
export function validateLevel(data: unknown): LevelData {
  if (typeof data !== 'object' || data === null) throw new Error('El nivel debe ser un objeto');
  const { name, rows, wave } = data as Record<string, unknown>;
  if (typeof name !== 'string' || name.length === 0) throw new Error('Falta el nombre del nivel');
  if (!Array.isArray(rows) || rows.length !== GRID_SUBS) {
    throw new Error(`El nivel debe tener ${GRID_SUBS} filas`);
  }
  rows.forEach((row, y) => {
    if (typeof row !== 'string' || row.length !== GRID_SUBS) {
      throw new Error(`La fila ${y} debe tener ${GRID_SUBS} caracteres`);
    }
    for (const ch of row) {
      if (!(ch in CHAR_TO_TERRAIN)) throw new Error(`Carácter no válido '${ch}' en la fila ${y}`);
    }
  });
  if (!Array.isArray(wave) || wave.length === 0) throw new Error('La oleada no puede estar vacía');
  for (const kind of wave) {
    if (!ENEMY_KINDS.includes(kind as string)) throw new Error(`Tipo de enemigo no válido: ${String(kind)}`);
  }
  return { name, rows: rows as string[], wave: wave as EnemyKind[] };
}

/** Construye un nivel a partir de 13 filas de 13 celdas (cada celda = 2×2 sub-bloques). */
export function levelFromCells(name: string, cellRows: string[], wave: EnemyKind[]): LevelData {
  if (cellRows.length !== GRID_CELLS || cellRows.some((r) => r.length !== GRID_CELLS)) {
    throw new Error(`Se esperaban ${GRID_CELLS}×${GRID_CELLS} celdas`);
  }
  const rows: string[] = [];
  for (const cellRow of cellRows) {
    const wide = [...cellRow].map((ch) => ch + ch).join('');
    rows.push(wide, wide);
  }
  return validateLevel({ name, rows, wave });
}

export function levelToTiles(level: LevelData): number[] {
  const tiles: number[] = [];
  for (const row of level.rows) {
    for (const ch of row) tiles.push(CHAR_TO_TERRAIN[ch] ?? Terrain.Empty);
  }
  return tiles;
}

export function tilesToRows(tiles: number[]): string[] {
  const rows: string[] = [];
  for (let y = 0; y < GRID_SUBS; y++) {
    let row = '';
    for (let x = 0; x < GRID_SUBS; x++) row += TERRAIN_TO_CHAR[tiles[y * GRID_SUBS + x] ?? 0] ?? '.';
    rows.push(row);
  }
  return rows;
}
