export const HISCORE_KEY = 'battletanks.hiScore';

export function loadHiScore(): number {
  try {
    const raw = globalThis.localStorage?.getItem(HISCORE_KEY);
    if (raw === null || raw === undefined) return 0;
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

export function saveHiScore(score: number): void {
  try {
    const current = loadHiScore();
    if (score > current) globalThis.localStorage?.setItem(HISCORE_KEY, String(Math.floor(score)));
  } catch {
    // Ignorar errores de storage (modo privado, cuota, etc.).
  }
}
