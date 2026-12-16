import type { SoundSink, Voice } from './synth';

/** Una nota: frecuencia en Hz (0 = silencio) y duración en pasos del secuenciador. */
export type Note = [freq: number, steps: number];

export interface Song {
  lead: Note[];
  bass?: Note[];
}

export interface ScheduledNote {
  freq: number;
  start: number;
  duration: number;
  voice: 'lead' | 'bass';
}

/** Un paso es una semicorchea. */
export function secondsPerStep(bpm: number): number {
  return 60 / Math.max(1, bpm) / 4;
}

/** Convierte notas en tiempos absolutos; los silencios avanzan el reloj pero no suenan. */
export function scheduleNotes(notes: readonly Note[], bpm: number, start: number): ScheduledNote[] {
  const step = secondsPerStep(bpm);
  const scheduled: ScheduledNote[] = [];
  let t = start;
  for (const [freq, steps] of notes) {
    const duration = Math.max(0, steps) * step;
    if (freq > 0) scheduled.push({ freq, start: t, duration, voice: 'lead' });
    t += duration;
  }
  return scheduled;
}

/** Programa melodía y bajo en paralelo. */
export function scheduleSong(song: Song, bpm: number, start: number): ScheduledNote[] {
  const lead = scheduleNotes(song.lead, bpm, start);
  const bass = scheduleNotes(song.bass ?? [], bpm, start).map((note) => ({ ...note, voice: 'bass' as const }));
  return [...lead, ...bass];
}

export interface MusicSink extends SoundSink {
  ready(): boolean;
}

/** Secuenciador de melodías; programa todo con el reloj del AudioContext. */
export class Music {
  private voices: Voice[] = [];

  constructor(private readonly synth: MusicSink) {}

  play(song: Song, bpm: number): void {
    this.stop();
    if (!this.synth.ready()) return;
    const start = this.synth.now() + 0.05;
    for (const note of scheduleSong(song, bpm, start)) {
      const voice = this.synth.toneAt(
        note.freq,
        note.start,
        note.duration,
        note.voice === 'bass' ? 'triangle' : 'square',
        note.voice === 'bass' ? 0.45 : 0.6,
      );
      if (voice) this.voices.push(voice);
    }
  }

  stop(): void {
    for (const voice of this.voices) voice.stop();
    this.voices = [];
  }
}
