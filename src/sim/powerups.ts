import {
  FORTIFY_POWERUP_TICKS,
  FREEZE_POWERUP_TICKS,
  MAX_WEAPON_LEVEL,
  POWER_UP_SCORE,
  POWER_UP_TTL,
  SHIELD_POWERUP_TICKS,
} from '../config/tuning';
import { rngInt } from '../core/rng';
import { baseRingSubs, setTile } from './map';
import {
  BASE_CELL,
  CELL,
  FIELD_PX,
  SUB,
  Terrain,
  type GameState,
  type PlayerState,
  type PowerUpKind,
  type SimEvent,
  type Tank,
} from './types';

export const POWER_UP_KINDS: readonly PowerUpKind[] = ['shield', 'weapon', 'freeze', 'fortify', 'bomb', 'life'];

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

export interface PowerUpContext {
  state: GameState;
  tank: Tank;
  player: PlayerState | undefined;
  events: SimEvent[];
}

export type PowerUpEffect = (ctx: PowerUpContext) => void;

export const POWER_UP_EFFECTS: Record<PowerUpKind, PowerUpEffect> = {
  shield: ({ tank }) => {
    tank.shieldTicks = SHIELD_POWERUP_TICKS;
  },
  weapon: ({ tank, player }) => {
    const nivel = Math.min(tank.weaponLevel + 1, MAX_WEAPON_LEVEL);
    tank.weaponLevel = nivel;
    if (player) player.weaponLevel = nivel;
  },
  freeze: ({ state }) => {
    state.freezeTicks = FREEZE_POWERUP_TICKS;
  },
  fortify: ({ state }) => {
    state.fortifyTicks = FORTIFY_POWERUP_TICKS;
    writeBaseRing(state, Terrain.Rock);
  },
  bomb: ({ state, events }) => {
    const enemies = state.tanks.filter((t) => t.side === 'enemy');
    state.tanks = state.tanks.filter((t) => t.side !== 'enemy');
    for (const enemy of enemies) {
      events.push({ type: 'explosion', x: enemy.x + CELL / 2, y: enemy.y + CELL / 2, big: true });
    }
  },
  life: ({ player }) => {
    if (player) player.lives++;
  },
};

function applyPowerUp(state: GameState, tank: Tank, kind: PowerUpKind, events: SimEvent[]): void {
  const player = state.players[tank.playerIndex];
  if (player) player.score += POWER_UP_SCORE;
  events.push({ type: 'powerUpTaken', kind, byPlayer: tank.playerIndex });
  POWER_UP_EFFECTS[kind]({ state, tank, player, events });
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
