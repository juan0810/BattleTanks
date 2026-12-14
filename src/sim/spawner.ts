import type { GameState, SimEvent } from './types';

/**
 * PENDIENTE (fase 5): saca enemigos de `spawnQueue` y los coloca en el campo.
 * Contrato:
 *  - como mucho MAX_ENEMIES_ON_FIELD enemigos vivos a la vez;
 *  - rota entre ENEMY_SPAWN_CELLS y espera si el punto está ocupado;
 *  - intervalo entre apariciones controlado por `spawnTicks`;
 *  - marca algunos enemigos con `carriesPowerUp` usando el RNG del estado.
 */
export function updateSpawner(_state: GameState, _events: SimEvent[]): void {
  // Sin implementar todavía.
}
