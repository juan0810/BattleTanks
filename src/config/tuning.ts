export const FIRE_COOLDOWN = 8;
export const PLAYER_SPEED16 = 16;
export const SPAWN_SHIELD_TICKS = 180;
export const ICE_SLIDE_TICKS = 24;

export const START_LIVES = 3;
export const MAX_WEAPON_LEVEL = 3;
export const EXTRA_LIFE_EVERY = 20000;
export const POWER_UP_SCORE = 500;

export const MAX_ENEMIES_ON_FIELD = 4;
export const ENEMIES_PER_LEVEL = 20;
export const SPAWN_ANIM_TICKS = 60;
export const SPAWN_INTERVAL = 190;
export const SPAWN_INTERVAL_STEP = 8;
export const SPAWN_INTERVAL_MIN = 90;
export const CARRIER_NUMBERS = [4, 11, 18] as const;

export const PLAYER_RESPAWN_TICKS = 60;
export const END_TICKS = 180;
export const GAME_OVER_TICKS = 180;

export const HUNT_AFTER_TICKS = 8 * 60;
export const ASSAULT_AFTER_TICKS = 20 * 60;
export const AI_MIN_TICKS = 32;
export const AI_MAX_TICKS = 96;

export const POWER_UP_TTL = 1200;
export const SHIELD_POWERUP_TICKS = 600;
export const FREEZE_POWERUP_TICKS = 600;
export const FORTIFY_POWERUP_TICKS = 1200;

/** Ticks entre apariciones de enemigo según el índice de nivel (mínimo SPAWN_INTERVAL_MIN). */
export function spawnIntervalFor(levelIndex: number): number {
  return Math.max(SPAWN_INTERVAL_MIN, SPAWN_INTERVAL - SPAWN_INTERVAL_STEP * levelIndex);
}
