import { TICK_RATE } from '../sim/types';

/**
 * Bucle de paso fijo: la lógica avanza siempre en pasos de `stepMs`
 * y el render recibe `alpha` (0..1) para interpolar entre dos pasos.
 */
export class FixedLoop {
  private acc = 0;
  private last: number | null = null;
  private rafId = 0;
  private running = false;

  constructor(
    private readonly update: () => void,
    private readonly render: (alpha: number) => void,
    readonly stepMs: number = 1000 / TICK_RATE,
  ) {}

  /** Acumula tiempo y ejecuta los pasos pendientes. Devuelve cuántos ejecutó. */
  advance(dtMs: number): number {
    // Tope para no entrar en espiral tras una pestaña en segundo plano.
    this.acc += Math.min(dtMs, 250);
    let steps = 0;
    while (this.acc >= this.stepMs) {
      this.update();
      this.acc -= this.stepMs;
      steps++;
    }
    return steps;
  }

  get alpha(): number {
    return this.acc / this.stepMs;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.last = null;
    const frame = (now: number): void => {
      if (!this.running) return;
      if (this.last !== null) this.advance(now - this.last);
      this.last = now;
      this.render(this.alpha);
      this.rafId = requestAnimationFrame(frame);
    };
    this.rafId = requestAnimationFrame(frame);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }
}
