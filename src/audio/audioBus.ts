import type { SimEvent } from '../sim/types';
import { SFX, type SfxName } from './sfx';
import type { SoundSink } from './synth';

/**
 * Traduce los eventos de la simulación a sonidos.
 * La simulación nunca toca el audio directamente: así sigue siendo determinista.
 */
export class AudioBus {
  constructor(private readonly synth: SoundSink) {}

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
}
