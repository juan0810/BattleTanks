import { START_LIVES } from '../src/config/tuning';
import { levelFromCells } from '../src/levels/format';
import {
  Dir,
  type EnemyKind,
  type GameState,
  type InputCmd,
  type SimEvent,
  type Side,
  type Tank,
} from '../src/sim/types';
import { createState, step } from '../src/sim/world';

/**
 * Estado de partida de 1 jugador, con semilla 1, oleada ['basic'] y un mapa de 13×13 celdas vacías,
 * salvo las celdas indicadas como `'x,y' → carácter` de levelFromCells ('B', 'R', 'W', 'G', 'I').
 */
export function stateWith(cells: Record<string, string> = {}): GameState {
  const rows = Array.from({ length: 13 }, (_, y) =>
    Array.from({ length: 13 }, (_, x) => cells[`${x},${y}`] ?? '.').join(''),
  );
  return createState(levelFromCells('test', rows, ['basic']), 1, [{ lives: START_LIVES, score: 0, weaponLevel: 0 }]);
}

/** Comando de entrada. */
export function cmd(dir: Dir | null, fire = false): InputCmd {
  return { dir, fire };
}

/** Ejecuta `ticks` pasos de simulación con la misma entrada para el jugador 0. Devuelve todos los eventos emitidos. */
export function run(state: GameState, input: InputCmd, ticks: number): SimEvent[] {
  const events: SimEvent[] = [];
  for (let i = 0; i < ticks; i++) events.push(...step(state, [input]));
  return events;
}

/**
 * Añade un tanque a `state.tanks` con id = state.nextId++ y lo devuelve.
 * Valores por defecto: dir Up, hp 1, weaponLevel 0, cooldown 0, shieldTicks 0, slideTicks 0,
 * moveTicks 0, carriesPowerUp false, moveAcc 0, aiTicks 0, age 0, blocked false;
 * playerIndex -1 y kind 'basic' si side es 'enemy'.
 * `overrides` sobrescribe cualquier campo salvo id y side.
 */
export function addTank(
  state: GameState,
  side: Side,
  x: number,
  y: number,
  overrides: Partial<Omit<Tank, 'id' | 'side'>> = {},
): Tank {
  const id = state.nextId++;
  const defaultEnemyKind: EnemyKind = 'basic';
  const tank: Tank = {
    playerIndex: side === 'enemy' ? -1 : 0,
    kind: side === 'enemy' ? defaultEnemyKind : null,
    x,
    y,
    dir: Dir.Up,
    hp: 1,
    weaponLevel: 0,
    cooldown: 0,
    shieldTicks: 0,
    slideTicks: 0,
    moveTicks: 0,
    carriesPowerUp: false,
    moveAcc: 0,
    aiTicks: 0,
    age: 0,
    blocked: false,
    ...overrides,
    id,
    side,
  };
  state.tanks.push(tank);
  return tank;
}
