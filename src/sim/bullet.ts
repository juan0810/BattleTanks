import type { GameState, SimEvent } from './types';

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
