import { describe, expect, it } from 'vitest';
import { Music, scheduleNotes, scheduleSong, secondsPerStep, type MusicSink } from '../src/audio/music';
import type { Voice } from '../src/audio/synth';

interface ToneCall {
  freq: number;
  when: number;
  durationS: number;
  type: OscillatorType;
  gain: number;
}

class FakeMusicSynth implements MusicSink {
  readyValue = true;
  currentTime = 10;
  readonly tones: ToneCall[] = [];
  stops = 0;

  ready(): boolean {
    return this.readyValue;
  }

  now(): number {
    return this.currentTime;
  }

  tone(): void {}

  toneAt(freq: number, when: number, durationS: number, type: OscillatorType, gain = 1): Voice | null {
    this.tones.push({ freq, when, durationS, type, gain });
    return { stop: () => (this.stops += 1) };
  }

  noise(): void {}
}

describe('secuenciador', () => {
  it('secondsPerStep usa semicorcheas', () => {
    expect(secondsPerStep(120)).toBe(0.125);
    expect(secondsPerStep(150)).toBe(0.1);
  });

  it('scheduleNotes avanza con silencios y no los devuelve', () => {
    const notes = scheduleNotes(
      [
        [440, 4],
        [0, 2],
        [660, 2],
      ],
      120,
      1,
    );

    expect(notes).toEqual([
      { freq: 440, start: 1, duration: 0.5, voice: 'lead' },
      { freq: 660, start: 1.75, duration: 0.25, voice: 'lead' },
    ]);
  });

  it('scheduleSong incluye melodía y bajo', () => {
    const notes = scheduleSong(
      {
        lead: [[440, 4]],
        bass: [[110, 4]],
      },
      120,
      0,
    );

    expect(notes).toEqual([
      { freq: 440, start: 0, duration: 0.5, voice: 'lead' },
      { freq: 110, start: 0, duration: 0.5, voice: 'bass' },
    ]);
  });
});

describe('Music', () => {
  it('no programa nada si el sintetizador no está listo', () => {
    const synth = new FakeMusicSynth();
    synth.readyValue = false;
    const music = new Music(synth);

    music.play({ lead: [[440, 4]] }, 120);

    expect(synth.tones).toEqual([]);
  });

  it('programa melodía y bajo con sus ondas y ganancias', () => {
    const synth = new FakeMusicSynth();
    const music = new Music(synth);

    music.play(
      {
        lead: [[440, 4]],
        bass: [[110, 4]],
      },
      120,
    );

    expect(synth.tones).toEqual([
      { freq: 440, when: 10.05, durationS: 0.5, type: 'square', gain: 0.6 },
      { freq: 110, when: 10.05, durationS: 0.5, type: 'triangle', gain: 0.45 },
    ]);
  });

  it('stop para todas las voces programadas', () => {
    const synth = new FakeMusicSynth();
    const music = new Music(synth);
    music.play({ lead: [[440, 4]], bass: [[110, 4]] }, 120);

    music.stop();

    expect(synth.stops).toBe(2);
  });
});
