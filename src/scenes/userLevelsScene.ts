import type { App } from '../app';
import { createCampaign } from '../campaign';
import type { Scene } from '../core/scenes';
import { loadHiScore } from '../hiscore';
import type { LevelData } from '../levels/format';
import { deleteUserLevel, loadUserLevels } from '../levels/storage';
import { drawText } from '../render/font';
import { SCREEN_H, SCREEN_W } from '../render/layout';
import { GameScene } from './gameScene';
import { TitleScene } from './titleScene';

/** Lista de niveles propios guardados: navegar, jugar y borrar. */
export class UserLevelsScene implements Scene {
  private levels: LevelData[];
  private cursor = 0;
  private confirmDelete = false;

  /** `levels` por defecto es `loadUserLevels()`. */
  constructor(
    private readonly app: App,
    levels: readonly LevelData[] = loadUserLevels(),
  ) {
    this.levels = [...levels];
  }

  update(): void {
    const { keyboard } = this.app;
    if (keyboard.consume('Escape')) {
      this.app.scenes.change(new TitleScene(this.app));
      return;
    }
    if (this.levels.length === 0) return;

    if (keyboard.consume('Delete')) {
      if (this.confirmDelete) {
        this.deleteSelected();
      } else {
        this.confirmDelete = true;
      }
      return;
    }

    let moved = false;
    if (keyboard.consume('ArrowUp') || keyboard.consume('KeyW')) {
      this.cursor = (this.cursor + this.levels.length - 1) % this.levels.length;
      moved = true;
    }
    if (keyboard.consume('ArrowDown') || keyboard.consume('KeyS')) {
      this.cursor = (this.cursor + 1) % this.levels.length;
      moved = true;
    }
    if (moved) {
      this.confirmDelete = false;
      return;
    }

    if (keyboard.consume('Enter') || keyboard.consume('Space')) {
      this.confirmDelete = false;
      const level = this.levels[this.cursor];
      if (level) this.play(level);
    }
  }

  private play(level: LevelData): void {
    this.app.scenes.change(new GameScene(this.app, createCampaign(loadHiScore()), level, Date.now()));
  }

  private deleteSelected(): void {
    const level = this.levels[this.cursor];
    if (!level) {
      this.confirmDelete = false;
      return;
    }
    deleteUserLevel(level.name);
    this.levels.splice(this.cursor, 1);
    if (this.cursor >= this.levels.length) this.cursor = Math.max(0, this.levels.length - 1);
    this.confirmDelete = false;
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    drawText(ctx, 'NIVELES PROPIOS', SCREEN_W / 2, 20, '#e8c020', 'center');

    if (this.levels.length === 0) {
      drawText(ctx, 'SIN NIVELES PROPIOS', SCREEN_W / 2, 100, '#ffffff', 'center');
      drawText(ctx, 'ESC VOLVER', SCREEN_W / 2, 122, '#a8a8a8', 'center');
      return;
    }

    const startY = 56;
    for (let i = 0; i < this.levels.length; i++) {
      const level = this.levels[i];
      if (!level) continue;
      const selected = i === this.cursor;
      drawText(
        ctx,
        level.name.toUpperCase(),
        SCREEN_W / 2,
        startY + i * 14,
        selected ? '#e8c020' : '#ffffff',
        'center',
      );
    }

    if (this.confirmDelete) {
      drawText(ctx, 'BORRAR? SUPR OTRA VEZ', SCREEN_W / 2, SCREEN_H - 32, '#e04040', 'center');
    }
    drawText(ctx, 'ENTER JUGAR  SUPR BORRAR', SCREEN_W / 2, SCREEN_H - 20, '#a8a8a8', 'center');
    drawText(ctx, 'ESC VOLVER', SCREEN_W / 2, SCREEN_H - 10, '#a8a8a8', 'center');
  }
}
