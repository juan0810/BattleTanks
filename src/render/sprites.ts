import { BULLET_SIZE, CELL, Dir, SUB, Terrain, type Side } from '../sim/types';

type Canvas = HTMLCanvasElement;

export interface Sprites {
  /** Un tile de SUB×SUB por tipo de terreno (el vacío no tiene). */
  tiles: Partial<Record<Terrain, Canvas>>;
  base: Canvas;
  baseDestroyed: Canvas;
  /** tanks[bando][dirección][fotograma de oruga 0|1] */
  tanks: Record<Side, Canvas[][]>;
  /** Sprite de BULLET_SIZE×BULLET_SIZE por dirección (índice = Dir). */
  bullets: Canvas[];
}

interface TankPalette {
  dark: string;
  body: string;
  light: string;
}

const TANK_PALETTES: Record<Side, TankPalette> = {
  player: { dark: '#7a5a08', body: '#e0b020', light: '#fff0a0' },
  enemy: { dark: '#505860', body: '#b8c0c8', light: '#ffffff' },
};

/** Tanque mirando hacia arriba: dos orugas, casco, torreta y cañón. */
function tankUp(p: TankPalette, frame: number): (ctx: CanvasRenderingContext2D) => void {
  return (ctx) => {
    for (const tx of [1, 11]) {
      ctx.fillStyle = p.dark;
      ctx.fillRect(tx, 2, 4, 13);
      ctx.fillStyle = p.body;
      for (let y = 2 + frame; y < 15; y += 2) ctx.fillRect(tx, y, 4, 1);
    }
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

function tankSet(side: Side): Canvas[][] {
  const frames = [0, 1].map((f) => make(CELL, CELL, tankUp(TANK_PALETTES[side], f)));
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

function water(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#1f4fd8';
  ctx.fillRect(0, 0, SUB, SUB);
  ctx.fillStyle = '#7fb0ff';
  ctx.fillRect(1, 2, 3, 1);
  ctx.fillRect(5, 5, 2, 1);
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

/**
 * Genera todos los sprites por código (sin archivos de imagen).
 * PENDIENTE: un aspecto por tipo de enemigo (fase 5), explosiones (fase 4),
 * iconos de power-ups (fase 7).
 */
export function createSprites(): Sprites {
  return {
    tiles: {
      [Terrain.Brick]: make(SUB, SUB, brick),
      [Terrain.Rock]: make(SUB, SUB, rock),
      [Terrain.Water]: make(SUB, SUB, water),
      [Terrain.Bush]: make(SUB, SUB, bush),
      [Terrain.Ice]: make(SUB, SUB, ice),
    },
    base: make(CELL, CELL, base),
    baseDestroyed: make(CELL, CELL, baseDestroyed),
    tanks: { player: tankSet('player'), enemy: tankSet('enemy') },
    bullets: bulletSet(),
  };
}
