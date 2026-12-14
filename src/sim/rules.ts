import type { EnemyKind, GameState, SimEvent } from './types';

export const SCORE_BY_KIND: Record<EnemyKind, number> = {
  basic: 100,
  fast: 200,
  rapid: 300,
  armored: 400,
};

export const POWER_UP_SCORE = 500;

/**
 * PENDIENTE (fases 5 y 6): temporizadores globales y condiciones de fin.
 * Contrato:
 *  - descontar `freezeTicks`, `fortifyTicks` y los `respawnTicks` de cada jugador;
 *  - reaparecer al jugador si le quedan vidas;
 *  - derrota ('gameOver') si la base cae o no quedan vidas;
 *  - victoria ('stageClear') si `spawnQueue` está vacía y no quedan enemigos.
 */
export function updateRules(_state: GameState, _events: SimEvent[]): void {
  // Sin implementar todavía.
}
