import type { SimEvent } from '../sim/types';
import type { Song } from './music';
import { SFX, type SfxName } from './sfx';
import type { SoundSink } from './synth';

export interface MusicOutput {
  play(song: Song, bpm: number): void;
  stop(): void;
}

export interface EngineOutput {
  setEngine(moving: boolean): void;
  stopEngine(): void;
}

export type EventSfxHandler = (event: SimEvent) => SfxName | null;

export const EVENT_SFX: Record<SimEvent['type'], EventSfxHandler> = {
  shot: (event) => (event.type === 'shot' && event.side === 'player' ? 'shotPlayer' : 'shotEnemy'),
  brickHit: () => 'brickHit',
  rockHit: () => 'rockHit',
  explosion: (event) => (event.type === 'explosion' && event.big ? 'explosionBig' : 'explosionSmall'),
  enemyKilled: () => null,
  playerKilled: () => null,
  powerUpSpawned: () => 'powerUpSpawned',
  powerUpTaken: () => 'powerUpTaken',
  baseDestroyed: () => 'baseDestroyed',
  stageClear: () => null,
  gameOver: () => null,
  extraLife: () => 'extraLife',
};

/**
 * Traduce los eventos de la simulación a sonidos.
 * La simulación nunca toca el audio directamente: así sigue siendo determinista.
 */
export class AudioBus {
  constructor(
    private readonly synth: SoundSink & Partial<EngineOutput>,
    private readonly music: MusicOutput | null = null,
  ) {}

  handle(events: readonly SimEvent[]): void {
    for (const event of events) {
      const name = EVENT_SFX[event.type](event);
      if (name !== null) this.play(name);
    }
  }

  /** Reproduce un efecto suelto (recuento, pausa…). */
  play(name: SfxName): void {
    SFX[name](this.synth);
  }

  /** Programa una melodía; la escena decide cuándo empieza y cuándo se corta. */
  playMusic(song: Song, bpm: number): void {
    this.music?.play(song, bpm);
  }

  stopMusic(): void {
    this.music?.stop();
  }

  setEngine(moving: boolean): void {
    this.synth.setEngine?.(moving);
  }

  stopEngine(): void {
    this.synth.stopEngine?.();
  }
}
