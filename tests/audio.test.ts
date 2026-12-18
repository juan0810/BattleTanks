import { describe, expect, it } from 'vitest';
import { AudioBus, EVENT_SFX } from '../src/audio/audioBus';
import type { Voice, SoundSink } from '../src/audio/synth';
import type { SimEvent } from '../src/sim/types';

interface Call {
  method: string;
  args: unknown[];
}

class FakeSynth implements SoundSink {
  readonly calls: Call[] = [];
  readonly engine: boolean[] = [];
  stopped = 0;
  engineStopped = 0;

  now(): number {
    return 0;
  }

  tone(freq: number, durationS: number, type: OscillatorType = 'square', slideTo?: number, gain = 1): void {
    this.calls.push({ method: 'tone', args: [freq, durationS, type, slideTo, gain] });
  }

  toneAt(
    freq: number,
    when: number,
    durationS: number,
    type: OscillatorType,
    gain = 1,
    slideTo?: number,
  ): Voice | null {
    this.calls.push({ method: 'toneAt', args: [freq, when, durationS, type, gain, slideTo] });
    return { stop: () => (this.stopped += 1) };
  }

  noise(durationS: number, filterFreq: number, slideTo?: number, gain = 1): void {
    this.calls.push({ method: 'noise', args: [durationS, filterFreq, slideTo, gain] });
  }

  setEngine(moving: boolean): void {
    this.engine.push(moving);
  }

  stopEngine(): void {
    this.engineStopped += 1;
  }

  tones(): unknown[][] {
    return this.calls.filter((call) => call.method === 'tone').map((call) => call.args);
  }

  noises(): unknown[][] {
    return this.calls.filter((call) => call.method === 'noise').map((call) => call.args);
  }

  scheduled(): unknown[][] {
    return this.calls.filter((call) => call.method === 'toneAt').map((call) => call.args);
  }
}

function bus(): { audio: AudioBus; synth: FakeSynth } {
  const synth = new FakeSynth();
  return { audio: new AudioBus(synth), synth };
}

describe('EVENT_SFX', () => {
  const eventTypes: readonly SimEvent['type'][] = [
    'shot',
    'brickHit',
    'rockHit',
    'explosion',
    'enemyKilled',
    'playerKilled',
    'powerUpSpawned',
    'powerUpTaken',
    'baseDestroyed',
    'stageClear',
    'gameOver',
    'extraLife',
  ];

  it('contiene las claves de todos los tipos de SimEvent', () => {
    expect(Object.keys(EVENT_SFX).sort()).toEqual([...eventTypes].sort());
  });

  it('shot mapea side player y enemy', () => {
    expect(EVENT_SFX.shot({ type: 'shot', side: 'player' })).toBe('shotPlayer');
    expect(EVENT_SFX.shot({ type: 'shot', side: 'enemy' })).toBe('shotEnemy');
  });

  it('explosion mapea big y small', () => {
    expect(EVENT_SFX.explosion({ type: 'explosion', x: 0, y: 0, big: true })).toBe('explosionBig');
    expect(EVENT_SFX.explosion({ type: 'explosion', x: 0, y: 0, big: false })).toBe('explosionSmall');
  });

  it('baseDestroyed devuelve baseDestroyed', () => {
    expect(EVENT_SFX.baseDestroyed({ type: 'baseDestroyed' })).toBe('baseDestroyed');
  });

  it('enemyKilled, playerKilled, stageClear y gameOver devuelven null', () => {
    expect(EVENT_SFX.enemyKilled({ type: 'enemyKilled', kind: 'basic', byPlayer: 0 })).toBeNull();
    expect(EVENT_SFX.playerKilled({ type: 'playerKilled', playerIndex: 0 })).toBeNull();
    expect(EVENT_SFX.stageClear({ type: 'stageClear' })).toBeNull();
    expect(EVENT_SFX.gameOver({ type: 'gameOver' })).toBeNull();
  });
});

describe('AudioBus', () => {
  it('distingue el disparo del jugador y el del enemigo', () => {
    const { audio, synth } = bus();
    audio.handle([
      { type: 'shot', side: 'player' },
      { type: 'shot', side: 'enemy' },
    ]);

    expect(synth.tones()).toEqual([
      [880, 0.08, 'square', 220, 1],
      [660, 0.06, 'square', 180, 0.3],
    ]);
  });

  it('mapea impactos y explosiones', () => {
    const { audio, synth } = bus();
    audio.handle([
      { type: 'brickHit', x: 0, y: 0 },
      { type: 'rockHit', x: 0, y: 0 },
      { type: 'explosion', x: 0, y: 0, big: false },
      { type: 'explosion', x: 0, y: 0, big: true },
    ]);

    expect(synth.noises()).toEqual([
      [0.06, 500, 120, 0.7],
      [0.2, 800, 100, 1],
      [0.45, 800, 100, 1],
    ]);
    expect(synth.tones()).toEqual([
      [1200, 0.04, 'triangle', undefined, 0.6],
      [90, 0.2, 'sine', 40, 0.8],
      [60, 0.45, 'sine', 30, 1],
    ]);
  });

  it('mapea power-ups, vida extra y base destruida', () => {
    const { audio, synth } = bus();
    audio.handle([
      { type: 'powerUpSpawned', kind: 'shield' },
      { type: 'powerUpTaken', kind: 'weapon', byPlayer: 0 },
      { type: 'extraLife', playerIndex: 0 },
      { type: 'baseDestroyed' },
    ]);

    expect(synth.scheduled()).toEqual([
      [523, 0, 0.05, 'square', 0.6, undefined],
      [659, 0.05, 0.05, 'square', 0.6, undefined],
      [784, 0.1, 0.05, 'square', 0.6, undefined],
      [880, 0, 0.08, 'square', 0.6, undefined],
      [1108, 0.08, 0.08, 'square', 0.6, undefined],
      [1320, 0.16, 0.08, 'square', 0.6, undefined],
    ]);
    expect(synth.tones()).toEqual([
      [660, 0.15, 'square', 1320, 1],
      [60, 0.45, 'sine', 30, 1],
      [220, 0.6, 'triangle', 55, 0.8],
    ]);
  });

  it('reproduce los efectos sueltos del recuento y la pausa', () => {
    const { audio, synth } = bus();
    audio.play('tallyTick');
    audio.play('pause');

    expect(synth.tones()).toEqual([[1200, 0.02, 'square', undefined, 0.4]]);
    expect(synth.scheduled()).toEqual([
      [660, 0, 0.08, 'square', 0.6, undefined],
      [440, 0.08, 0.08, 'square', 0.6, undefined],
    ]);
  });

  it('el Voice devuelto por toneAt se puede parar', () => {
    const { synth } = bus();
    const voice = synth.toneAt(440, 0, 0.1, 'square');
    voice?.stop();

    expect(synth.stopped).toBe(1);
  });

  it('delega el motor en el sintetizador', () => {
    const { audio, synth } = bus();
    audio.setEngine(true);
    audio.setEngine(false);
    audio.stopEngine();

    expect(synth.engine).toEqual([true, false]);
    expect(synth.engineStopped).toBe(1);
  });
});
