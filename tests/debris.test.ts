import { describe, expect, it } from 'vitest';
import { DebrisLayer } from '../src/render/debris';

describe('DebrisLayer', () => {
  it('handle con un brickHit crea 4 partículas con velocidades del contrato', () => {
    const debris = new DebrisLayer();
    debris.handle([{ type: 'brickHit', x: 40, y: 60 }]);

    expect(debris.particles).toEqual([
      { x: 40, y: 60, vx: -1, vy: -2, age: 0 },
      { x: 40, y: 60, vx: 1, vy: -2, age: 0 },
      { x: 40, y: 60, vx: -1, vy: -1, age: 0 },
      { x: 40, y: 60, vx: 1, vy: -1, age: 0 },
    ]);
  });

  it('rockHit, explosion y shot no crean partículas; dos brickHit crean 8', () => {
    const debris = new DebrisLayer();
    debris.handle([
      { type: 'rockHit', x: 1, y: 2 },
      { type: 'explosion', x: 1, y: 2, big: false },
      { type: 'shot', side: 'player' },
    ]);
    expect(debris.particles).toHaveLength(0);

    debris.handle([
      { type: 'brickHit', x: 10, y: 10 },
      { type: 'brickHit', x: 20, y: 20 },
    ]);
    expect(debris.particles).toHaveLength(8);
  });

  it('update aplica gravedad y movimiento', () => {
    const debris = new DebrisLayer();
    debris.handle([{ type: 'brickHit', x: 40, y: 60 }]);

    debris.update();
    expect(debris.particles[0]).toEqual({ x: 39, y: 59, vx: -1, vy: -1, age: 1 });

    debris.update();
    debris.update();
    expect(debris.particles[0]).toEqual({ x: 37, y: 60, vx: -1, vy: 1, age: 3 });
  });

  it('las partículas desaparecen a los 24 ticks', () => {
    const debris = new DebrisLayer();
    debris.handle([{ type: 'brickHit', x: 0, y: 0 }]);

    for (let i = 0; i < 23; i++) debris.update();
    expect(debris.particles).toHaveLength(4);

    debris.update();
    expect(debris.particles).toHaveLength(0);
  });

  it('clear() vacía la lista', () => {
    const debris = new DebrisLayer();
    debris.handle([{ type: 'brickHit', x: 0, y: 0 }]);
    debris.clear();
    expect(debris.particles).toEqual([]);
  });
});
