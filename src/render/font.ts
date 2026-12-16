/** Fuente bitmap 8×8 generada por código (sin assets ni fuentes del navegador). */
const CHARS = ' ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789ÁÉÍÓÚÜ¡!¿?.,:-×/';
const GLYPHS: Record<string, string> = {
  ' ': '0000000000000000',
  A: '183c66667e666600',
  B: '7c66667c66667c00',
  C: '3c66606060663c00',
  D: '786c6666666c7800',
  E: '7e60607c60607e00',
  F: '7e60607c60606000',
  G: '3c66606e66663c00',
  H: '6666667e66666600',
  I: '3c18181818183c00',
  J: '1e0c0c0c6c6c3800',
  K: '666c7870786c6600',
  L: '6060606060607e00',
  M: '63777f6b63636300',
  N: '63737b6f67636300',
  Ñ: '883466737b6f6600',
  O: '3c66666666663c00',
  P: '7c66667c60606000',
  Q: '3c6666666e663e00',
  R: '7c66667c786c6600',
  S: '3c66603c06663c00',
  T: '7e18181818181800',
  U: '6666666666663c00',
  V: '66666666663c1800',
  W: '6363636b7f776300',
  X: '66663c183c666600',
  Y: '6666663c18181800',
  Z: '7e060c1830607e00',
  '0': '3c667e7e76663c00',
  '1': '1838181818183c00',
  '2': '3c66060c18307e00',
  '3': '3c66061c06663c00',
  '4': '0c1c3c6c7e0c0c00',
  '5': '7e607c0606663c00',
  '6': '3c60607c66663c00',
  '7': '7e060c1830303000',
  '8': '3c66663c66663c00',
  '9': '3c66663e06063c00',
  Á: '0c1866667e666600',
  É: '0c187e607c607e00',
  Í: '0c183c1818183c00',
  Ó: '0c183c6666663c00',
  Ú: '0c18666666663c00',
  Ü: '6600666666663c00',
  '¡': '1800181818181800',
  '!': '1818181818001800',
  '¿': '1800183060663c00',
  '?': '3c66060c18001800',
  '.': '0000000000303000',
  ',': '0000000000303060',
  ':': '0030300000303000',
  '-': '0000007e00000000',
  '×': '00663c183c660000',
  '/': '060c0c1830306000',
};

const GW = 8;
const GH = 8;
let baseAtlas: HTMLCanvasElement | null = null;
const tinted = new Map<string, HTMLCanvasElement>();

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function ensureAtlas(): HTMLCanvasElement {
  if (baseAtlas) return baseAtlas;
  baseAtlas = makeCanvas(CHARS.length * GW, GH);
  const ctx = baseAtlas.getContext('2d')!;
  const img = ctx.createImageData(CHARS.length * GW, GH);
  for (let i = 0; i < CHARS.length; i++) {
    const hex = GLYPHS[CHARS[i]] ?? GLYPHS[' '];
    for (let row = 0; row < GH; row++) {
      const bits = parseInt(hex.slice(row * 2, row * 2 + 2), 16);
      for (let col = 0; col < GW; col++) {
        if (bits & (1 << (7 - col))) {
          const p = (row * CHARS.length * GW + i * GW + col) * 4;
          img.data[p] = 255;
          img.data[p + 1] = 255;
          img.data[p + 2] = 255;
          img.data[p + 3] = 255;
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return baseAtlas;
}

function getTinted(color: string): HTMLCanvasElement {
  const cached = tinted.get(color);
  if (cached) return cached;
  const base = ensureAtlas();
  const c = makeCanvas(base.width, base.height);
  const ctx = c.getContext('2d')!;
  ctx.drawImage(base, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  tinted.set(color, c);
  return c;
}

/** Dibuja texto con la fuente bitmap 8×8. `y` es la coordenada superior. */
export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color = '#ffffff',
  align: CanvasTextAlign = 'left',
): void {
  const atlas = getTinted(color);
  let dx = x;
  if (align === 'center') dx = x - (text.length * GW) / 2;
  else if (align === 'right') dx = x - text.length * GW;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const idx = CHARS.indexOf(ch);
    const sx = (idx >= 0 ? idx : CHARS.indexOf(' ')) * GW;
    ctx.drawImage(atlas, sx, 0, GW, GH, dx + i * GW, y, GW, GH);
  }
}

export function drawScaledText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    color: string,
    align: 'left' | 'center' | 'right',
    scale: number,
  ): void {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale, scale);
    drawText(ctx, text, 0, 0, color, align);
    ctx.restore();
  }
