import { FIELD_PX } from '../sim/types';
import type { SimEvent } from '../sim/types';

export type EffectKind = 'smallExplosion' | 'bigExplosion' | 'spark';

export interface Effect {
  kind: EffectKind;
  /** Centro, en píxeles del campo. */
  x: number;
  y: number;
  /** Ticks transcurridos desde que se creó. */
  age: number;
}

/** Ticks por fotograma de animación. */
export const EFFECT_FRAME_TICKS = 4;
/** Número de fotogramas de cada efecto. */
export const EFFECT_FRAMES: Record<EffectKind, number> = {
  smallExplosion: 3,
  bigExplosion: 5,
  spark: 2,
};

/**
 * Animaciones visuales desacopladas de la simulación (ADR-0009).
 * Las crea a partir de eventos y las avanza por tick de simulación.
 */
export class EffectsLayer {
  private readonly items: Effect[] = [];

  /** Efectos activos, en orden de creación. Solo lectura desde fuera. */
  get effects(): readonly Effect[] {
    return this.items;
  }

  /** explosion → small/bigExplosion según `big`; brickHit/rockHit → spark. Ignora los demás eventos. */
  handle(events: readonly SimEvent[]): void {
    for (const event of events) {
      if (event.type === 'explosion') {
        this.items.push({
          kind: event.big ? 'bigExplosion' : 'smallExplosion',
          x: event.x,
          y: event.y,
          age: 0,
        });
      } else if (event.type === 'brickHit' || event.type === 'rockHit') {
        this.items.push({ kind: 'spark', x: event.x, y: event.y, age: 0 });
      }
    }
  }

  /** Avanza un tick: age++ y elimina los que llegan a EFFECT_FRAMES[kind] * EFFECT_FRAME_TICKS. */
  update(): void {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const effect = this.items[i]!;
      effect.age++;
      if (effect.age >= EFFECT_FRAMES[effect.kind] * EFFECT_FRAME_TICKS) {
        this.items.splice(i, 1);
      }
    }
  }

  /** Pinta los efectos activos sin avanzarlos, recortando al rectángulo del campo. */
  draw(ctx: CanvasRenderingContext2D, originX: number, originY: number): void {
    ctx.save();
    ctx.beginPath();
    ctx.rect(originX, originY, FIELD_PX, FIELD_PX);
    ctx.clip();
    for (const effect of this.items) {
      this.drawEffect(ctx, effect, originX, originY);
    }
    ctx.restore();
  }

  clear(): void {
    this.items.length = 0;
  }

  private drawEffect(ctx: CanvasRenderingContext2D, effect: Effect, originX: number, originY: number): void {
    const frame = Math.floor(effect.age / EFFECT_FRAME_TICKS);
    const frames = EFFECT_FRAMES[effect.kind];
    const x = originX + effect.x;
    const y = originY + effect.y;

    if (effect.kind === 'spark') {
      if (frame === 0) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 2, y - 2, 4, 4);
      } else {
        ctx.fillStyle = '#f8d000';
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
      return;
    }

    const maxRadius = effect.kind === 'smallExplosion' ? 8 : 16;
    const radius = Math.ceil((maxRadius * (frame + 1)) / frames);
    this.fillCircle(ctx, x, y, radius, '#c02000');
    this.fillCircle(ctx, x, y, radius * 0.75, '#f07000');
    this.fillCircle(ctx, x, y, radius * 0.5, '#f8d000');
    this.fillCircle(ctx, x, y, radius * 0.25, '#ffffff');
  }

  private fillCircle(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string): void {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
