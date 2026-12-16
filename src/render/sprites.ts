import { BULLET_SIZE, CELL, Dir, SUB, Terrain, type EnemyKind, type PowerUpKind } from '../sim/types';
import type { EnemyPaletteKey } from './tankLook';

type Canvas = HTMLCanvasElement;

export interface Sprites {
  /** Un tile de SUB×SUB por tipo de terreno (el vacío no tiene). */
  tiles: Partial<Record<Terrain, Canvas>>;
  /** 2 fotogramas de agua de SUB×SUB. */
  water: Canvas[];
  base: Canvas;
  baseDestroyed: Canvas;
  /** tanks[dirección][fotograma de oruga 0|1] del jugador */
  tanks: Canvas[][];
  /** enemies[tipo][paleta][dirección][fotograma] */
  enemies: Record<EnemyKind, Record<EnemyPaletteKey, Canvas[][]>>;
  /** Sprite de BULLET_SIZE×BULLET_SIZE por dirección (índice = Dir). */
  bullets: Canvas[];
  /** 4 fotogramas de 16×16, del más pequeño al más grande. */
  spawnStar: Canvas[];
  /** Icono de enemigo pendiente, 7×7. */
  enemyIcon: Canvas;
  /** Iconos de power-up de 16×16, por tipo. */
  powerUps: Record<PowerUpKind, Canvas>;
}

interface TankPalette {
  dark: string;
  body: string;
  light: string;
}

type TankKind = EnemyKind | 'player';

const PLAYER_PALETTE: TankPalette = { dark: '#7a5a08', body: '#e0b020', light: '#fff0a0' };

const ENEMY_PALETTES: Record<EnemyPaletteKey, TankPalette> = {
  silver: { dark: '#505860', body: '#b8c0c8', light: '#ffffff' },
  red: { dark: '#701010', body: '#d83030', light: '#ff9090' },
  armor4: { dark: '#344010', body: '#6b7d2a', light: '#b8c870' },
  armor3: { dark: '#4a5020', body: '#8a9450', light: '#d0d8a0' },
  armor2: { dark: '#585c48', body: '#a0a890', light: '#e8ece0' },
};

function drawTreads(ctx: CanvasRenderingContext2D, p: TankPalette, frame: number, leftX: number, width: number): void {
  for (const tx of [leftX, 16 - leftX - width]) {
    ctx.fillStyle = p.dark;
    ctx.fillRect(tx, 2, width, 13);
    ctx.fillStyle = p.body;
    for (let y = 2 + frame; y < 15; y += 2) ctx.fillRect(tx, y, width, 1);
  }
}

/** Tanque mirando hacia arriba: orugas, casco, torreta y cañón según silueta. */
function tankUp(kind: TankKind, p: TankPalette, frame: number): (ctx: CanvasRenderingContext2D) => void {
  return (ctx) => {
    if (kind === 'player') {
      drawTreads(ctx, p, frame, 1, 4);
      ctx.fillStyle = p.body;
      ctx.fillRect(4, 4, 8, 10);
      ctx.fillStyle = p.light;
      ctx.fillRect(4, 4, 8, 1);
      ctx.fillStyle = p.dark;
      ctx.fillRect(5, 6, 6, 6);
      ctx.fillStyle = p.body;
      ctx.fillRect(6, 7, 4, 4);
      ctx.fillStyle = p.light;
      ctx.fillRect(7, 0, 2, 8);
      return;
    }

    if (kind === 'basic') {
      drawTreads(ctx, p, frame, 1, 4);
      ctx.fillStyle = p.body;
      ctx.fillRect(4, 4, 8, 10);
      ctx.fillStyle = p.light;
      ctx.fillRect(4, 4, 8, 1);
      ctx.fillStyle = p.dark;
      ctx.fillRect(5, 6, 6, 6);
      ctx.fillStyle = p.body;
      ctx.fillRect(6, 7, 4, 4);
      ctx.fillStyle = p.light;
      // Cañón corto: no pasa de 4 px por delante del casco.
      ctx.fillRect(7, 2, 2, 6);
      return;
    }

    if (kind === 'fast') {
      drawTreads(ctx, p, frame, 1, 3);
      ctx.fillStyle = p.body;
      ctx.fillRect(5, 4, 6, 10);
      ctx.fillStyle = p.light;
      ctx.fillRect(5, 4, 6, 1);
      ctx.fillStyle = p.dark;
      ctx.fillRect(6, 7, 4, 5);
      ctx.fillStyle = p.body;
      ctx.fillRect(7, 8, 2, 3);
      ctx.fillStyle = p.light;
      ctx.fillRect(7, 1, 2, 7);
      return;
    }

    if (kind === 'rapid') {
      drawTreads(ctx, p, frame, 1, 4);
      ctx.fillStyle = p.body;
      ctx.fillRect(4, 4, 8, 10);
      ctx.fillStyle = p.light;
      ctx.fillRect(4, 4, 8, 1);
      ctx.fillStyle = p.dark;
      ctx.fillRect(5, 6, 6, 6);
      ctx.fillStyle = p.body;
      ctx.fillRect(6, 7, 4, 4);
      ctx.fillStyle = p.light;
      // Cañón largo: llega al borde superior.
      ctx.fillRect(7, 0, 2, 8);
      return;
    }

    // armored: casco ancho (10 px) con placas.
    drawTreads(ctx, p, frame, 1, 4);
    ctx.fillStyle = p.body;
    ctx.fillRect(3, 3, 10, 11);
    ctx.fillStyle = p.light;
    ctx.fillRect(3, 4, 10, 1);
    ctx.fillRect(3, 7, 10, 1);
    ctx.fillStyle = p.dark;
    ctx.fillRect(5, 8, 6, 5);
    ctx.fillStyle = p.body;
    ctx.fillRect(6, 9, 4, 3);
    ctx.fillStyle = p.light;
    ctx.fillRect(7, 1, 2, 7);
  };
}

/** Copia `src` girada `quarterTurns` × 90° (exacto en píxeles). */
function rotated(src: Canvas, quarterTurns: number): Canvas {
  return make(src.width, src.height, (ctx) => {
    ctx.imageSmoothingEnabled = false;
    ctx.translate(src.width / 2, src.height / 2);
    ctx.rotate((quarterTurns * Math.PI) / 2);
    ctx.drawImage(src, -src.width / 2, -src.height / 2);
  });
}

function tankSet(kind: TankKind, palette: TankPalette): Canvas[][] {
  const frames = [0, 1].map((f) => make(CELL, CELL, tankUp(kind, palette, f)));
  // Dir: 0 arriba, 1 derecha, 2 abajo, 3 izquierda → giros de 90° en sentido horario.
  return [0, 1, 2, 3].map((d) => frames.map((frame) => rotated(frame, d)));
}

/** Bala mirando arriba: punta de 2 px y cola de 4 px. */
function bulletUp(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#e8e8e8';
  ctx.fillRect(1, 0, 2, 1);
  ctx.fillRect(0, 1, BULLET_SIZE, BULLET_SIZE - 1);
}

function bulletSet(): Canvas[] {
  const up = make(BULLET_SIZE, BULLET_SIZE, bulletUp);
  return [Dir.Up, Dir.Right, Dir.Down, Dir.Left].map((dir) => rotated(up, dir));
}

function make(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void): Canvas {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');
  draw(ctx);
  return canvas;
}

/** Ladrillo: dos hiladas con las juntas alternadas. */
function brick(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#9c9c9c'; // mortero
  ctx.fillRect(0, 0, SUB, SUB);
  const body = '#a8431a';
  const light = '#d06a2c';
  const rows: [number, number, number][] = [
    // y, x, ancho de cada ladrillo
    [0, 0, 3],
    [0, 4, 4],
    [4, 0, 7],
  ];
  for (const [y, x, w] of rows) {
    ctx.fillStyle = body;
    ctx.fillRect(x, y, w, 3);
    ctx.fillStyle = light;
    ctx.fillRect(x, y, w, 1);
  }
}

/** Roca/acero: bloque biselado con luz arriba-izquierda y sombra abajo-derecha. */
function rock(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#9a9a9a';
  ctx.fillRect(0, 0, SUB, SUB);
  ctx.fillStyle = '#e4e4e4';
  ctx.fillRect(0, 0, SUB, 1);
  ctx.fillRect(0, 0, 1, SUB);
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(0, SUB - 1, SUB, 1);
  ctx.fillRect(SUB - 1, 0, 1, SUB);
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(2, 2, 4, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(2, 2, 2, 1);
}

function water(frame: 0 | 1): (ctx: CanvasRenderingContext2D) => void {
  return (ctx) => {
    ctx.fillStyle = '#1f4fd8';
    ctx.fillRect(0, 0, SUB, SUB);
    ctx.fillStyle = '#7fb0ff';
    if (frame === 0) {
      ctx.fillRect(1, 2, 3, 1);
      ctx.fillRect(5, 5, 2, 1);
    } else {
      ctx.fillRect(3, 1, 3, 1);
      ctx.fillRect(1, 5, 2, 1);
      ctx.fillRect(6, 3, 1, 1);
    }
  };
}

function bush(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#1e7a1e';
  ctx.fillRect(0, 0, SUB, SUB);
  ctx.fillStyle = '#0d4a0d';
  for (const [x, y] of [
    [1, 1],
    [5, 0],
    [3, 3],
    [0, 5],
    [6, 4],
    [4, 6],
  ] as const)
    ctx.fillRect(x, y, 1, 2);
  ctx.fillStyle = '#58c038';
  for (const [x, y] of [
    [2, 0],
    [6, 2],
    [1, 4],
    [5, 6],
  ] as const)
    ctx.fillRect(x, y, 1, 1);
}

function ice(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#cfd8e8';
  ctx.fillRect(0, 0, SUB, SUB);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < SUB; i += 4) {
    ctx.fillRect(i, SUB - 1 - i, 1, 1);
    ctx.fillRect(i + 1, SUB - 2 - i, 1, 1);
  }
}

/** Base: búnker con un emblema en rombo. */
function base(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(1, 1, CELL - 2, CELL - 2);
  ctx.fillStyle = '#6a6a6a';
  ctx.fillRect(1, 1, CELL - 2, 1);
  ctx.fillStyle = '#f0c020';
  for (let i = 0; i < 5; i++) ctx.fillRect(7 - i, 3 + i, 2 + i * 2, 1);
  for (let i = 0; i < 5; i++) ctx.fillRect(3 + i, 8 + i, 10 - i * 2, 1);
}

function baseDestroyed(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(1, 6, CELL - 2, CELL - 7);
  ctx.fillStyle = '#5a5a5a';
  for (const [x, y] of [
    [3, 8],
    [8, 7],
    [11, 10],
    [5, 12],
    [9, 13],
  ] as const)
    ctx.fillRect(x, y, 2, 2);
}

function spawnStarFrame(size: number): Canvas {
  return make(CELL, CELL, (ctx) => {
    ctx.fillStyle = '#ffffff';
    const o = (CELL - size) / 2;
    const mid = CELL / 2;
    ctx.fillRect(mid - 1, o, 2, size);
    ctx.fillRect(o, mid - 1, size, 2);
  });
}

function enemyIconSprite(): Canvas {
  return make(7, 7, (ctx) => {
    ctx.fillStyle = '#202020';
    ctx.fillRect(0, 1, 2, 6);
    ctx.fillRect(5, 1, 2, 6);
    ctx.fillRect(2, 2, 3, 4);
    ctx.fillRect(3, 0, 1, 2);
  });
}

function powerUpBase(draw: (ctx: CanvasRenderingContext2D) => void): Canvas {
  return make(CELL, CELL, (ctx) => {
    ctx.fillStyle = '#101010';
    ctx.fillRect(0, 0, CELL, CELL);
    ctx.strokeStyle = '#f0f0f0';
    ctx.strokeRect(0.5, 0.5, CELL - 1, CELL - 1);
    draw(ctx);
  });
}

function powerUpShield(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#f0c020';
  ctx.fillRect(5, 3, 6, 2);
  ctx.fillRect(4, 5, 8, 5);
  ctx.fillRect(5, 10, 6, 2);
  ctx.fillRect(7, 12, 2, 1);
  ctx.fillStyle = '#fff0a0';
  ctx.fillRect(6, 5, 2, 4);
}

function powerUpWeapon(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#f8d000';
  ctx.fillRect(7, 2, 2, 12);
  ctx.fillRect(2, 7, 12, 2);
  ctx.fillRect(4, 4, 2, 2);
  ctx.fillRect(10, 4, 2, 2);
  ctx.fillRect(4, 10, 2, 2);
  ctx.fillRect(10, 10, 2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(7, 7, 2, 2);
}

function powerUpFreeze(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#d8e8ff';
  ctx.fillRect(4, 2, 8, 2);
  ctx.fillRect(4, 12, 8, 2);
  ctx.fillRect(5, 4, 6, 1);
  ctx.fillRect(6, 5, 4, 1);
  ctx.fillRect(7, 6, 2, 1);
  ctx.fillRect(6, 9, 4, 1);
  ctx.fillRect(5, 10, 6, 1);
  ctx.fillStyle = '#7fb0ff';
  ctx.fillRect(7, 7, 2, 2);
}

function powerUpFortify(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#d0a060';
  ctx.fillRect(7, 3, 2, 9);
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(4, 10, 8, 3);
  ctx.fillRect(3, 12, 10, 2);
  ctx.fillStyle = '#f0e0c0';
  ctx.fillRect(7, 4, 1, 6);
}

function powerUpBomb(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#5a6a3a';
  ctx.fillRect(5, 5, 6, 7);
  ctx.fillRect(4, 6, 8, 5);
  ctx.fillStyle = '#8aa060';
  ctx.fillRect(6, 6, 2, 2);
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(7, 3, 2, 2);
  ctx.fillStyle = '#f07030';
  ctx.fillRect(9, 2, 2, 2);
  ctx.fillRect(10, 1, 1, 1);
}

function powerUpLife(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#e0b020';
  ctx.fillRect(3, 6, 2, 6);
  ctx.fillRect(11, 6, 2, 6);
  ctx.fillRect(5, 7, 6, 5);
  ctx.fillRect(7, 4, 2, 4);
  ctx.fillStyle = '#fff0a0';
  ctx.fillRect(7, 4, 1, 3);
  ctx.fillStyle = '#7a5a08';
  ctx.fillRect(6, 9, 4, 2);
}

function powerUpSprites(): Record<PowerUpKind, Canvas> {
  return {
    shield: powerUpBase(powerUpShield),
    weapon: powerUpBase(powerUpWeapon),
    freeze: powerUpBase(powerUpFreeze),
    fortify: powerUpBase(powerUpFortify),
    bomb: powerUpBase(powerUpBomb),
    life: powerUpBase(powerUpLife),
  };
}

const ENEMY_KINDS: EnemyKind[] = ['basic', 'fast', 'rapid', 'armored'];
const ENEMY_PALETTE_KEYS: EnemyPaletteKey[] = ['silver', 'red', 'armor4', 'armor3', 'armor2'];

/**
 * Genera todos los sprites por código (sin archivos de imagen).
 * PENDIENTE: explosiones (fase 4).
 */
export function createSprites(): Sprites {
  const enemies = {} as Record<EnemyKind, Record<EnemyPaletteKey, Canvas[][]>>;
  for (const kind of ENEMY_KINDS) {
    enemies[kind] = {} as Record<EnemyPaletteKey, Canvas[][]>;
    for (const key of ENEMY_PALETTE_KEYS) {
      enemies[kind][key] = tankSet(kind, ENEMY_PALETTES[key]);
    }
  }

  return {
    tiles: {
      [Terrain.Brick]: make(SUB, SUB, brick),
      [Terrain.Rock]: make(SUB, SUB, rock),
      [Terrain.Bush]: make(SUB, SUB, bush),
      [Terrain.Ice]: make(SUB, SUB, ice),
    },
    water: [make(SUB, SUB, water(0)), make(SUB, SUB, water(1))],
    base: make(CELL, CELL, base),
    baseDestroyed: make(CELL, CELL, baseDestroyed),
    tanks: tankSet('player', PLAYER_PALETTE),
    enemies,
    bullets: bulletSet(),
    spawnStar: [4, 8, 12, 16].map(spawnStarFrame),
    enemyIcon: enemyIconSprite(),
    powerUps: powerUpSprites(),
  };
}
