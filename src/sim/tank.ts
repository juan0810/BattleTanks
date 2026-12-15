import { cellToPx, getTile, rectBlockedForTank } from './map';
import { WEAPON_STATS } from './bullet';
import { ENEMY_STATS } from './enemies';
import {
  BASE_CELL,
  BULLET_SIZE,
  CELL,
  DIR_DX,
  DIR_DY,
  Dir,
  FIRE_COOLDOWN,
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
/** Velocidad del jugador en 1/16 px por tick (sustituye a PLAYER_SPEED). */
export const PLAYER_SPEED16 = 16;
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
    moveAcc: 0,
    aiTicks: 0,
    age: 0,
    blocked: false,
  };
  state.tanks.push(tank);
  player.tankId = tank.id;
  return tank;
}

function speedOf(tank: Tank): number {
  if (tank.side === 'player') return PLAYER_SPEED16;
  if (!tank.kind) throw new Error('Tanque enemigo sin tipo');
  return ENEMY_STATS[tank.kind].speed16;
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
  tank.moveAcc = 0;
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

/** ¿Está libre de tanques el cuadrado de 16×16 con esquina en (x, y)? No mira el terreno. */
export function isAreaFree(state: GameState, x: number, y: number): boolean {
  for (const tank of state.tanks) {
    if (overlaps(x, y, tank.x, tank.y)) return false;
  }
  return true;
}

/** Avanza según el acumulador de 1/16 px. Devuelve si se movió. */
function moveTank(state: GameState, tank: Tank, speed16: number): boolean {
  tank.moveAcc += speed16;
  const steps = tank.moveAcc >> 4;
  tank.moveAcc &= 15;
  let moved = false;
  for (let i = 0; i < steps; i++) {
    const nx = tank.x + DIR_DX[tank.dir];
    const ny = tank.y + DIR_DY[tank.dir];
    if (!canOccupy(state, tank, nx, ny)) {
      tank.moveAcc = 0;
      tank.blocked = true;
      return moved;
    }
    tank.x = nx;
    tank.y = ny;
    moved = true;
  }
  tank.blocked = false;
  return moved;
}

function isOnIce(state: GameState, tank: Tank): boolean {
  const sx = Math.floor((tank.x + CELL / 2 - 1) / SUB);
  const sy = Math.floor((tank.y + CELL / 2 - 1) / SUB);
  return getTile(state.map, sx, sy) === Terrain.Ice;
}

/** Calcula la posición inicial de una bala (esquina superior izquierda de 4x4) desde un tanque de 16x16. */
function bulletSpawnPos(tank: Tank): { x: number; y: number } {
  const muzzleOffset = (CELL - BULLET_SIZE) / 2;
  switch (tank.dir) {
    case Dir.Up:
      return { x: tank.x + muzzleOffset, y: tank.y };
    case Dir.Down:
      return { x: tank.x + muzzleOffset, y: tank.y + CELL - BULLET_SIZE };
    case Dir.Left:
      return { x: tank.x, y: tank.y + muzzleOffset };
    case Dir.Right:
      return { x: tank.x + CELL - BULLET_SIZE, y: tank.y + muzzleOffset };
  }
}

/** Intenta disparar. Devuelve true si ha creado una bala. */
export function tryFire(state: GameState, tank: Tank, events: SimEvent[]): boolean {
  if (state.status !== 'playing') return false;
  if (tank.cooldown !== 0) return false;
  const weapon =
    tank.side === 'enemy'
      ? {
          speed: tank.kind ? ENEMY_STATS[tank.kind].bulletSpeed : 2,
          maxBullets: 1,
          breaksRock: false,
        }
      : WEAPON_STATS[tank.weaponLevel];
  if (!weapon) return false;
  const ownBullets = state.bullets.filter((b) => b.ownerId === tank.id).length;
  if (ownBullets >= weapon.maxBullets) return false;

  const pos = bulletSpawnPos(tank);
  state.bullets.push({
    id: state.nextId++,
    ownerId: tank.id,
    ownerPlayer: tank.playerIndex,
    side: tank.side,
    x: pos.x,
    y: pos.y,
    dir: tank.dir,
    speed: weapon.speed,
    breaksRock: weapon.breaksRock,
  });
  tank.cooldown = FIRE_COOLDOWN;
  events.push({ type: 'shot', side: tank.side });
  return true;
}

/**
 * Mueve el tanque según `cmd`.
 *  - al cambiar de eje se alinea a la rejilla (`turnTank`);
 *  - no atraviesa terreno, bordes, la base ni otros tanques;
 *  - sobre hielo sigue resbalando unos ticks al soltar la dirección.
 *  - dispara con `cmd.fire` tras el movimiento.
 */
export function updateTank(state: GameState, tank: Tank, cmd: InputCmd, events: SimEvent[]): void {
  tank.age++;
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

  if (wantsMove) {
    if (moveTank(state, tank, speedOf(tank))) tank.moveTicks++;
    else tank.slideTicks = 0;
  } else {
    tank.blocked = false;
    tank.slideTicks = 0;
  }

  if (cmd.fire) tryFire(state, tank, events);
}
