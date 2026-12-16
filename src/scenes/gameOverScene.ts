import type { App } from '../app';
import { SONGS } from '../audio/songs';
import type { Scene } from '../core/scenes';
import { drawText } from '../render/font';
import { SCREEN_H, SCREEN_W } from '../render/layout';

/** Pantalla de fin de partida. */
export class GameOverScene implements Scene {
  private ticks = 0;
  private done = false;

  constructor(
    private readonly app: App,
    private readonly score: number,
    private readonly hiScore: number,
    private readonly isNewHiScore: boolean,
    private readonly onDone: () => void,
  ) {}

  enter(): void {
    this.app.audio.playMusic(this.isNewHiScore ? SONGS.hiScore : SONGS.gameOver, this.isNewHiScore ? 150 : 100);
  }

  exit(): void {
    this.app.audio.stopMusic();
  }

  update(): void {
    if (this.done) return;
    this.ticks += 1;
    const skip = this.app.keyboard.consume('Enter') || this.app.keyboard.consume('Space');
    if (skip || this.ticks >= 180) {
      this.done = true;
      this.onDone();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    const cx = SCREEN_W / 2;
    drawText(ctx, 'FIN DE LA PARTIDA', cx, 96, '#e04040', 'center');
    drawText(ctx, `PUNTOS ${this.score}`, cx, 120, '#ffffff', 'center');
    if (this.isNewHiScore) {
      drawText(ctx, '¡NUEVO RÉCORD!', cx, 144, '#e8c020', 'center');
      drawText(ctx, `HI-SCORE ${String(this.hiScore).padStart(6, '0')}`, cx, 160, '#e8c020', 'center');
    }
  }
}
