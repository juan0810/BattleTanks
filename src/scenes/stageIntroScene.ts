import type { App } from '../app';
import { SONGS } from '../audio/songs';
import type { Scene } from '../core/scenes';
import { drawText } from '../render/font';
import { SCREEN_H, SCREEN_W } from '../render/layout';

/** Intro breve antes de cada nivel. */
export class StageIntroScene implements Scene {
  private ticks = 0;
  private done = false;

  constructor(
    private readonly app: App,
    private readonly levelIndex: number,
    private readonly onDone: () => void,
  ) {}

  enter(): void {
    this.app.audio.playMusic(SONGS.intro, 120);
  }

  exit(): void {
    this.app.audio.stopMusic();
  }

  update(): void {
    if (this.done) return;
    this.ticks += 1;
    const skip = this.app.keyboard.consume('Enter') || this.app.keyboard.consume('Space');
    if (skip || this.ticks >= 120) {
      this.done = true;
      this.onDone();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#7c7c7c';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    drawText(ctx, `NIVEL ${this.levelIndex + 1}`, SCREEN_W / 2, SCREEN_H / 2 - 4, '#000000', 'center');
  }
}
