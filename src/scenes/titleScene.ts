import type { App } from '../app';
import { campaignLevel, createCampaign } from '../campaign';
import type { Scene } from '../core/scenes';
import { EditorScene } from '../editor/editor';
import { BUILTIN_LEVELS } from '../levels/builtin';
import { loadHiScore } from '../hiscore';
import { drawText } from '../render/font';
import { SCREEN_H, SCREEN_W } from '../render/layout';
import { GameScene } from './gameScene';
import { StageIntroScene } from './stageIntroScene';

export interface TitleOptions {
  hiScore: number;
  onStart: () => void;
  onEditor: () => void;
  onUserLevels: () => void;
}

/** Menú principal. */
export class TitleScene implements Scene {
  private readonly opts: TitleOptions;
  private cursor = 0;
  private readonly items = ['1 JUGADOR', 'NIVELES PROPIOS', 'EDITOR'] as const;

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
        onUserLevels: () => {},
      };
    }
  }

  update(): void {
    const { keyboard } = this.app;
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
    const cx = SCREEN_W / 2;
    drawText(ctx, 'B A T T L E T A N K S', cx, 56, '#e8c020', 'center');
    drawText(ctx, `HI-SCORE ${String(this.opts.hiScore).padStart(6, '0')}`, cx, 80, '#ffffff', 'center');

    const baseY = 120;
    for (let i = 0; i < this.items.length; i++) {
      const y = baseY + i * 16;
      const selected = i === this.cursor;
      if (selected) drawText(ctx, '>', cx - 72, y, '#e8c020', 'left');
      drawText(ctx, this.items[i] ?? '', cx - 56, y, selected ? '#e8c020' : '#ffffff', 'left');
    }
  }
}
