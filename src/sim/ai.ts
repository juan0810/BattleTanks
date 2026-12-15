import { rngInt } from '../core/rng';
import { ENEMY_STATS } from './enemies';
import { BASE_CELL, CELL, Dir, NO_INPUT, type GameState, type InputCmd, type Tank } from './types';

export const HUNT_AFTER_TICKS = 8 * 60; // desde age: 0–8 s deambular
export const ASSAULT_AFTER_TICKS = 20 * 60; // desde age: 8–20 s cazar; después, asaltar
export const AI_MIN_TICKS = 32;
export const AI_MAX_TICKS = 96;

const ALT_DIRS: Dir[] = [Dir.Up, Dir.Right, Dir.Left];

interface Point {
  x: number;
  y: number;
}

function tankCenter(tank: Tank): Point {
  return { x: tank.x + CELL / 2, y: tank.y + CELL / 2 };
}

function baseCenter(): Point {
  return { x: BASE_CELL.x * CELL + CELL / 2, y: BASE_CELL.y * CELL + CELL / 2 };
}

/** Objetivo del enemigo según su edad: nada, jugador más cercano o base. */
function pickTarget(state: GameState, tank: Tank): Point | null {
  if (tank.age < HUNT_AFTER_TICKS) return null;
  if (tank.age >= ASSAULT_AFTER_TICKS) return baseCenter();

  let best: Point | null = null;
  let bestDist = Infinity;
  const me = tankCenter(tank);
  for (const other of state.tanks) {
    if (other.side !== 'player') continue;
    const c = tankCenter(other);
    const dist = Math.abs(c.x - me.x) + Math.abs(c.y - me.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = c;
    }
  }
  return best;
}

function dirTowardAxis(dx: number, dy: number, horizontal: boolean): Dir {
  if (horizontal) return dx < 0 ? Dir.Left : Dir.Right;
  return dy < 0 ? Dir.Up : Dir.Down;
}

/** Elige dirección según el objetivo y una tirada ya consumida. */
function chooseDir(state: GameState, tank: Tank, target: Point | null): Dir {
  const r = rngInt(state.rng, 4);
  if (!target) {
    if (r <= 1) return Dir.Down;
    return ALT_DIRS[rngInt(state.rng, 3)]!;
  }

  const me = tankCenter(tank);
  const dx = target.x - me.x;
  const dy = target.y - me.y;
  const majorHorizontal = Math.abs(dx) > Math.abs(dy);

  if (r === 3) return rngInt(state.rng, 4) as Dir;

  if (r === 2) {
    const minorHorizontal = !majorHorizontal;
    const dMinor = minorHorizontal ? dx : dy;
    if (dMinor === 0) return dirTowardAxis(dx, dy, majorHorizontal);
    return dirTowardAxis(dx, dy, minorHorizontal);
  }

  return dirTowardAxis(dx, dy, majorHorizontal);
}

function alignedForTurn(tank: Tank): boolean {
  return tank.x % 8 === 0 && tank.y % 8 === 0;
}

/** ¿El objetivo está delante y alineado con la caja 16×16 del tanque? */
function isAimedAt(tank: Tank, dir: Dir, target: Point): boolean {
  switch (dir) {
    case Dir.Up:
      return target.x >= tank.x && target.x < tank.x + CELL && target.y < tank.y;
    case Dir.Down:
      return target.x >= tank.x && target.x < tank.x + CELL && target.y > tank.y + CELL - 1;
    case Dir.Left:
      return target.y >= tank.y && target.y < tank.y + CELL && target.x < tank.x;
    case Dir.Right:
      return target.y >= tank.y && target.y < tank.y + CELL && target.x > tank.x + CELL - 1;
  }
}

function shouldFire(state: GameState, tank: Tank, dir: Dir, target: Point | null): boolean {
  if (target && isAimedAt(tank, dir, target)) return true;
  const kind = tank.kind ?? 'basic';
  return rngInt(state.rng, ENEMY_STATS[kind].fireOneIn) === 0;
}

/**
 * Decide la entrada de un tanque enemigo para este tick.
 * Fases por edad: deambular → perseguir al jugador más cercano → asaltar la base.
 * Cambia de dirección al chocar o cada cierto tiempo (alineado a la rejilla), usando el RNG del estado.
 * Dispara si tiene el objetivo a tiro o al azar según su tipo. No actúa con freeze activo.
 */
export function thinkEnemy(state: GameState, tank: Tank): InputCmd {
  if (state.freezeTicks > 0) return NO_INPUT;

  const target = pickTarget(state, tank);

  if (tank.aiTicks > 0) tank.aiTicks--;
  const shouldChange = tank.blocked || (tank.aiTicks === 0 && alignedForTurn(tank));
  let dir: Dir = tank.dir;
  if (shouldChange) {
    dir = chooseDir(state, tank, target);
    tank.aiTicks = AI_MIN_TICKS + rngInt(state.rng, AI_MAX_TICKS - AI_MIN_TICKS + 1);
  }

  return { dir, fire: shouldFire(state, tank, dir, target) };
}
