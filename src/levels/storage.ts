import { validateLevel, type LevelData } from './format';

const KEY = 'battletanks.userLevels';

/** Niveles creados con el editor, guardados en localStorage. */
export function loadUserLevels(): LevelData[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const list: unknown = JSON.parse(raw);
    return Array.isArray(list) ? list.map(validateLevel) : [];
  } catch {
    return [];
  }
}

/** Guarda el nivel; si ya existe uno con el mismo nombre, lo reemplaza. */
export function saveUserLevel(level: LevelData): void {
  const levels = loadUserLevels().filter((l) => l.name !== level.name);
  levels.push(validateLevel(level));
  localStorage.setItem(KEY, JSON.stringify(levels));
}

export function deleteUserLevel(name: string): void {
  const levels = loadUserLevels().filter((l) => l.name !== name);
  localStorage.setItem(KEY, JSON.stringify(levels));
}

export function exportLevel(level: LevelData): string {
  return JSON.stringify(level, null, 2);
}

export function importLevel(json: string): LevelData {
  return validateLevel(JSON.parse(json));
}
