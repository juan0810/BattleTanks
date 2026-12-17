import type { App } from '../app';
import { createCampaign } from '../campaign';
import type { Scene } from '../core/scenes';
import { loadHiScore } from '../hiscore';
import { exportLevel, importLevel, loadUserLevels, saveUserLevel } from '../levels/storage';
import { drawScaledText, drawText } from '../render/font';
import { FIELD_X, FIELD_Y, SCREEN_H, SCREEN_W } from '../render/layout';
import { GameScene } from '../scenes/gameScene';
import { TitleScene } from '../scenes/titleScene';
import { FIELD_PX, GRID_SUBS, SUB, Terrain, type EnemyKind } from '../sim/types';
import { copyToClipboard, promptChoice, promptText } from './dialogs';
import { PALETTE_ROW_H, PALETTE_Y, PANEL_W, PANEL_X, WAVE_PANEL, paletteAt, subAt, waveHit } from './layout';
import {
  beginStroke,
  createModel,
  endStroke,
  fromLevel,
  isProtected,
  paint,
  redo,
  resetModel,
  setWaveCount,
  toLevel,
  undo,
  waveTotal,
  type EditorModel,
} from './model';

const TERRAIN_COLORS = ['#000000', '#b83818', '#808080', '#2050c8', '#208040', '#c8e0f0'] as const;
const PALETTE_LETTERS = ['.', 'B', 'R', 'W', 'G', 'I'] as const;
const WAVE_KINDS: readonly EnemyKind[] = ['basic', 'fast', 'rapid', 'armored'];
const WAVE_LABELS = ['BASICO', 'RAPIDO', 'TIRO RAPIDO', 'BLINDADO'] as const;
const MESSAGE_TICKS = 30;

/** Editor de niveles: rejilla, pintado con ratón, paleta, oleada y archivos. */
export class EditorScene implements Scene {
  private stroking = false;
  private wasDown = false;
  private waveOpen = false;
  private dirty = false;
  private dialogOpen = false;
  private exitConfirm = false;
  private confirmNew = false;
  private message = '';
  private messageTicks = 0;

  constructor(
    private readonly app: App,
    private model: EditorModel = createModel(),
  ) {}

  update(): void {
    if (this.messageTicks > 0) this.messageTicks--;
    if (this.dialogOpen) return;
    const { keyboard } = this.app;

    let edited = false;
    for (let i = 1; i <= 6; i++) {
      if (keyboard.consume(`Digit${i}`)) {
        this.model.brush = (i - 1) as Terrain;
        edited = true;
      }
    }
    if (keyboard.consume('KeyZ')) {
      this.model.brushSize = 1;
      edited = true;
    }
    if (keyboard.consume('KeyX')) {
      this.model.brushSize = 2;
      edited = true;
    }
    if (keyboard.consume('KeyH')) {
      this.model.mirror = !this.model.mirror;
      edited = true;
    }
    if (keyboard.consumeShortcut('KeyZ') && undo(this.model)) {
      this.dirty = true;
      edited = true;
    }
    if (keyboard.consumeShortcut('KeyY') && redo(this.model)) {
      this.dirty = true;
      edited = true;
    }
    if (edited) this.cancelConfirmations();

    if (keyboard.consume('KeyO')) {
      this.toggleWave();
      this.cancelConfirmations();
      return;
    }
    if (keyboard.consume('KeyS')) {
      this.cancelConfirmations();
      void this.save();
      return;
    }
    if (keyboard.consume('KeyL')) {
      this.cancelConfirmations();
      void this.load();
      return;
    }
    if (keyboard.consume('KeyI')) {
      this.cancelConfirmations();
      void this.importJson();
      return;
    }
    if (keyboard.consume('KeyE')) {
      this.cancelConfirmations();
      void this.exportJson();
      return;
    }
    if (keyboard.consume('KeyN')) {
      this.handleNew();
      return;
    }
    if (keyboard.consume('Escape')) {
      this.handleEscape();
      return;
    }
    if (keyboard.consume('KeyT')) {
      if (!this.waveOpen && !this.exitConfirm) this.startTest();
      return;
    }

    if (this.waveOpen) {
      if (this.app.mouse.consumeDown('left')) {
        const mouse = this.app.mouse.state();
        const hit = waveHit(mouse.x, mouse.y);
        if (hit !== null && setWaveCount(this.model, hit.kind, hit.delta)) {
          this.dirty = true;
          this.cancelConfirmations();
        }
      }
      return;
    }
    if (this.app.mouse.consumeDown('left')) {
      const mouse = this.app.mouse.state();
      const picked = paletteAt(mouse.x, mouse.y);
      if (picked !== null) {
        this.model.brush = picked;
        this.cancelConfirmations();
      }
    }
    this.updateMouse();
  }

  private cancelConfirmations(): void {
    this.confirmNew = false;
    this.exitConfirm = false;
  }

  private showMessage(text: string): void {
    this.message = text;
    this.messageTicks = MESSAGE_TICKS;
  }

  private closeDialog(): void {
    this.dialogOpen = false;
    this.app.keyboard.consume('Escape');
  }

  private toggleWave(): void {
    this.waveOpen = !this.waveOpen;
    if (this.waveOpen && this.stroking) {
      if (endStroke(this.model)) this.dirty = true;
      this.stroking = false;
      this.wasDown = false;
    }
  }

  private handleNew(): void {
    if (this.dirty && !this.confirmNew) {
      this.confirmNew = true;
      this.exitConfirm = false;
      this.showMessage('N OTRA VEZ');
      return;
    }
    this.cancelConfirmations();
    resetModel(this.model);
    this.dirty = true;
    this.stroking = false;
    this.wasDown = false;
  }

  private handleEscape(): void {
    if (this.waveOpen) {
      this.waveOpen = false;
      return;
    }
    if (this.exitConfirm) {
      this.exitConfirm = false;
      this.app.scenes.change(new TitleScene(this.app));
      return;
    }
    if (this.dirty) {
      this.exitConfirm = true;
      this.confirmNew = false;
      return;
    }
    this.app.scenes.change(new TitleScene(this.app));
  }

  private startTest(): void {
    const model = this.model;
    const dirty = this.dirty;
    this.app.scenes.change(
      new GameScene(this.app, createCampaign(loadHiScore()), toLevel(model), Date.now(), {
        onExit: () => {
          const editor = new EditorScene(this.app, model);
          editor.dirty = dirty;
          this.app.scenes.change(editor);
        },
      }),
    );
  }

  private async save(): Promise<void> {
    this.dialogOpen = true;
    const name = await promptText({ title: 'NOMBRE DEL NIVEL', value: this.model.name });
    this.closeDialog();
    if (name === null) return;
    this.model.name = name;
    saveUserLevel(toLevel(this.model));
    this.dirty = false;
    this.showMessage('GUARDADO');
  }

  private async load(): Promise<void> {
    const levels = loadUserLevels();
    if (levels.length === 0) return;
    this.dialogOpen = true;
    const chosen = await promptChoice(
      'CARGAR NIVEL',
      levels.map((level) => level.name),
    );
    this.closeDialog();
    if (chosen === null) return;
    const level = levels.find((item) => item.name === chosen);
    if (!level) return;
    this.model = fromLevel(level);
    this.dirty = true;
    this.stroking = false;
    this.wasDown = false;
  }

  private async importJson(): Promise<void> {
    this.dialogOpen = true;
    const json = await promptText({ title: 'IMPORTAR JSON', multiline: true });
    this.closeDialog();
    if (json === null) return;
    try {
      const level = importLevel(json);
      this.model = fromLevel(level);
      this.dirty = true;
      this.stroking = false;
      this.wasDown = false;
    } catch {
      this.showMessage('JSON NO VALIDO');
    }
  }

  private async exportJson(): Promise<void> {
    const json = exportLevel(toLevel(this.model));
    const copied = copyToClipboard(json);
    this.dialogOpen = true;
    await promptText({ title: 'EXPORTAR JSON', value: json, multiline: true, editable: false });
    this.closeDialog();
    await copied;
    this.showMessage('EXPORTADO');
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
        this.cancelConfirmations();
      }
    } else if (down && this.stroking) {
      const sub = subAt(mouse.x, mouse.y);
      if (sub !== null) paint(this.model, sub.sx, sub.sy, erase);
    }
    if (!down && this.stroking) {
      if (endStroke(this.model)) this.dirty = true;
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
    if (this.waveOpen) this.drawWavePanel(ctx);
    if (this.exitConfirm) this.drawExitConfirm(ctx);
    if (this.messageTicks > 0) {
      drawText(ctx, this.message, SCREEN_W / 2, SCREEN_H - 8, '#e8c020', 'center');
    }
  }

  private drawExitConfirm(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(FIELD_X, FIELD_Y + 84, FIELD_PX, 44);
    drawText(ctx, 'SALIR SIN GUARDAR?', FIELD_X + FIELD_PX / 2, FIELD_Y + 90, '#e8c020', 'center');
    drawText(ctx, 'S GUARDAR', FIELD_X + FIELD_PX / 2, FIELD_Y + 104, '#ffffff', 'center');
    drawText(ctx, 'ESC SALIR', FIELD_X + FIELD_PX / 2, FIELD_Y + 116, '#ffffff', 'center');
  }

  private drawWavePanel(ctx: CanvasRenderingContext2D): void {
    const { x, y, w, h } = WAVE_PANEL;
    ctx.fillStyle = '#101010';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#e8c020';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    drawText(ctx, 'OLEADA', x + 8, y + 8, '#e8c020');
    drawText(ctx, `TOTAL ${waveTotal(this.model.wave)}`, x + w - 8, y + 8, '#ffffff', 'right');
    for (let i = 0; i < WAVE_KINDS.length; i++) {
      const kind = WAVE_KINDS[i] ?? 'basic';
      const rowY = y + 24 + i * 14;
      drawText(ctx, WAVE_LABELS[i] ?? '', x + 8, rowY + 3, '#ffffff');
      const count = this.model.wave[kind];
      drawText(ctx, String(count), x + 96, rowY + 3, count === 0 ? '#e04040' : '#ffffff', 'center');
      this.drawWaveButton(ctx, x + 120, rowY, -1);
      this.drawWaveButton(ctx, x + 140, rowY, 1);
    }
  }

  private drawWaveButton(ctx: CanvasRenderingContext2D, x: number, y: number, delta: 1 | -1): void {
    ctx.fillStyle = '#202020';
    ctx.fillRect(x, y, 12, 12);
    ctx.strokeStyle = '#e8c020';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, 11, 11);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 3, y + 5, 6, 2);
    if (delta > 0) ctx.fillRect(x + 5, y + 3, 2, 6);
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
    if (this.dialogOpen) return;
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
