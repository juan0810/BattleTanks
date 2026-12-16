import { rngInt } from '../core/rng';
import { baseRingSubs, setTile } from './map';
import { POWER_UP_SCORE } from './rules';
import {
  BASE_CELL,
  CELL,
  FIELD_PX,
  MAX_WEAPON_LEVEL,
  SUB,
  Terrain,
  type GameState,
  type PowerUpKind,
  type SimEvent,
  type Tank,
} from './types';

export const POWER_UP_KINDS: readonly PowerUpKind[] = ['shield', 'weapon', 'freeze', 'fortify', 'bomb', 'life'];

export const POWER_UP_TTL = 1200;
export const SHIELD_POWERUP_TICKS = 600;
export const FREEZE_POWERUP_TICKS = 600;
export const FORTIFY_POWERUP_TICKS = 1200;

const BASE_X0 = BASE_CELL.x * CELL - SUB;
const BASE_Y0 = BASE_CELL.y * CELL - SUB;
const BASE_W = CELL + 2 * SUB;
const BASE_H = CELL + SUB;
const ICON = CELL;

function overlapsRect(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
}

function buildValidPositions(): { x: number; y: number }[] {
  const positions: { x: number; y: number }[] = [];
  for (let y = 0; y <= FIELD_PX - ICON; y += SUB) {
    for (let x = 0; x <= FIELD_PX - ICON; x += SUB) {
      if (!overlapsRect(x, y, ICON, ICON, BASE_X0, BASE_Y0, BASE_W, BASE_H)) {
        positions.push({ x, y });
      }
    }
  }
  return positions;
}

const VALID_POWER_UP_POSITIONS = buildValidPositions();

/** Crea un power-up aleatorio (tipo, posición e id) que sustituye al que hubiera. */
export function spawnPowerUp(state: GameState, events: SimEvent[]): void {
  const kind = POWER_UP_KINDS[rngInt(state.rng, POWER_UP_KINDS.length)]!;
  const pos = VALID_POWER_UP_POSITIONS[rngInt(state.rng, VALID_POWER_UP_POSITIONS.length)]!;
  state.powerUps = [{ id: state.nextId++, kind, x: pos.x, y: pos.y, ttl: POWER_UP_TTL }];
  events.push({ type: 'powerUpSpawned', kind });
}

function writeBaseRing(state: GameState, terrain: Terrain): void {
  for (const sub of baseRingSubs()) {
    const occupied = state.tanks.some((tank) =>
      overlapsRect(tank.x, tank.y, CELL, CELL, sub.x * SUB, sub.y * SUB, SUB, SUB),
    );
    setTile(state.map, sub.x, sub.y, occupied ? Terrain.Empty : terrain);
  }
}

function applyPowerUp(state: GameState, tank: Tank, kind: PowerUpKind, events: SimEvent[]): void {
  const player = state.players[tank.playerIndex];
  if (player) player.score += POWER_UP_SCORE;
  events.push({ type: 'powerUpTaken', kind, byPlayer: tank.playerIndex });

  switch (kind) {
    case 'shield':
      tank.shieldTicks = SHIELD_POWERUP_TICKS;
      return;
    case 'weapon': {
      const nivel = Math.min(tank.weaponLevel + 1, MAX_WEAPON_LEVEL);
      tank.weaponLevel = nivel;
      if (player) player.weaponLevel = nivel;
      return;
    }
    case 'freeze':
      state.freezeTicks = FREEZE_POWERUP_TICKS;
      return;
    case 'fortify':
      state.fortifyTicks = FORTIFY_POWERUP_TICKS;
      writeBaseRing(state, Terrain.Rock);
      return;
    case 'bomb': {
      const enemies = state.tanks.filter((t) => t.side === 'enemy');
      state.tanks = state.tanks.filter((t) => t.side !== 'enemy');
      for (const enemy of enemies) {
        events.push({ type: 'explosion', x: enemy.x + CELL / 2, y: enemy.y + CELL / 2, big: true });
      }
      return;
    }
    case 'life':
      if (player) player.lives++;
      return;
  }
}

/** Recogida, caducidad y temporizador de fortificación de los power-ups. */
export function updatePowerUps(state: GameState, events: SimEvent[]): void {
  if (state.powerUps.length > 0) {
    const remaining: GameState['powerUps'] = [];
    for (const powerUp of state.powerUps) {
      const collector = state.tanks.find(
        (tank) => tank.side === 'player' && overlapsRect(tank.x, tank.y, CELL, CELL, powerUp.x, powerUp.y, ICON, ICON),
      );
      if (collector) {
        applyPowerUp(state, collector, powerUp.kind, events);
        continue;
      }
      powerUp.ttl--;
      if (powerUp.ttl > 0) remaining.push(powerUp);
    }
    state.powerUps = remaining;
  }

  if (state.fortifyTicks > 0) {
    state.fortifyTicks--;
    if (state.fortifyTicks === 0) writeBaseRing(state, Terrain.Brick);
  }
}
