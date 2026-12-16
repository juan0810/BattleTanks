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
      switch (event.type) {
        case 'shot':
          this.play(event.side === 'player' ? 'shotPlayer' : 'shotEnemy');
          break;
        case 'brickHit':
          this.play('brickHit');
          break;
        case 'rockHit':
          this.play('rockHit');
          break;
        case 'explosion':
          this.play(event.big ? 'explosionBig' : 'explosionSmall');
          break;
        case 'powerUpSpawned':
          this.play('powerUpSpawned');
          break;
        case 'powerUpTaken':
          this.play('powerUpTaken');
          break;
        case 'extraLife':
          this.play('extraLife');
          break;
        case 'baseDestroyed':
          this.play('baseDestroyed');
          break;
        default:
          break;
      }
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
