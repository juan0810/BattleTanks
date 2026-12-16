import type { App } from '../app';
import { SONGS } from '../audio/songs';
import type { Scene } from '../core/scenes';
import { drawText } from '../render/font';
import { SCREEN_H, SCREEN_W } from '../render/layout';
import { SCORE_BY_KIND } from '../sim/rules';
import type { EnemyKind, GameState } from '../sim/types';

const ROW_KINDS: readonly EnemyKind[] = ['basic', 'fast', 'rapid', 'armored'];
const ROW_LABELS: Record<EnemyKind, string> = {
  basic: 'BASICO',
  fast: 'RAPIDO',
  rapid: 'TIRO RAPIDO',
  armored: 'BLINDADO',
};
const REVEAL_EVERY = 20;
const HOLD_TICKS = 120;
const BONUS = 1000;

export class TallyScene implements Scene {
  private readonly onDone: () => void;
  private readonly won: boolean;
  private readonly kills: Record<EnemyKind, number>;
  private readonly levelIndex: number;
  private readonly baseBrickDamaged: boolean;
  private readonly total: number;
  private revealedRows = 0;
  private timer = 0;
  private hold = 0;
  private done = false;

  constructor(
    private readonly app: App,
    state: GameState,
    options: { won: boolean; onDone: () => void },
  ) {
    this.onDone = options.onDone;
    this.won = options.won;
    this.levelIndex = state.levelIndex;
    this.baseBrickDamaged = state.baseBrickDamaged;
    const player = state.players[0];
    this.kills = {
      basic: player?.kills.basic ?? 0,
      fast: player?.kills.fast ?? 0,
      rapid: player?.kills.rapid ?? 0,
      armored: player?.kills.armored ?? 0,
    };
    this.total =
      this.kills.basic * SCORE_BY_KIND.basic +
      this.kills.fast * SCORE_BY_KIND.fast +
      this.kills.rapid * SCORE_BY_KIND.rapid +
      this.kills.armored * SCORE_BY_KIND.armored;
  }

  enter(): void {
    this.app.audio.playMusic(SONGS.tally, 140);
  }

  exit(): void {
    this.app.audio.stopMusic();
  }

  private finish(): void {
    if (this.done) return;
    this.done = true;
    this.onDone();
  }

  private allRowsRevealed(): boolean {
    return this.revealedRows >= ROW_KINDS.length;
  }

  update(): void {
    const { keyboard } = this.app;
    if (keyboard.consume('Enter') || keyboard.consume('Space') || keyboard.consume('Escape')) {
      this.finish();
      return;
    }

    if (!this.allRowsRevealed()) {
      this.timer++;
      if (this.timer >= REVEAL_EVERY) {
        this.timer = 0;
        this.revealedRows++;
        this.app.audio.play('tallyTick');
      }
      return;
    }

    this.hold++;
    if (this.hold >= HOLD_TICKS) this.finish();
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

    const cx = SCREEN_W / 2;
    drawText(ctx, `NIVEL ${this.levelIndex + 1}`, cx, 24, '#e8c020', 'center');
    drawText(ctx, 'RECUENTO', cx, 40, '#ffffff', 'center');

    const startY = 72;
    const stepY = 16;
    for (let i = 0; i < this.revealedRows && i < ROW_KINDS.length; i++) {
      const kind = ROW_KINDS[i]!;
      const kills = this.kills[kind];
      const points = kills * SCORE_BY_KIND[kind];
      const y = startY + i * stepY;
      drawText(ctx, ROW_LABELS[kind], 24, y, '#ffffff', 'left');
      drawText(ctx, String(kills), 152, y, '#ffffff', 'right');
      drawText(ctx, String(points), 224, y, '#ffffff', 'right');
    }

    if (this.allRowsRevealed()) {
      const totalY = startY + ROW_KINDS.length * stepY + 16;
      drawText(ctx, 'TOTAL', 24, totalY, '#e8c020', 'left');
      drawText(ctx, String(this.total), 224, totalY, '#e8c020', 'right');

      if (this.won && !this.baseBrickDamaged) {
        drawText(ctx, `BONUS ${BONUS}`, cx, totalY + 20, '#e8c020', 'center');
      }
    }
  }
}
