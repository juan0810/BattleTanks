import { FIELD_X, FIELD_Y } from '../render/layout';
import { GRID_SUBS, SUB, type Terrain } from '../sim/types';

/** Panel lateral del editor. */
export const PANEL_X = 220;
export const PANEL_W = 36;

/** Paleta de terrenos del panel lateral. */
export const PALETTE_Y = 32;
export const PALETTE_ROW_H = 14;

/** Píxeles de pantalla → sub-bloque del campo; `null` si está fuera del campo. */
export function subAt(px: number, py: number): { sx: number; sy: number } | null {
  const sx = Math.floor((px - FIELD_X) / SUB);
  const sy = Math.floor((py - FIELD_Y) / SUB);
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
