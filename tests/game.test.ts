import { describe, expect, it } from 'vitest';
import { BUILTIN_LEVELS } from '../src/levels/builtin';
import { MAX_ENEMIES_ON_FIELD, START_LIVES } from '../src/config/tuning';
import type { GameState } from '../src/sim/types';
import { createState, hashState, step } from '../src/sim/world';
import { cmd, run } from './helpers';

const level = BUILTIN_LEVELS[0]!;
const FULL_GAME_TICKS = 3600;
const SHOT_EVERY_TICKS = 30;

/** Juega una partida con el jugador quieto, disparando cada 30 ticks. */
function playFullGame(seed: number, onTick?: (state: GameState) => void): GameState {
  const state = createState(level, seed, [{ lives: START_LIVES, score: 0, weaponLevel: 0 }]);
  for (let tick = 0; tick < FULL_GAME_TICKS; tick++) {
    step(state, [cmd(null, tick % SHOT_EVERY_TICKS === 0)]);
    onTick?.(state);
  }
  return state;
}

/** Recoge hash, posiciones enteras y pico de enemigos en cada tick de la partida. */
function checkFullGame(seed: number): { hash: number; integerPositions: boolean; maxEnemies: number } {
  let integerPositions = true;
  let maxEnemies = 0;
  const state = playFullGame(seed, (current) => {
    integerPositions &&=
      current.tanks.every((t) => Number.isInteger(t.x) && Number.isInteger(t.y)) &&
      current.bullets.every((b) => Number.isInteger(b.x) && Number.isInteger(b.y));
    maxEnemies = Math.max(maxEnemies, current.tanks.filter((t) => t.side === 'enemy').length + current.spawns.length);
  });
  return { hash: hashState(state), integerPositions, maxEnemies };
}

describe('integración: partida completa con IA', () => {
  it('es determinista con 3.600 ticks de partida', () => {
    const first = checkFullGame(1);
    const repeated = checkFullGame(1);
    const other = checkFullGame(2);

    expect(first.integerPositions).toBe(true);
    expect(first.hash).toBe(repeated.hash);
    expect(first.hash).not.toBe(other.hash);
  });

  it('nunca supera 4 enemigos en campo, contando las apariciones', () => {
    expect(checkFullGame(1).maxEnemies).toBeLessThanOrEqual(MAX_ENEMIES_ON_FIELD);
  });

  it('nace la oleada completa en el orden del nivel', () => {
    const state = createState(level, 1, [{ lives: START_LIVES, score: 0, weaponLevel: 0 }]);
    const born: string[] = [];
    for (let tick = 0; tick < 5000 && born.length < level.wave.length; tick++) {
      step(state, [cmd(null)]);
      for (const tank of state.tanks) {
        if (tank.side === 'enemy') born.push(tank.kind ?? 'basic');
      }
      state.tanks = state.tanks.filter((tank) => tank.side !== 'enemy');
    }
    expect(born).toEqual(level.wave);
  });

  it('mantiene enteras las posiciones de tanques y balas', () => {
    expect(checkFullGame(1).integerPositions).toBe(true);
  });

  it('pierde la partida antes de 20.000 ticks sin moverse ni disparar', () => {
    const state = createState(level, 1, [{ lives: START_LIVES, score: 0, weaponLevel: 0 }]);
    run(state, cmd(null), 20_000);
    expect(state.status).toBe('lost');
  });
});
