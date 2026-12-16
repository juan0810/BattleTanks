import { rngInt } from '../core/rng';
import { BASE_CELL, CELL, FIELD_PX, SUB, type GameState, type PowerUpKind, type SimEvent } from './types';

export const POWER_UP_KINDS: readonly PowerUpKind[] = ['shield', 'weapon', 'freeze', 'fortify', 'bomb', 'life'];

export const POWER_UP_TTL = 1200;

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

/** Caducidad de los power-ups: ttl-- y elimina los que llegan a 0 (sin evento). */
export function updatePowerUps(state: GameState, _events: SimEvent[]): void {
  if (state.powerUps.length === 0) return;
  const next: GameState['powerUps'] = [];
  for (const powerUp of state.powerUps) {
    powerUp.ttl--;
    if (powerUp.ttl > 0) next.push(powerUp);
  }
  state.powerUps = next;
}
