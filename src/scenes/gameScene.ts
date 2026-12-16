import type { App } from '../app';
import type { Scene } from '../core/scenes';
import type { LevelData } from '../levels/format';
import { EffectsLayer } from '../render/effects';
import { FIELD_X, FIELD_Y } from '../render/layout';
import { START_LIVES, type GameState } from '../sim/types';
import { createState, step } from '../sim/world';
import { TitleScene } from './titleScene';

/**
 * Partida en curso: alimenta la simulación con la entrada del teclado
 * y reparte los eventos al audio y a los efectos visuales.
 * PENDIENTE (fase 6): pausa, intro de nivel, recuento y game over.
 */
export class GameScene implements Scene {
  private readonly state: GameState;
  private readonly effects = new EffectsLayer();

  constructor(
    private readonly app: App,
    level: LevelData,
    seed: number = Date.now(),
  ) {
    this.state = createState(level, seed, [{ lives: START_LIVES, score: 0, weaponLevel: 0 }]);
  }

  update(): void {
    const { keyboard, scenes, audio } = this.app;
    if (keyboard.consume('Escape')) {
      scenes.change(new TitleScene(this.app));
      return;
    }
    const events = step(this.state, [keyboard.sample()]);
    audio.handle(events);
    this.effects.handle(events);
    this.effects.update();
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.app.renderer.draw(ctx, this.state);
    this.effects.draw(ctx, FIELD_X, FIELD_Y);
  }
}
