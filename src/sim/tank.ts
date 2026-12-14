import { cellToPx, getTile, rectBlockedForTank } from './map';
import {
  BASE_CELL,
  CELL,
  DIR_DX,
  DIR_DY,
  Dir,
  PLAYER_SPAWN_CELLS,
  SUB,
  Terrain,
  type GameState,
  type InputCmd,
  type SimEvent,
  type Tank,
} from './types';

/** Ticks de escudo al aparecer. */
export const SPAWN_SHIELD_TICKS = 180;
/** Píxeles por tick del jugador. */
export const PLAYER_SPEED = 1;
/** Ticks que el tanque sigue resbalando sobre hielo al soltar la dirección. */
export const ICE_SLIDE_TICKS = 24;

/** Crea el tanque del jugador `playerIndex` en su punto de aparición. */
export function spawnPlayerTank(state: GameState, playerIndex: number): Tank {
  const player = state.players[playerIndex];
  const cell = PLAYER_SPAWN_CELLS[playerIndex];
  if (!player || !cell) throw new Error(`Jugador no válido: ${playerIndex}`);
  const tank: Tank = {
    id: state.nextId++,
    side: 'player',
    playerIndex,
    kind: null,
    x: cellToPx(cell.x),
    y: cellToPx(cell.y),
    dir: Dir.Up,
    hp: 1,
    weaponLevel: player.weaponLevel,
    cooldown: 0,
    shieldTicks: SPAWN_SHIELD_TICKS,
    slideTicks: 0,
    moveTicks: 0,
    carriesPowerUp: false,
  };
  state.tanks.push(tank);
  player.tankId = tank.id;
  return tank;
}

function speedOf(tank: Tank): number {
  // PENDIENTE (fase 5): velocidad por tipo de enemigo.
  return tank.side === 'player' ? PLAYER_SPEED : PLAYER_SPEED;
}

const isHorizontal = (dir: Dir): boolean => dir === Dir.Left || dir === Dir.Right;

/**
 * Gira el tanque. Si cambia de eje, alinea la otra coordenada al múltiplo de SUB
 * más cercano para que encaje por los pasillos de la rejilla.
 * La posición alineada siempre está dentro del hueco que ya ocupaba, así que nunca choca.
 */
export function turnTank(tank: Tank, dir: Dir): void {
  if (isHorizontal(dir) !== isHorizontal(tank.dir)) {
    if (isHorizontal(dir)) tank.y = Math.round(tank.y / SUB) * SUB;
    else tank.x = Math.round(tank.x / SUB) * SUB;
  }
  tank.dir = dir;
}

const overlaps = (ax: number, ay: number, bx: number, by: number): boolean =>
  ax < bx + CELL && bx < ax + CELL && ay < by + CELL && by < ay + CELL;

/** ¿Puede el tanque ocupar (x, y)? Comprueba terreno, bordes, base y otros tanques. */
function canOccupy(state: GameState, tank: Tank, x: number, y: number): boolean {
  if (rectBlockedForTank(state.map, x, y, CELL, CELL)) return false;
  if (overlaps(x, y, cellToPx(BASE_CELL.x), cellToPx(BASE_CELL.y))) return false;
  for (const other of state.tanks) {
    if (other === tank) continue;
    // Si ya estaban solapados (p. ej. al aparecer), se les deja separarse.
    if (overlaps(x, y, other.x, other.y) && !overlaps(tank.x, tank.y, other.x, other.y)) return false;
  }
  return true;
}

/** Avanza píxel a píxel hasta `speed` o hasta chocar. Devuelve si se movió. */
function moveTank(state: GameState, tank: Tank, speed: number): boolean {
  let moved = false;
  for (let i = 0; i < speed; i++) {
    const nx = tank.x + DIR_DX[tank.dir];
    const ny = tank.y + DIR_DY[tank.dir];
    if (!canOccupy(state, tank, nx, ny)) break;
    tank.x = nx;
    tank.y = ny;
    moved = true;
  }
  return moved;
}

function isOnIce(state: GameState, tank: Tank): boolean {
  const sx = Math.floor((tank.x + CELL / 2 - 1) / SUB);
  const sy = Math.floor((tank.y + CELL / 2 - 1) / SUB);
  return getTile(state.map, sx, sy) === Terrain.Ice;
}

/**
 * Mueve el tanque según `cmd`.
 *  - al cambiar de eje se alinea a la rejilla (`turnTank`);
 *  - no atraviesa terreno, bordes, la base ni otros tanques;
 *  - sobre hielo sigue resbalando unos ticks al soltar la dirección.
 * PENDIENTE (fase 4): disparo con `cmd.fire` (crear Bullet y emitir 'shot').
 */
export function updateTank(state: GameState, tank: Tank, cmd: InputCmd, _events: SimEvent[]): void {
  if (tank.shieldTicks > 0) tank.shieldTicks--;
  if (tank.cooldown > 0) tank.cooldown--;

  let wantsMove = false;
  if (cmd.dir !== null) {
    if (cmd.dir !== tank.dir) turnTank(tank, cmd.dir);
    wantsMove = true;
    tank.slideTicks = isOnIce(state, tank) ? ICE_SLIDE_TICKS : 0;
  } else if (tank.slideTicks > 0) {
    tank.slideTicks--;
    wantsMove = isOnIce(state, tank);
    if (!wantsMove) tank.slideTicks = 0;
  }

  if (wantsMove && moveTank(state, tank, speedOf(tank))) tank.moveTicks++;
  else tank.slideTicks = 0;
}
