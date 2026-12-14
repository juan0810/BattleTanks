/**
 * PRNG mulberry32 con el estado fuera (en GameState.rng), para que sea
 * serializable y reproducible: misma semilla ⇒ misma partida.
 */
export interface RngState {
  s: number;
}

export function createRng(seed: number): RngState {
  return { s: seed >>> 0 };
}

/** Devuelve un número en [0, 1) y avanza el estado. */
export function rngNext(rng: RngState): number {
  rng.s = (rng.s + 0x6d2b79f5) >>> 0;
  let t = rng.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Entero en [0, n). */
export function rngInt(rng: RngState, n: number): number {
  return Math.floor(rngNext(rng) * n);
}
