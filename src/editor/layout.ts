import { FIELD_X, FIELD_Y } from '../render/layout';
import { GRID_SUBS, SUB } from '../sim/types';

/** Panel lateral del editor. */
export const PANEL_X = 220;
export const PANEL_W = 36;

/** Píxeles de pantalla → sub-bloque del campo; `null` si está fuera del campo. */
export function subAt(px: number, py: number): { sx: number; sy: number } | null {
  const sx = Math.floor((px - FIELD_X) / SUB);
  const sy = Math.floor((py - FIELD_Y) / SUB);
  if (sx < 0 || sy < 0 || sx >= GRID_SUBS || sy >= GRID_SUBS) return null;
  return { sx, sy };
}
