import type { App } from '../app';
import type { Campaign } from '../campaign';
import { campaignAfterLoss, campaignAfterWin, campaignLevel, campaignSeeds, campaignWithHiScore } from '../campaign';
import type { Scene } from '../core/scenes';
import { BUILTIN_LEVELS } from '../levels/builtin';
import type { LevelData } from '../levels/format';
import { saveHiScore } from '../hiscore';
import { DebrisLayer } from '../render/debris';
import { EffectsLayer } from '../render/effects';
import { drawText } from '../render/font';
import { FIELD_X, FIELD_Y, SCREEN_H, SCREEN_W } from '../render/layout';
import { ScreenShake } from '../render/shake';
import { createState, step } from '../sim/world';
import type { GameState } from '../sim/types';
import { GameOverScene } from './gameOverScene';
import { StageIntroScene } from './stageIntroScene';
import { TallyScene } from './tallyScene';
import { TitleScene } from './titleScene';

export interface GameSceneOptions {
  /**
   * Si existe, la partida es una prueba del editor: al salir con Esc o al terminar
   * se llama a `onExit` en lugar de ir al título, al recuento o a game over,
   * sin guardar récord.
   */
  onExit?: () => void;
}

/**
 * Partida en curso: alimenta la simulación con la entrada del teclado
 * y reparte los eventos al audio y a los efectos visuales.
 */
export class GameScene implements Scene {
  private readonly state: GameState;
  private readonly effects = new EffectsLayer();
  private readonly debris = new DebrisLayer();
  private readonly shake = new ScreenShake();
  private paused = false;
  private confirmExit = false;
  private blink = 0;
  private ended = false;
  private lastPlayerTankId: number | null = null;
  private lastMoveTicks = -1;

  constructor(
    private readonly app: App,
    private readonly campaign: Campaign,
    level: LevelData,
    seed: number = Date.now(),
    private readonly options: GameSceneOptions = {},
  ) {
    this.state = createState(level, seed, campaignSeeds(campaign), campaign.levelIndex);
  }

  enter(): void {
    this.app.audio.stopMusic();
    this.app.audio.stopEngine();
    this.updateEngine();
  }

  exit(): void {
    this.app.audio.stopEngine();
    this.app.audio.stopMusic();
  }

  update(): void {
    const { keyboard } = this.app;
    if (this.ended) {
      this.app.audio.stopEngine();
      return;
    }
    this.blink++;

    if (this.confirmExit) {
      this.app.audio.stopEngine();
      if (keyboard.consume('Enter')) {
        if (this.options.onExit) this.options.onExit();
        else this.app.scenes.change(new TitleScene(this.app));
        return;
      }
      if (keyboard.consume('Escape')) this.confirmExit = false;
      return;
    }

    if (keyboard.consume('Escape')) {
      this.confirmExit = true;
      return;
    }
    if (keyboard.consume('KeyP')) {
      this.paused = !this.paused;
      if (this.paused) this.app.audio.stopEngine();
      return;
    }
    if (this.paused) {
      this.app.audio.stopEngine();
      return;
    }

    const events = step(this.state, [keyboard.sample()]);
    this.app.renderer.handle(events);
    this.app.audio.handle(events);
    this.effects.handle(events);
    this.debris.handle(events);
    this.shake.handle(events);
    this.effects.update();
    this.debris.update();
    this.shake.update();
    this.updateEngine();

    if (this.state.status === 'won') this.finishWon();
    else if (this.state.status === 'lost') this.finishLost();
  }

  /** El motor solo cambia cuando el tanque del jugador se ha movido de verdad. */
  private updateEngine(): void {
    const player = this.state.tanks.find((tank) => tank.side === 'player' && tank.playerIndex === 0);
    if (!player) {
      this.lastPlayerTankId = null;
      this.lastMoveTicks = -1;
      this.app.audio.stopEngine();
      return;
    }
    const moving = player.id === this.lastPlayerTankId && player.moveTicks !== this.lastMoveTicks;
    this.lastPlayerTankId = player.id;
    this.lastMoveTicks = player.moveTicks;
    this.app.audio.setEngine(moving);
  }

  private finishWon(): void {
    this.ended = true;
    if (this.options.onExit) {
      this.exit();
      this.options.onExit();
      return;
    }
    const wonCampaign = campaignAfterWin(this.campaign, this.state);
    const withScore = campaignWithHiScore(wonCampaign, this.state);
    const hiScore = Math.max(withScore.hiScore, ...wonCampaign.players.map((p) => p.score));
    const finalCampaign = { ...withScore, hiScore };
    saveHiScore(finalCampaign.hiScore);
    this.app.scenes.change(
      new TallyScene(this.app, this.state, {
        won: true,
        onDone: () => {
          const nextLevel = campaignLevel(finalCampaign, BUILTIN_LEVELS);
          this.app.scenes.change(
            new StageIntroScene(this.app, finalCampaign.levelIndex, () => {
              this.app.scenes.change(new GameScene(this.app, finalCampaign, nextLevel));
            }),
          );
        },
      }),
    );
  }

  private finishLost(): void {
    this.ended = true;
    if (this.options.onExit) {
      this.exit();
      this.options.onExit();
      return;
    }
    const prevHi = this.campaign.hiScore;
    const withScore = campaignWithHiScore(this.campaign, this.state);
    saveHiScore(withScore.hiScore);
    const score = this.state.players[0]?.score ?? 0;
    const reset = campaignAfterLoss(withScore);
    this.app.scenes.change(
      new TallyScene(this.app, this.state, {
        won: false,
        onDone: () => {
          this.app.scenes.change(
            new GameOverScene(this.app, score, withScore.hiScore, score > prevHi, () => {
              this.app.scenes.change(new TitleScene(this.app, reset.hiScore));
            }),
          );
        },
      }),
    );
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#7c7c7c';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    const offset = this.shake.offset();
    ctx.save();
    ctx.translate(offset.x, offset.y);
    this.app.renderer.draw(ctx, this.state);
    this.effects.draw(ctx, FIELD_X, FIELD_Y);
    this.debris.draw(ctx, FIELD_X, FIELD_Y);
    ctx.restore();
    if (this.paused && !this.confirmExit && Math.floor(this.blink / 30) % 2 === 0) {
      drawText(ctx, 'PAUSA', FIELD_X + 104, FIELD_Y + 100, '#ffffff', 'center');
    }
    if (this.confirmExit) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(FIELD_X, FIELD_Y + 88, 208, 32);
      drawText(ctx, 'SALIR?', FIELD_X + 104, FIELD_Y + 94, '#e8c020', 'center');
      drawText(ctx, 'ENTER/ESC', FIELD_X + 104, FIELD_Y + 106, '#ffffff', 'center');
    }
    if (this.state.gameOverTicks > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(FIELD_X, FIELD_Y + 88, 208, 32);
      drawText(ctx, 'GAME OVER', FIELD_X + 104, FIELD_Y + 100, '#e04040', 'center');
    }
  }
}
