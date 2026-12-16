import type { SoundSink } from './synth';

export type SfxName =
  | 'shotPlayer'
  | 'shotEnemy'
  | 'brickHit'
  | 'rockHit'
  | 'explosionSmall'
  | 'explosionBig'
  | 'powerUpSpawned'
  | 'powerUpTaken'
  | 'extraLife'
  | 'baseDestroyed'
  | 'tallyTick'
  | 'pause';

type Sfx = (synth: SoundSink) => void;

/** Arpegio corto programado con el reloj del AudioContext. */
function arpeggio(synth: SoundSink, freqs: readonly number[], stepS: number, durationS: number): void {
  const start = synth.now();
  freqs.forEach((freq, index) => {
    synth.toneAt(freq, start + index * stepS, durationS, 'square', 0.6);
  });
}

function explosionBig(synth: SoundSink): void {
  synth.noise(0.45, 800, 100);
  synth.tone(60, 0.45, 'sine', 30, 1);
}

/** Catálogo de efectos; cada función solo habla con el `SoundSink`. */
export const SFX: Record<SfxName, Sfx> = {
  shotPlayer: (synth) => synth.tone(880, 0.08, 'square', 220),
  shotEnemy: (synth) => synth.tone(660, 0.06, 'square', 180, 0.3),
  brickHit: (synth) => synth.noise(0.06, 500, 120, 0.7),
  rockHit: (synth) => synth.tone(1200, 0.04, 'triangle', undefined, 0.6),
  explosionSmall: (synth) => {
    synth.noise(0.2, 800, 100);
    synth.tone(90, 0.2, 'sine', 40, 0.8);
  },
  explosionBig,
  powerUpSpawned: (synth) => arpeggio(synth, [523, 659, 784], 0.05, 0.05),
  powerUpTaken: (synth) => synth.tone(660, 0.15, 'square', 1320),
  extraLife: (synth) => arpeggio(synth, [880, 1108, 1320], 0.08, 0.08),
  baseDestroyed: (synth) => {
    explosionBig(synth);
    synth.tone(220, 0.6, 'triangle', 55, 0.8);
  },
  tallyTick: (synth) => synth.tone(1200, 0.02, 'square', undefined, 0.4),
  pause: (synth) => arpeggio(synth, [660, 440], 0.08, 0.08),
};
