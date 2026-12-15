import type { GameState, SimEvent } from './types';

export interface WeaponStats {
  speed: number;
  maxBullets: number;
  breaksRock: boolean;
}

/** Índice = nivel de arma (0..MAX_WEAPON_LEVEL). */
export const WEAPON_STATS: readonly WeaponStats[] = [
  { speed: 2, maxBullets: 1, breaksRock: false },
  { speed: 4, maxBullets: 1, breaksRock: false },
  { speed: 4, maxBullets: 2, breaksRock: false },
  { speed: 4, maxBullets: 2, breaksRock: true },
];

/**
 * PENDIENTE (fase 4): avanza todas las balas y resuelve sus colisiones.
 * Contrato:
 *  - terreno: `damageTile` sobre los dos sub-bloques del frente → 'brickHit' / 'rockHit';
 *  - bala contra bala de bando contrario: se anulan;
 *  - bala contra tanque: resta hp (respeta `shieldTicks`), emite 'explosion' y
 *    'enemyKilled' / 'playerKilled'; si el enemigo `carriesPowerUp`, genera un power-up;
 *  - bala contra la base: `baseAlive = false`, emite 'baseDestroyed';
 *  - al salir del campo, la bala desaparece.
 */
export function updateBullets(_state: GameState, _events: SimEvent[]): void {
  // Sin implementar todavía.
}
