import { Dir, type EnemyKind, type GameState, type Tank } from './types';

export interface EnemyStats {
  /** Velocidad en 1/16 px por tick. */
  speed16: number;
  /** Velocidad de la bala en px/tick. */
  bulletSpeed: number;
  /** Dispara al azar con probabilidad 1/fireOneIn por tick. */
  fireOneIn: number;
  hp: number;
}

export const ENEMY_STATS: Record<EnemyKind, EnemyStats> = {
  basic: { speed16: 8, bulletSpeed: 2, fireOneIn: 64, hp: 1 },
  fast: { speed16: 24, bulletSpeed: 3, fireOneIn: 48, hp: 1 },
  rapid: { speed16: 12, bulletSpeed: 4, fireOneIn: 24, hp: 1 },
  armored: { speed16: 10, bulletSpeed: 3, fireOneIn: 40, hp: 4 },
};

/** Crea un enemigo en (x, y) mirando hacia abajo, lo añade a state.tanks y lo devuelve. */
export function spawnEnemy(state: GameState, kind: EnemyKind, x: number, y: number, carrier: boolean): Tank {
  const stats = ENEMY_STATS[kind];
  const tank: Tank = {
    id: state.nextId++,
    side: 'enemy',
    playerIndex: -1,
    kind,
    x,
    y,
    dir: Dir.Down,
    hp: stats.hp,
    weaponLevel: 0,
    cooldown: 0,
    shieldTicks: 0,
    slideTicks: 0,
    moveTicks: 0,
    carriesPowerUp: carrier,
    moveAcc: 0,
    aiTicks: 0,
    age: 0,
    blocked: false,
  };
  state.tanks.push(tank);
  return tank;
}
