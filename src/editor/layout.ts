import { FIELD_X, FIELD_Y } from '../render/layout';
import { GRID_SUBS, type EnemyKind, type Terrain } from '../sim/types';

/** Píxeles lógicos por sub-bloque en el editor (el campo se ve a 6 px por sub-bloque). */
export const EDITOR_SUB = 6;
/** Lado del campo en el editor: 26 sub-bloques de `EDITOR_SUB` px. */
export const EDITOR_FIELD_PX = GRID_SUBS * EDITOR_SUB;

/** Panel lateral del editor. */
export const PANEL_X = 168;
export const PANEL_W = 88;

/** Paleta de terrenos del panel lateral. */
export const PALETTE_Y = 24;
export const PALETTE_ROW_H = 16;

export interface WaveHit {
  kind: EnemyKind;
  delta: 1 | -1;
}

export const WAVE_PANEL = { x: 40, y: 68, w: 176, h: 88 } as const;

const WAVE_ORDER: readonly EnemyKind[] = ['basic', 'fast', 'rapid', 'armored'];

/** Píxeles de pantalla → sub-bloque del campo; `null` si está fuera del campo. */
export function subAt(px: number, py: number): { sx: number; sy: number } | null {
  const sx = Math.floor((px - FIELD_X) / EDITOR_SUB);
  const sy = Math.floor((py - FIELD_Y) / EDITOR_SUB);
  if (sx < 0 || sy < 0 || sx >= GRID_SUBS || sy >= GRID_SUBS) return null;
  return { sx, sy };
}

/** Terreno de la fila de la paleta que hay en (px, py); `null` si no hay ninguna. */
export function paletteAt(px: number, py: number): Terrain | null {
  if (px < PANEL_X || px >= PANEL_X + PANEL_W) return null;
  const row = Math.floor((py - PALETTE_Y) / PALETTE_ROW_H);
  if (row < 0 || row >= 6) return null;
  return row as Terrain;
}

/** Botón `−`/`+` del panel de oleada que hay en (px, py); `null` si no hay ninguno. */
export function waveHit(px: number, py: number): WaveHit | null {
  for (const [i, kind] of WAVE_ORDER.entries()) {
    const y = WAVE_PANEL.y + 24 + i * 14;
    const minusX = WAVE_PANEL.x + 120;
    const plusX = WAVE_PANEL.x + 140;
    if (px >= minusX && px < minusX + 12 && py >= y && py < y + 12) return { kind, delta: -1 };
    if (px >= plusX && px < plusX + 12 && py >= y && py < y + 12) return { kind, delta: 1 };
  }
  return null;
}
