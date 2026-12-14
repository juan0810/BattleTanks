import { describe, expect, it } from 'vitest';
import { FixedLoop } from '../src/core/loop';
import { createRng, rngInt, rngNext } from '../src/core/rng';

describe('rng', () => {
  it('produce la misma secuencia con la misma semilla', () => {
    const a = createRng(1234);
    const b = createRng(1234);
    const seqA = Array.from({ length: 20 }, () => rngNext(a));
    const seqB = Array.from({ length: 20 }, () => rngNext(b));
    expect(seqA).toEqual(seqB);
  });

  it('produce secuencias distintas con semillas distintas', () => {
    expect(rngNext(createRng(1))).not.toBe(rngNext(createRng(2)));
  });

  it('se mantiene dentro del rango', () => {
    const rng = createRng(99);
    for (let i = 0; i < 1000; i++) {
      const f = rngNext(rng);
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThan(1);
      const n = rngInt(rng, 4);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(4);
    }
  });
});

describe('FixedLoop', () => {
  it('ejecuta un paso por cada stepMs acumulado y conserva el resto', () => {
    let updates = 0;
    const loop = new FixedLoop(
      () => updates++,
      () => {},
      10,
    );
    expect(loop.advance(35)).toBe(3);
    expect(updates).toBe(3);
    expect(loop.alpha).toBeCloseTo(0.5);
    expect(loop.advance(5)).toBe(1);
  });

  it('limita los saltos de tiempo grandes', () => {
    let updates = 0;
    const loop = new FixedLoop(
      () => updates++,
      () => {},
      10,
    );
    loop.advance(10_000);
    expect(updates).toBe(25);
  });
});
