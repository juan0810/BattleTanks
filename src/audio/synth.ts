/**
 * Síntesis de efectos con Web Audio (sin archivos de sonido).
 * El AudioContext se crea en la primera interacción del usuario,
 * porque los navegadores bloquean el audio antes de eso.
 */

/** Una voz programada; permite pararla antes de que termine. */
export interface Voice {
  stop(): void;
}

/** Lo mínimo que necesita el catálogo de efectos para sonar. */
export interface SoundSink {
  now(): number;
  tone(freq: number, durationS: number, type?: OscillatorType, slideTo?: number, gain?: number): void;
  toneAt(
    freq: number,
    when: number,
    durationS: number,
    type: OscillatorType,
    gain?: number,
    slideTo?: number,
  ): Voice | null;
  noise(durationS: number, filterFreq: number, slideTo?: number, gain?: number): void;
}

const MAX_VOICES = 8;
const ATTACK_S = 0.005;
const MIN_GAIN = 0.0001;

interface ActiveVoice {
  node: AudioScheduledSourceNode;
  end: number;
}

interface Engine {
  osc: OscillatorNode;
  lfo: OscillatorNode;
  lfoGain: GainNode;
  gain: GainNode;
}

export class Synth implements SoundSink {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private volume = 0.4;
  private muted = false;
  private engine: Engine | null = null;
  private engineMoving = false;
  private readonly voices: ActiveVoice[] = [];

  /** Llamar desde un gesto del usuario (tecla o clic). */
  unlock(): void {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -24;
    this.compressor.knee.value = 30;
    this.compressor.ratio.value = 12;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.25;
    this.applyMasterGain();
    this.master.connect(this.compressor).connect(this.ctx.destination);
    this.noiseBuffer = this.createNoiseBuffer();
    if (this.engineMoving) this.setEngine(true);
  }

  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    this.applyMasterGain();
  }

  getVolume(): number {
    return this.volume;
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyMasterGain();
  }

  /** Motor continuo: grave cuando está parado y más agudo al moverse. */
  setEngine(moving: boolean): void {
    this.engineMoving = moving;
    if (!this.ctx || !this.master) return;
    if (!this.engine) this.createEngine();
    if (!this.engine) return;
    const t = this.ctx.currentTime;
    this.engine.osc.frequency.setTargetAtTime(moving ? 78 : 55, t, 0.05);
    this.engine.gain.gain.setTargetAtTime(moving ? 0.08 : 0.025, t, 0.05);
  }

  stopEngine(): void {
    this.engineMoving = false;
    if (!this.engine) return;
    try {
      this.engine.osc.stop();
      this.engine.lfo.stop();
    } catch {
      // Ya estaba parado.
    }
    this.engine.osc.disconnect();
    this.engine.lfo.disconnect();
    this.engine.lfoGain.disconnect();
    this.engine.gain.disconnect();
    this.engine = null;
  }

  now(): number {
    return this.ctx?.currentTime ?? 0;
  }

  /** ¿Hay AudioContext listo para programar notas? */
  ready(): boolean {
    return this.ctx !== null && this.ctx.state !== 'closed';
  }

  /** Nota simple con caída exponencial; base de todos los efectos. */
  tone(freq: number, durationS: number, type: OscillatorType = 'square', slideTo?: number, gain = 1): void {
    this.toneAt(freq, this.now(), durationS, type, gain, slideTo);
  }

  /** Nota programada en un instante concreto (segundos del AudioContext). */
  toneAt(
    freq: number,
    when: number,
    durationS: number,
    type: OscillatorType,
    gain = 1,
    slideTo?: number,
  ): Voice | null {
    if (!this.ctx || !this.master) return null;
    this.pruneVoices();
    const t = Math.max(when, this.ctx.currentTime);
    const end = t + Math.max(durationS, ATTACK_S + 0.001);
    const osc = this.ctx.createOscillator();
    const envelope = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(1, freq), t);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), end);
    }
    const peak = Math.max(MIN_GAIN, 0.5 * Math.max(0, gain));
    envelope.gain.setValueAtTime(MIN_GAIN, t);
    envelope.gain.exponentialRampToValueAtTime(peak, t + ATTACK_S);
    envelope.gain.exponentialRampToValueAtTime(MIN_GAIN, end);
    osc.connect(envelope).connect(this.master);
    osc.start(t);
    osc.stop(end);
    this.registerVoice(osc, end);
    return { stop: () => this.stopVoice(osc) };
  }

  /** Ruido blanco filtrado en paso bajo, para impactos y explosiones. */
  noise(durationS: number, filterFreq: number, slideTo?: number, gain = 1): void {
    if (!this.ctx || !this.master || !this.noiseBuffer) return;
    this.pruneVoices();
    const t = this.ctx.currentTime;
    const end = t + Math.max(durationS, 0.01);
    const source = this.ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.max(20, filterFreq), t);
    if (slideTo !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), end);
    }
    const envelope = this.ctx.createGain();
    const peak = Math.max(MIN_GAIN, 0.5 * Math.max(0, gain));
    envelope.gain.setValueAtTime(MIN_GAIN, t);
    envelope.gain.exponentialRampToValueAtTime(peak, t + ATTACK_S);
    envelope.gain.exponentialRampToValueAtTime(MIN_GAIN, end);
    source.connect(filter).connect(envelope).connect(this.master);
    source.start(t);
    source.stop(end);
    this.registerVoice(source, end);
  }

  private applyMasterGain(): void {
    if (this.master) this.master.gain.value = this.muted ? 0 : this.volume;
  }

  private createEngine(): void {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 55;
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 5;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 4;
    lfo.connect(lfoGain).connect(osc.frequency);
    const gain = this.ctx.createGain();
    gain.gain.value = 0.025;
    osc.connect(gain).connect(this.master);
    osc.start();
    lfo.start();
    this.engine = { osc, lfo, lfoGain, gain };
  }

  private createNoiseBuffer(): AudioBuffer {
    const ctx = this.ctx!;
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  private registerVoice(node: AudioScheduledSourceNode, end: number): void {
    if (this.voices.length >= MAX_VOICES) {
      const oldest = this.voices.shift();
      if (oldest) this.stopVoice(oldest.node);
    }
    this.voices.push({ node, end });
  }

  private pruneVoices(): void {
    const now = this.now();
    for (let i = this.voices.length - 1; i >= 0; i--) {
      if (this.voices[i]!.end <= now) this.voices.splice(i, 1);
    }
  }

  private stopVoice(node: AudioScheduledSourceNode): void {
    try {
      node.stop();
    } catch {
      // Ya había terminado; no hay nada que parar.
    }
    const index = this.voices.findIndex((voice) => voice.node === node);
    if (index >= 0) this.voices.splice(index, 1);
  }
}
