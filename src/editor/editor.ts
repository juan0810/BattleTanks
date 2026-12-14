import type { App } from '../app';
import type { Scene } from '../core/scenes';
import { drawText } from '../render/font';
import { SCREEN_H, SCREEN_W } from '../render/layout';
import { TitleScene } from '../scenes/titleScene';

/**
 * PENDIENTE (fase 9): editor de niveles.
 * Contrato:
 *  - paleta con los tipos de terreno; pintar y borrar con el ratón sobre la rejilla;
 *  - los puntos de aparición y la base no se pueden tapar;
 *  - opción de simetría horizontal;
 *  - probar el nivel al momento (abre GameScene con el nivel en edición);
 *  - guardar/cargar con `levels/storage.ts`, importar/exportar JSON.
 */
export class EditorScene implements Scene {
  constructor(private readonly app: App) {}

  update(): void {
    if (this.app.keyboard.consume('Escape')) this.app.scenes.change(new TitleScene(this.app));
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    drawText(ctx, 'EDITOR DE NIVELES', SCREEN_W / 2, 90, '#e8c020', 'center');
    drawText(ctx, 'EN CONSTRUCCION', SCREEN_W / 2, 110, '#ffffff', 'center');
    drawText(ctx, 'ESC  VOLVER', SCREEN_W / 2, 130, '#ffffff', 'center');
  }
}
