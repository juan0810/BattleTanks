import { cellToPx } from './map';
import { isAreaFree, spawnPlayerTank } from './tank';
import { PLAYER_RESPAWN_TICKS, PLAYER_SPAWN_CELLS, type EnemyKind, type GameState, type SimEvent } from './types';

export const SCORE_BY_KIND: Record<EnemyKind, number> = {
  basic: 100,
  fast: 200,
  rapid: 300,
  armored: 400,
};

export const POWER_UP_SCORE = 500;

/**
 * Temporizadores globales y condiciones de fin.
 * Hace (fase 05): muertes del jugador (vidas, arma y respawn), reaparición con escudo,
 * derrota por vidas y cuenta atrás de `freezeTicks`.
 * Pendiente (fase 06): puntuación, `gameOver`/`stageClear` con sus retardos y condición de victoria.
 * Pendiente (fase 07): `fortifyTicks`.
 */
export function updateRules(state: GameState, events: SimEvent[]): void {
  const diedThisTick = new Set<number>();
  for (const event of events) {
    if (event.type !== 'playerKilled') continue;
    const player = state.players[event.playerIndex];
    if (!player || diedThisTick.has(event.playerIndex)) continue;
    diedThisTick.add(event.playerIndex);
    player.lives--;
    player.weaponLevel = 0;
    player.respawnTicks = PLAYER_RESPAWN_TICKS;
  }

  for (let i = 0; i < state.players.length; i++) {
    const player = state.players[i]!;
    if (diedThisTick.has(i)) continue;
    if (player.tankId !== null || player.lives <= 0) continue;
    if (player.respawnTicks > 0) player.respawnTicks--;
    if (player.respawnTicks === 0) {
      const cell = PLAYER_SPAWN_CELLS[i];
      if (cell && isAreaFree(state, cellToPx(cell.x), cellToPx(cell.y))) {
        spawnPlayerTank(state, i);
      }
    }
  }

  if (state.players.length > 0 && state.players.every((p) => p.lives === 0 && p.tankId === null)) {
    state.status = 'lost';
  }

  if (state.freezeTicks > 0) state.freezeTicks--;
}
