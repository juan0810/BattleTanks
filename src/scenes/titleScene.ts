import type { App } from '../app';
import { campaignLevel, createCampaign } from '../campaign';
import type { Scene } from '../core/scenes';
import { EditorScene } from '../editor/editor';
import { loadHiScore } from '../hiscore';
import { BUILTIN_LEVELS } from '../levels/builtin';
import { drawText, drawScaledText } from '../render/font';
import { SCREEN_H, SCREEN_W } from '../render/layout';
import { GameScene } from './gameScene';
import { StageIntroScene } from './stageIntroScene';
import { UserLevelsScene } from './userLevelsScene';

export interface TitleOptions {
  hiScore: number;
  onStart: () => void;
  onEditor: () => void;
  onUserLevels: () => void;
}

// Mapa de píxeles (5x5 por letra) para construir el logo con bloques de ladrillo
const GLYPHS: Record<string, string[]> = {
  B: ['11110', '10001', '11110', '10001', '11110'],
  A: ['01110', '10001', '11111', '10001', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100'],
  L: ['10000', '10000', '10000', '10000', '11111'],
  E: ['11111', '10000', '11110', '10000', '11111'],
  N: ['10001', '11001', '10101', '10011', '10001'],
  K: ['10001', '10010', '11100', '10010', '10001'],
  S: ['01111', '10000', '01110', '00001', '11110'],
};

/** Opción 1: Portada clásica estilo NES con logo de ladrillos y tanque selector. */
export class TitleScene implements Scene {
  private readonly opts: TitleOptions;
  private cursor = 0;
  private readonly items = ['1 JUGADOR', 'NIVELES PROPIOS', 'EDITOR'] as const;

  // Animación de subida estilo NES + ticks para orugas/parpadeo
  private scrollY = SCREEN_H;
  private tick = 0;

  constructor(
    private readonly app: App,
    hiScoreOrOpts?: number | TitleOptions,
  ) {
    if (typeof hiScoreOrOpts === 'object') {
      this.opts = hiScoreOrOpts;
    } else {
      const hiScore = hiScoreOrOpts ?? loadHiScore();
      this.opts = {
        hiScore,
        onStart: () => {
          const campaign = createCampaign(loadHiScore());
          const level = campaignLevel(campaign, BUILTIN_LEVELS);
          this.app.scenes.change(
            new StageIntroScene(this.app, campaign.levelIndex, () => {
              this.app.scenes.change(new GameScene(this.app, campaign, level));
            }),
          );
        },
        onEditor: () => {
          this.app.scenes.change(new EditorScene(this.app));
        },
        onUserLevels: () => this.app.scenes.change(new UserLevelsScene(this.app)),
      };
    }
  }

  update(): void {
    this.tick++;
    const { keyboard } = this.app;

    // Si aún está subiendo la pantalla, cualquier tecla la completa al instante
    if (this.scrollY > 0) {
      this.scrollY = Math.max(0, this.scrollY - 3);
      if (
        keyboard.consume('Enter') ||
        keyboard.consume('Space') ||
        keyboard.consume('ArrowUp') ||
        keyboard.consume('ArrowDown')
      ) {
        this.scrollY = 0;
      }
      return;
    }

    if (keyboard.consume('ArrowUp') || keyboard.consume('KeyW')) {
      this.cursor = (this.cursor + this.items.length - 1) % this.items.length;
    }
    if (keyboard.consume('ArrowDown') || keyboard.consume('KeyS')) {
      this.cursor = (this.cursor + 1) % this.items.length;
    }
    if (keyboard.consume('Enter') || keyboard.consume('Space')) {
      this.activate();
    }
  }

  private activate(): void {
    if (this.cursor === 0) this.opts.onStart();
    else if (this.cursor === 1) this.opts.onUserLevels();
    else this.opts.onEditor();
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

    ctx.save();
    ctx.translate(0, Math.round(this.scrollY));

    const cx = Math.floor(SCREEN_W / 2);

    // Marcador superior estilo Arcade
    drawText(ctx, `HI- ${String(this.opts.hiScore).padStart(6, '0')}`, cx, 16, '#ffffff', 'center');

    // Logo de ladrillos ("BATTLE" arriba, "TANKS" abajo)
    this.drawBrickWord(ctx, 'BATTLE', cx, 36, 4);
    this.drawBrickWord(ctx, 'TANKS', cx, 62, 4);

    // Menú de opciones
    const baseY = 104;
    for (let i = 0; i < this.items.length; i++) {
      const y = baseY + i * 18;
      const selected = i === this.cursor;

      if (selected) {
        this.drawMiniTank(ctx, cx - 76, y - 3, Math.floor(this.tick / 6) % 2);
      }

      drawText(ctx, this.items[i] ?? '', cx - 56, y, selected ? '#e8c020' : '#ffffff', 'left');
    }

    // Pie de pantalla con parpadeo sutil
    if (this.scrollY === 0 && Math.floor(this.tick / 30) % 2 === 0) {
      drawScaledText(ctx, 'PULSA ENTER / ESPACIO', cx, SCREEN_H - 22, '#a8a8a8', 'center', 0.75);
    }

    ctx.restore();
  }

  /** Dibuja una palabra usando bloques con textura de ladrillo. */
  private drawBrickWord(
    ctx: CanvasRenderingContext2D,
    word: string,
    centerX: number,
    startY: number,
    blockSize: number,
  ): void {
    const letterW = 5 * blockSize;
    const gap = blockSize;
    const totalW = word.length * letterW + (word.length - 1) * gap;
    let x = Math.floor(centerX - totalW / 2);

    for (const ch of word) {
      const glyph = GLYPHS[ch];
      if (glyph) {
        for (let row = 0; row < glyph.length; row++) {
          const line = glyph[row] ?? '';
          for (let col = 0; col < line.length; col++) {
            if (line[col] === '1') {
              this.drawBrickBlock(ctx, x + col * blockSize, startY + row * blockSize, blockSize);
            }
          }
        }
      }
      x += letterW + gap;
    }
  }

  /** Dibuja un bloque de ladrillo estilo 8-bit. */
  private drawBrickBlock(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
    // Base roja-terracota
    ctx.fillStyle = '#b83818';
    ctx.fillRect(x, y, size, size);

    // Brillo superior/izquierdo
    ctx.fillStyle = '#e06030';
    ctx.fillRect(x, y, size - 1, 1);

    // Líneas de mortero/cemento
    ctx.fillStyle = '#401808';
    ctx.fillRect(x, y + Math.floor(size / 2), size, 1);
    ctx.fillRect(x + Math.floor(size / 2), y, 1, Math.floor(size / 2));
  }

  /** Dibuja un pequeño tanque amarillo mirando a la derecha con orugas animadas. */
  private drawMiniTank(ctx: CanvasRenderingContext2D, x: number, y: number, frame: number): void {
    // Oruga superior e inferior
    ctx.fillStyle = '#a07810';
    ctx.fillRect(x + 1, y, 9, 2);
    ctx.fillRect(x + 1, y + 9, 9, 2);

    // Eslabones animados de las orugas
    ctx.fillStyle = '#f8e060';
    for (let i = frame; i < 8; i += 2) {
      ctx.fillRect(x + 2 + i, y, 1, 1);
      ctx.fillRect(x + 2 + i, y + 10, 1, 1);
    }

    // Chasis
    ctx.fillStyle = '#e8c020';
    ctx.fillRect(x + 2, y + 2, 7, 7);

    // Torreta y cañón
    ctx.fillStyle = '#f8e060';
    ctx.fillRect(x + 4, y + 4, 4, 3);
    ctx.fillRect(x + 8, y + 5, 5, 1);
  }
}
