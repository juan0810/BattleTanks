/**
 * Síntesis de efectos con Web Audio (sin archivos de sonido).
 * El AudioContext se crea en la primera interacción del usuario,
 * porque los navegadores bloquean el audio antes de eso.
 */
export class Synth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private volume = 0.4;

  /** Llamar desde un gesto del usuario (tecla o clic). */
  unlock(): void {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(this.ctx.destination);
  }

  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master) this.master.gain.value = this.volume;
  }

  /** Nota simple con caída exponencial; base de todos los efectos. */
  tone(freq: number, durationS: number, type: OscillatorType = 'square', slideTo?: number): void {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(slideTo, t + durationS);
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + durationS);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + durationS);
  }

  // PENDIENTE (fase 8): ruido blanco filtrado para explosiones y motor.
}
