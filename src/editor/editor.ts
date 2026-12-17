import type { App } from '../app';
import type { Scene } from '../core/scenes';
import { drawScaledText, drawText } from '../render/font';
import { FIELD_X, FIELD_Y, SCREEN_H, SCREEN_W } from '../render/layout';
import { TitleScene } from '../scenes/titleScene';
import { FIELD_PX, GRID_SUBS, SUB, Terrain } from '../sim/types';
import { PALETTE_ROW_H, PALETTE_Y, PANEL_W, PANEL_X, paletteAt, subAt } from './layout';
import { beginStroke, createModel, endStroke, isProtected, paint, redo, undo, type EditorModel } from './model';

const TERRAIN_COLORS = ['#000000', '#b83818', '#808080', '#2050c8', '#208040', '#c8e0f0'] as const;
const PALETTE_LETTERS = ['.', 'B', 'R', 'W', 'G', 'I'] as const;

/** Editor de niveles: rejilla, pintado con ratón, espejo y deshacer/rehacer. */
export class EditorScene implements Scene {
  private stroking = false;
  private wasDown = false;

  constructor(
    private readonly app: App,
    private model: EditorModel = createModel(),
  ) {}

  update(): void {
    const { keyboard } = this.app;
    for (let i = 1; i <= 6; i++) {
      if (keyboard.consume(`Digit${i}`)) this.model.brush = (i - 1) as Terrain;
    }
    if (keyboard.consume('KeyZ')) this.model.brushSize = 1;
    if (keyboard.consume('KeyX')) this.model.brushSize = 2;
    if (keyboard.consume('KeyH')) this.model.mirror = !this.model.mirror;
    if (keyboard.consumeShortcut('KeyZ')) undo(this.model);
    if (keyboard.consumeShortcut('KeyY')) redo(this.model);
    if (keyboard.consume('Escape')) {
      this.app.scenes.change(new TitleScene(this.app));
      return;
    }
    if (this.app.mouse.consumeDown('left')) {
      const mouse = this.app.mouse.state();
      const picked = paletteAt(mouse.x, mouse.y);
      if (picked !== null) this.model.brush = picked;
    }
    this.updateMouse();
  }

  private updateMouse(): void {
    const mouse = this.app.mouse.state();
    const down = mouse.left || mouse.right;
    const erase = !mouse.left && mouse.right;
    if (down && !this.wasDown) {
      const sub = subAt(mouse.x, mouse.y);
      if (sub !== null) {
        beginStroke(this.model);
        paint(this.model, sub.sx, sub.sy, erase);
        this.stroking = true;
      }
    } else if (down && this.stroking) {
      const sub = subAt(mouse.x, mouse.y);
      if (sub !== null) paint(this.model, sub.sx, sub.sy, erase);
    }
    if (!down && this.stroking) {
      endStroke(this.model);
      this.stroking = false;
    }
    this.wasDown = down;
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

    for (let sy = 0; sy < GRID_SUBS; sy++) {
      for (let sx = 0; sx < GRID_SUBS; sx++) {
        const terrain = this.model.tiles[sy * GRID_SUBS + sx] ?? Terrain.Empty;
        ctx.fillStyle = TERRAIN_COLORS[terrain] ?? '#000000';
        ctx.fillRect(FIELD_X + sx * SUB, FIELD_Y + sy * SUB, SUB, SUB);
      }
    }

    this.drawGrid(ctx);
    this.drawProtected(ctx);
    this.drawCursor(ctx);
    this.drawPanel(ctx);
  }

  private drawPanel(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < 6; i++) {
      const y = PALETTE_Y + i * PALETTE_ROW_H;
      const selected = this.model.brush === i;
      if (selected) {
        ctx.strokeStyle = '#e8c020';
        ctx.lineWidth = 1;
        ctx.strokeRect(PANEL_X + 0.5, y + 0.5, PANEL_W - 1, PALETTE_ROW_H - 1);
      }
      drawText(ctx, PALETTE_LETTERS[i] ?? '.', PANEL_X + 2, y + 3, selected ? '#e8c020' : '#ffffff');
      ctx.fillStyle = TERRAIN_COLORS[i] ?? '#000000';
      ctx.fillRect(PANEL_X + 22, y + 2, 10, 10);
    }
    const infoY = PALETTE_Y + 6 * PALETTE_ROW_H + 4;
    drawScaledText(ctx, `P ${this.model.brushSize === 2 ? 16 : 8}`, PANEL_X + 1, infoY, '#ffffff', 'left', 0.75);
    drawScaledText(ctx, this.model.mirror ? 'ESP SI' : 'ESP NO', PANEL_X + 1, infoY + 10, '#ffffff', 'left', 0.75);
  }

  private drawGrid(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i <= GRID_SUBS; i++) {
      const x = FIELD_X + i * SUB;
      const y = FIELD_Y + i * SUB;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.08)';
      ctx.fillRect(x, FIELD_Y, 1, FIELD_PX);
      ctx.fillRect(FIELD_X, y, FIELD_PX, 1);
    }
  }

  private drawProtected(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    for (let sy = 0; sy < GRID_SUBS; sy++) {
      for (let sx = 0; sx < GRID_SUBS; sx++) {
        if (!isProtected(sx, sy)) continue;
        const x = FIELD_X + sx * SUB;
        const y = FIELD_Y + sy * SUB;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, SUB, SUB);
        ctx.clip();
        for (let d = -SUB + 1; d < SUB; d += 4) {
          ctx.beginPath();
          ctx.moveTo(x + d, y);
          ctx.lineTo(x + d + SUB, y + SUB);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  private drawCursor(ctx: CanvasRenderingContext2D): void {
    const mouse = this.app.mouse.state();
    const sub = subAt(mouse.x, mouse.y);
    if (sub === null) return;
    const big = this.model.brushSize === 2;
    const size = big ? SUB * 2 : SUB;
    const x = FIELD_X + (big ? (sub.sx >> 1) * SUB * 2 : sub.sx * SUB);
    const y = FIELD_Y + (big ? (sub.sy >> 1) * SUB * 2 : sub.sy * SUB);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
  }
}
