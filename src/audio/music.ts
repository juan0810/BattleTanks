import type { Synth } from './synth';

/** Una nota: frecuencia en Hz (0 = silencio) y duración en pasos del secuenciador. */
export type Note = [freq: number, steps: number];

/**
 * PENDIENTE (fase 8): secuenciador para las melodías propias del juego
 * (inicio de nivel, nivel superado, game over).
 * Contrato: `play(notes, bpm)` programa las notas sobre el Synth; `stop()` las corta.
 */
export class Music {
  constructor(private readonly synth: Synth) {}

  play(_notes: Note[], _bpm: number): void {
    void this.synth; // Sin implementar todavía.
  }

  stop(): void {
    // Sin implementar todavía.
  }
}
