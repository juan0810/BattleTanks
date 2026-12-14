import type { App } from '../app';
import type { Scene } from '../core/scenes';
import { EditorScene } from '../editor/editor';
import { BUILTIN_LEVELS } from '../levels/builtin';
import { drawText } from '../render/font';
import { SCREEN_H, SCREEN_W } from '../render/layout';
import { GameScene } from './gameScene';

export class TitleScene implements Scene {
  constructor(private readonly app: App) {}

  update(): void {
    const { keyboard, scenes } = this.app;
    const first = BUILTIN_LEVELS[0];
    if (keyboard.consume('Enter') && first) scenes.change(new GameScene(this.app, first));
    else if (keyboard.consume('KeyE')) scenes.change(new EditorScene(this.app));
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    const cx = SCREEN_W / 2;
    drawText(ctx, 'B A T T L E T A N K S', cx, 56, '#e8c020', 'center');
    drawText(ctx, 'GUERRA DE TANQUES', cx, 74, '#c8c8c8', 'center');
    drawText(ctx, 'ENTER  JUGAR', cx, 120, '#ffffff', 'center');
    drawText(ctx, 'E  EDITOR DE NIVELES', cx, 136, '#ffffff', 'center');
  }
}
