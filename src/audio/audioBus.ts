import type { SimEvent } from '../sim/types';
import type { Synth } from './synth';

/**
 * Traduce los eventos de la simulación a sonidos.
 * La simulación nunca toca el audio directamente: así sigue siendo determinista.
 * PENDIENTE (fase 8): sonidos definitivos para todos los eventos.
 */
export class AudioBus {
  constructor(private readonly synth: Synth) {}

  handle(events: readonly SimEvent[]): void {
    for (const event of events) {
      switch (event.type) {
        case 'shot':
          if (event.side === 'player') this.synth.tone(880, 0.08, 'square', 220);
          break;
        case 'brickHit':
          this.synth.tone(180, 0.06, 'square');
          break;
        case 'rockHit':
          this.synth.tone(1200, 0.04, 'triangle');
          break;
        case 'explosion':
          this.synth.tone(event.big ? 90 : 140, event.big ? 0.4 : 0.2, 'sawtooth', 40);
          break;
        case 'powerUpTaken':
          this.synth.tone(660, 0.15, 'square', 1320);
          break;
        default:
          break;
      }
    }
  }
}
