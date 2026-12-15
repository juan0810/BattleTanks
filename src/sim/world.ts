import { createRng } from '../core/rng';
import { levelToTiles, type LevelData } from '../levels/format';
import { thinkEnemy } from './ai';
import { updateBullets } from './bullet';
import { createMap, fortifyBase } from './map';
import { updatePowerUps } from './powerups';
import { updateRules } from './rules';
import { updateSpawner } from './spawner';
import { spawnPlayerTank, updateTank } from './tank';
import { NO_INPUT, START_LIVES, Terrain, type GameState, type InputCmd, type SimEvent } from './types';

/** Crea el estado inicial de un nivel. `playerCount` deja la puerta abierta a 2 jugadores. */
export function createState(level: LevelData, seed: number, playerCount = 1): GameState {
  const map = createMap(levelToTiles(level));
  fortifyBase(map, Terrain.Brick);
  const state: GameState = {
    tick: 0,
    rng: createRng(seed),
    levelName: level.name,
    status: 'playing',
    map,
    baseAlive: true,
    players: [],
    tanks: [],
    bullets: [],
    powerUps: [],
    spawns: [],
    spawnPoint: 0,
    enemiesSpawned: 0,
    spawnQueue: level.wave.slice(),
    spawnTicks: 0,
    freezeTicks: 0,
    fortifyTicks: 0,
    nextId: 1,
  };
  for (let i = 0; i < playerCount; i++) {
    state.players.push({ lives: START_LIVES, score: 0, weaponLevel: 0, tankId: null, respawnTicks: 0 });
    spawnPlayerTank(state, i);
  }
  return state;
}

/**
 * Avanza la simulación un tick. `inputs[i]` es la entrada del jugador i.
 * Muta `state` y devuelve los eventos ocurridos en este tick.
 * Debe ser determinista: mismo estado + mismas entradas ⇒ mismo resultado.
 */
export function step(state: GameState, inputs: readonly InputCmd[]): SimEvent[] {
  const events: SimEvent[] = [];
  if (state.status !== 'playing') return events;

  state.tick++;
  updateSpawner(state, events);
  for (const tank of state.tanks.slice()) {
    const cmd = tank.side === 'player' ? (inputs[tank.playerIndex] ?? NO_INPUT) : thinkEnemy(state, tank);
    updateTank(state, tank, cmd, events);
  }
  updateBullets(state, events);
  updatePowerUps(state, events);
  updateRules(state, events);
  return events;
}

/** Hash FNV-1a del estado completo; sirve para tests de determinismo y detectar desincronización en red. */
export function hashState(state: GameState): number {
  const json = JSON.stringify(state);
  let h = 0x811c9dc5;
  for (let i = 0; i < json.length; i++) {
    h ^= json.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
