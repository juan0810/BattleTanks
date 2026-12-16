/** Lógica pura de animaciones visuales (sin DOM ni canvas). */

export const WATER_FRAME_TICKS = 32;
export const POWER_UP_BLINK_TICKS = 180;
export const FORTIFY_BLINK_TICKS = 180;
export const FORTIFY_BLINK_EVERY = 16;

export function waterFrame(tick: number): 0 | 1 {
  return (Math.floor(tick / WATER_FRAME_TICKS) & 1) as 0 | 1;
}

export function powerUpVisible(ttl: number): boolean {
  if (ttl <= 0) return false;
  if (ttl > POWER_UP_BLINK_TICKS) return true;
  return ((ttl >> 2) & 1) === 1;
}

export function fortifyShowsBrick(fortifyTicks: number): boolean {
  return fortifyTicks > 0 && fortifyTicks <= FORTIFY_BLINK_TICKS && ((fortifyTicks >> 4) & 1) === 1;
}
