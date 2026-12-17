import { SCREEN_H, SCREEN_W } from '../render/layout';

/** Una pantalla del juego: título, partida, editor, etc. */
export interface Scene {
  enter?(): void;
  exit?(): void;
  /** Un paso de lógica (60 Hz). */
  update(): void;
  render(ctx: CanvasRenderingContext2D, alpha: number): void;
}

export const TRANSITION_HALF_TICKS = 9;

type TransitionPhase = 'closing' | 'opening';

interface TransitionState {
  phase: TransitionPhase;
  tick: number;
  pending: Scene | null;
}

/**
 * Gestiona la escena activa y las transiciones entre escenas.
 * La transición es una cortinilla negra vertical de 0,3 s (18 ticks a 60 Hz).
 */
export class SceneManager {
  private currentScene: Scene | null = null;
  private transition: TransitionState | null = null;

  /** Escena actual (expuesta en solo lectura). */
  get current(): Scene | null {
    return this.currentScene;
  }

  change(scene: Scene): void {
    if (this.currentScene === null) {
      this.currentScene = scene;
      scene.enter?.();
      return;
    }

    if (this.transition) {
      this.transition = { phase: 'closing', tick: 0, pending: scene };
      return;
    }

    this.transition = { phase: 'closing', tick: 0, pending: scene };
  }

  update(): void {
    if (!this.transition) {
      this.currentScene?.update();
      return;
    }

    this.transition.tick++;
    if (this.transition.phase === 'closing') {
      if (this.transition.tick === TRANSITION_HALF_TICKS) {
        this.currentScene?.exit?.();
        this.currentScene = this.transition.pending;
        this.transition.pending = null;
        this.currentScene?.enter?.();
        this.transition = { phase: 'opening', tick: 0, pending: null };
      }
      return;
    }

    if (this.transition.tick === TRANSITION_HALF_TICKS) {
      this.transition = null;
    }
  }

  render(ctx: CanvasRenderingContext2D, alpha: number): void {
    this.currentScene?.render(ctx, alpha);
    if (!this.transition) return;

    const p =
      this.transition.phase === 'closing'
        ? this.transition.tick / TRANSITION_HALF_TICKS
        : 1 - this.transition.tick / TRANSITION_HALF_TICKS;
    if (p <= 0) return;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SCREEN_W, Math.ceil(SCREEN_H * p));
  }
}
