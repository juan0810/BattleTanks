import { NO_INPUT, type GameState, type InputCmd, type Tank } from './types';

/**
 * PENDIENTE (fase 5): decide la entrada de un tanque enemigo para este tick.
 * Contrato:
 *  - tres fases según el avance del nivel: deambular → perseguir al jugador → ir a la base;
 *  - cambiar de dirección al chocar o cada cierto tiempo, con el RNG del estado;
 *  - disparo aleatorio; no actuar mientras `freezeTicks > 0`.
 * Devuelve un InputCmd igual que el de un jugador, así la simulación trata
 * a todos los tanques por el mismo camino.
 */
export function thinkEnemy(_state: GameState, _tank: Tank): InputCmd {
  return NO_INPUT;
}
