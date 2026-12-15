import { describe, expect, it } from 'vitest';
import { EffectsLayer } from '../src/render/effects';

describe('EffectsLayer', () => {
  it('explosion crea small/bigExplosion en la posición indicada', () => {
    const effects = new EffectsLayer();
    effects.handle([
      { type: 'explosion', x: 10, y: 20, big: false },
      { type: 'explosion', x: 30, y: 40, big: true },
    ]);

    expect(effects.effects).toEqual([
      { kind: 'smallExplosion', x: 10, y: 20, age: 0 },
      { kind: 'bigExplosion', x: 30, y: 40, age: 0 },
    ]);
  });

  it('brickHit y rockHit crean spark; shot no crea nada', () => {
    const effects = new EffectsLayer();
    effects.handle([
      { type: 'brickHit', x: 1, y: 2 },
      { type: 'rockHit', x: 3, y: 4 },
      { type: 'shot', side: 'player' },
    ]);

    expect(effects.effects).toEqual([
      { kind: 'spark', x: 1, y: 2, age: 0 },
      { kind: 'spark', x: 3, y: 4, age: 0 },
    ]);
  });

  it('desaparece exactamente tras su duración en ticks', () => {
    const spark = new EffectsLayer();
    spark.handle([{ type: 'brickHit', x: 0, y: 0 }]);
    for (let i = 0; i < 7; i++) spark.update();
    expect(spark.effects).toHaveLength(1);
    spark.update();
    expect(spark.effects).toHaveLength(0);

    const small = new EffectsLayer();
    small.handle([{ type: 'explosion', x: 0, y: 0, big: false }]);
    for (let i = 0; i < 11; i++) small.update();
    expect(small.effects).toHaveLength(1);
    small.update();
    expect(small.effects).toHaveLength(0);

    const big = new EffectsLayer();
    big.handle([{ type: 'explosion', x: 0, y: 0, big: true }]);
    for (let i = 0; i < 19; i++) big.update();
    expect(big.effects).toHaveLength(1);
    big.update();
    expect(big.effects).toHaveLength(0);
  });

  it('clear() vacía la lista', () => {
    const effects = new EffectsLayer();
    effects.handle([
      { type: 'explosion', x: 0, y: 0, big: true },
      { type: 'rockHit', x: 1, y: 1 },
    ]);
    effects.clear();
    expect(effects.effects).toEqual([]);
  });
});
