import { FIELD_PX } from '../sim/types';
import type { SimEvent } from '../sim/types';

export interface DebrisParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Ticks transcurridos desde que se creó. */
  age: number;
}

export const DEBRIS_COUNT = 4;
export const DEBRIS_LIFETIME = 24;

const INITIAL_VELOCITIES: readonly { vx: number; vy: number }[] = [
  { vx: -1, vy: -2 },
  { vx: 1, vy: -2 },
  { vx: -1, vy: -1 },
  { vx: 1, vy: -1 },
];

/**
 * Partículas de escombro (1×1 px) al romperse ladrillo. Determinista:
 * sin Math.random; las velocidades salen de una tabla fija por índice.
 */
export class DebrisLayer {
  private readonly items: DebrisParticle[] = [];

  get particles(): readonly DebrisParticle[] {
    return this.items;
  }

  /** Cada `brickHit` crea DEBRIS_COUNT partículas en (x, y); ignora los demás eventos. */
  handle(events: readonly SimEvent[]): void {
    for (const event of events) {
      if (event.type !== 'brickHit') continue;
      for (let i = 0; i < DEBRIS_COUNT; i++) {
        const v = INITIAL_VELOCITIES[i]!;
        this.items.push({ x: event.x, y: event.y, vx: v.vx, vy: v.vy, age: 0 });
      }
    }
  }

  /** Avanza un tick: aplica gravedad, mueve y elimina por edad. */
  update(): void {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i]!;
      p.x += p.vx;
      p.vy += 1;
      p.y += p.vy;
      p.age += 1;
      if (p.age >= DEBRIS_LIFETIME) {
        this.items.splice(i, 1);
      }
    }
  }

  /** Dibuja las partículas en píxeles del campo, recortando al rectángulo 208×208. */
  draw(ctx: CanvasRenderingContext2D, originX: number, originY: number): void {
    ctx.save();
    ctx.beginPath();
    ctx.rect(originX, originY, FIELD_PX, FIELD_PX);
    ctx.clip();
    ctx.fillStyle = '#d07030';
    for (const p of this.items) {
      ctx.globalAlpha = Math.max(0, 1 - p.age / DEBRIS_LIFETIME);
      ctx.fillRect(originX + p.x, originY + p.y, 1, 1);
    }
    ctx.restore();
  }

  clear(): void {
    this.items.length = 0;
  }
}
