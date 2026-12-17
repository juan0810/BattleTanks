import type { SimEvent } from '../sim/types';

export const SHAKE_TICKS = 20;
export const SHAKE_AMPLITUDE = 2;

const OFFSETS = [
  { x: SHAKE_AMPLITUDE, y: 0 },
  { x: -SHAKE_AMPLITUDE, y: 0 },
  { x: 0, y: SHAKE_AMPLITUDE },
  { x: 0, y: -SHAKE_AMPLITUDE },
] as const;

const ZERO_OFFSET = { x: 0, y: 0 } as const;

/** Temblor de pantalla tras caer la base o recoger la bomba. */
export class ScreenShake {
  private remaining = 0;

  /** Reinicia la cuenta a SHAKE_TICKS si algún evento es `baseDestroyed` o `powerUpTaken` con kind 'bomb'. */
  handle(events: readonly SimEvent[]): void {
    for (const event of events) {
      if (event.type === 'baseDestroyed' || (event.type === 'powerUpTaken' && event.kind === 'bomb')) {
        this.remaining = SHAKE_TICKS;
        return;
      }
    }
  }

  /** Avanza un tick: si queda temblor, baja la cuenta. */
  update(): void {
    if (this.remaining > 0) this.remaining--;
  }

  /** Desplazamiento entero actual en píxeles; { x: 0, y: 0 } si no hay temblor. */
  offset(): { x: number; y: number } {
    if (this.remaining <= 0) return { x: ZERO_OFFSET.x, y: ZERO_OFFSET.y };
    const elapsed = SHAKE_TICKS - this.remaining;
    const phase = Math.floor(elapsed / 2) % 4;
    const o = OFFSETS[phase]!;
    return { x: o.x, y: o.y };
  }
}
