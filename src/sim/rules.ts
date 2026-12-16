import { cellToPx } from './map';
import { isAreaFree, spawnPlayerTank } from './tank';
import {
  END_TICKS,
  EXTRA_LIFE_EVERY,
  GAME_OVER_TICKS,
  PLAYER_RESPAWN_TICKS,
  PLAYER_SPAWN_CELLS,
  type EnemyKind,
  type GameState,
  type SimEvent,
} from './types';

export const SCORE_BY_KIND: Record<EnemyKind, number> = {
  basic: 100,
  fast: 200,
  rapid: 300,
  armored: 400,
};

export const POWER_UP_SCORE = 500;

function startDefeat(state: GameState): void {
  if (state.gameOverTicks < 0) state.gameOverTicks = GAME_OVER_TICKS;
}

function startVictory(state: GameState): void {
  if (state.endTicks < 0) state.endTicks = END_TICKS;
}

/**
 * Temporizadores globales y condiciones de fin.
 * Puntuación/kills por baja enemiga, vida extra cada EXTRA_LIFE_EVERY, muerte/reaparición
 * del jugador, y victoria/derrota con retardos (la simulación sigue durante la cuenta atrás).
 */
export function updateRules(state: GameState, events: SimEvent[]): void {
  const diedThisTick = new Set<number>();
  for (const event of events) {
    if (event.type === 'playerKilled') {
      const player = state.players[event.playerIndex];
      if (!player || diedThisTick.has(event.playerIndex)) continue;
      diedThisTick.add(event.playerIndex);
      player.lives--;
      player.weaponLevel = 0;
      player.respawnTicks = PLAYER_RESPAWN_TICKS;
      continue;
    }
    if (event.type === 'enemyKilled') {
      const player = state.players[event.byPlayer];
      if (!player) continue;
      const points = SCORE_BY_KIND[event.kind];
      const before = player.score;
      player.score += points;
      player.kills[event.kind]++;
      if (Math.floor(player.score / EXTRA_LIFE_EVERY) > Math.floor(before / EXTRA_LIFE_EVERY)) {
        player.lives++;
        events.push({ type: 'extraLife', playerIndex: event.byPlayer });
      }
    }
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

  if (state.status === 'playing') {
    const noPlayersLeft = state.players.length > 0 && state.players.every((p) => p.lives === 0 && p.tankId === null);
    const defeat = !state.baseAlive || noPlayersLeft;
    const noEnemiesLeft =
      state.spawnQueue.length === 0 && state.spawns.length === 0 && !state.tanks.some((t) => t.side === 'enemy');
    const victory = noEnemiesLeft;

    const noTimerActive = state.gameOverTicks < 0 && state.endTicks < 0;
    if (defeat && noTimerActive) {
      startDefeat(state);
    } else if (victory && noTimerActive) {
      startVictory(state);
    }
  }

  if (state.gameOverTicks > 0) {
    state.gameOverTicks--;
    if (state.gameOverTicks === 0) {
      state.status = 'lost';
      state.gameOverTicks = -1;
      events.push({ type: 'gameOver' });
    }
  }
  if (state.gameOverTicks < 0 && state.endTicks > 0) {
    state.endTicks--;
    if (state.endTicks === 0) {
      state.status = 'won';
      state.endTicks = -1;
      events.push({ type: 'stageClear' });
    }
  }

  if (state.freezeTicks > 0) state.freezeTicks--;
}
