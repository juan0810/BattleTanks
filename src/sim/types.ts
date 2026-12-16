/**
 * Tipos y constantes de la simulación.
 * Todo lo que hay en `sim/` es determinista: sin DOM, sin Date, sin Math.random.
 * El estado es JSON plano para poder serializarlo (guardado, red, hash).
 */

export const TICK_RATE = 60;

/** Tamaño en píxeles de un sub-bloque (un cuarto de celda). */
export const SUB = 8;
/** Tamaño en píxeles de una celda (y de un tanque). */
export const CELL = 16;
export const GRID_CELLS = 13;
export const GRID_SUBS = GRID_CELLS * 2;
export const FIELD_PX = GRID_CELLS * CELL;

export const Dir = { Up: 0, Right: 1, Down: 2, Left: 3 } as const;
export type Dir = (typeof Dir)[keyof typeof Dir];

export const DIR_DX = [0, 1, 0, -1] as const;
export const DIR_DY = [-1, 0, 1, 0] as const;

export const Terrain = {
  Empty: 0,
  Brick: 1,
  Rock: 2,
  Water: 3,
  Bush: 4,
  Ice: 5,
} as const;
export type Terrain = (typeof Terrain)[keyof typeof Terrain];

export type EnemyKind = 'basic' | 'fast' | 'rapid' | 'armored';
export type PowerUpKind = 'shield' | 'weapon' | 'freeze' | 'fortify' | 'bomb' | 'life';
export type Side = 'player' | 'enemy';

/** Entrada de un jugador para un tick. Es lo único que viajará por red. */
export interface InputCmd {
  dir: Dir | null;
  fire: boolean;
}

export const NO_INPUT: InputCmd = { dir: null, fire: false };

export interface TileMap {
  /** GRID_SUBS × GRID_SUBS valores de Terrain, por filas. */
  tiles: number[];
}

export interface Tank {
  id: number;
  side: Side;
  /** Índice en `GameState.players`, o -1 si es enemigo. */
  playerIndex: number;
  kind: EnemyKind | null;
  /** Esquina superior izquierda, en píxeles del campo. */
  x: number;
  y: number;
  dir: Dir;
  hp: number;
  weaponLevel: number;
  cooldown: number;
  shieldTicks: number;
  /** Ticks que seguirá resbalando sobre hielo al soltar la dirección. */
  slideTicks: number;
  /** Ticks que lleva moviéndose; anima las orugas. */
  moveTicks: number;
  carriesPowerUp: boolean;
  /** Resto de movimiento en 1/16 px (ADR-0008). */
  moveAcc: number;
  /** Ticks hasta que la IA se replantee la dirección. Solo enemigos. */
  aiTicks: number;
  /** Ticks desde que nació. */
  age: number;
  /** En el último tick intentó avanzar un píxel y chocó. */
  blocked: boolean;
}

export const BULLET_SIZE = 4; // caja de colisión de 4×4 px
export const FIRE_COOLDOWN = 8; // ticks tras cada disparo

export interface Bullet {
  id: number;
  ownerId: number;
  side: Side;
  x: number;
  y: number;
  dir: Dir;
  speed: number;
  breaksRock: boolean;
  /** playerIndex del tanque que disparó, o -1 si es enemigo. Sirve para puntuar aunque el tirador ya no exista. */
  ownerPlayer: number;
}

/** Aparición en curso (estrella parpadeante). Reserva su punto de aparición. */
export interface Spawn {
  x: number;
  y: number;
  /** Ticks que faltan para que nazca el tanque. */
  ticks: number;
  kind: EnemyKind;
  carrier: boolean;
}

export interface PowerUp {
  id: number;
  kind: PowerUpKind;
  x: number;
  y: number;
  ttl: number;
}

export interface PlayerSeed {
  lives: number;
  score: number;
  weaponLevel: number;
}

export interface PlayerState {
  lives: number;
  score: number;
  weaponLevel: number;
  tankId: number | null;
  respawnTicks: number;
  /** Bajas por tipo en el nivel actual (para el recuento). No pasa de nivel. */
  kills: Record<EnemyKind, number>;
}

export type GameStatus = 'playing' | 'won' | 'lost';

export interface GameState {
  tick: number;
  rng: { s: number };
  levelName: string;
  status: GameStatus;
  map: TileMap;
  baseAlive: boolean;
  players: PlayerState[];
  tanks: Tank[];
  bullets: Bullet[];
  powerUps: PowerUp[];
  spawns: Spawn[];
  /** Índice en ENEMY_SPAWN_ORDER del siguiente punto que se probará. */
  spawnPoint: number;
  /** Enemigos sacados ya de spawnQueue (apariciones incluidas). */
  enemiesSpawned: number;
  spawnQueue: EnemyKind[];
  spawnTicks: number;
  freezeTicks: number;
  fortifyTicks: number;
  nextId: number;
  /** Índice de nivel dentro de la campaña (0 = primer nivel). */
  levelIndex: number;
  /** Cuenta atrás de victoria; -1 = inactivo. */
  endTicks: number;
  /** Cuenta atrás de derrota; -1 = inactivo. */
  gameOverTicks: number;
  /** Se pone a true si se destruye cualquier ladrillo del anillo de la base. */
  baseBrickDamaged: boolean;
}

/** Eventos que la simulación emite en cada tick; los consumen render y audio. */
export type SimEvent =
  | { type: 'shot'; side: Side }
  | { type: 'brickHit'; x: number; y: number }
  | { type: 'rockHit'; x: number; y: number }
  | { type: 'explosion'; x: number; y: number; big: boolean }
  | { type: 'enemyKilled'; kind: EnemyKind; byPlayer: number }
  | { type: 'playerKilled'; playerIndex: number }
  | { type: 'powerUpSpawned'; kind: PowerUpKind }
  | { type: 'powerUpTaken'; kind: PowerUpKind; byPlayer: number }
  | { type: 'baseDestroyed' }
  | { type: 'stageClear' }
  | { type: 'gameOver' }
  | { type: 'extraLife'; playerIndex: number };

/** Posiciones fijas del campo, en celdas. */
export const BASE_CELL = { x: 6, y: 12 } as const;
export const PLAYER_SPAWN_CELLS = [
  { x: 4, y: 12 },
  { x: 8, y: 12 },
] as const;
export const ENEMY_SPAWN_CELLS = [
  { x: 0, y: 0 },
  { x: 6, y: 0 },
  { x: 12, y: 0 },
] as const;

export const MAX_ENEMIES_ON_FIELD = 4;
export const ENEMIES_PER_LEVEL = 20;
export const START_LIVES = 3;
export const MAX_WEAPON_LEVEL = 3;
export const SPAWN_ANIM_TICKS = 60;
export const SPAWN_INTERVAL = 190;
/** Índices de ENEMY_SPAWN_CELLS en orden de uso: centro → derecha → izquierda. */
export const ENEMY_SPAWN_ORDER = [1, 2, 0] as const;
/** Números (desde 1) de la oleada que llevan power-up. */
export const CARRIER_NUMBERS = [4, 11, 18] as const;
export const PLAYER_RESPAWN_TICKS = 60;
export const END_TICKS = 180;
export const GAME_OVER_TICKS = 180;
export const EXTRA_LIFE_EVERY = 20000;
