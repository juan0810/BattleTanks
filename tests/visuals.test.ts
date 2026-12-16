import { describe, expect, it } from 'vitest';
import { fortifyShowsBrick, powerUpVisible, waterFrame } from '../src/render/visuals';

describe('visuals', () => {
  it('waterFrame alterna cada 32 ticks', () => {
    expect(waterFrame(0)).toBe(0);
    expect(waterFrame(31)).toBe(0);
    expect(waterFrame(32)).toBe(1);
    expect(waterFrame(63)).toBe(1);
    expect(waterFrame(64)).toBe(0);
  });

  it('powerUpVisible solo parpadea en los últimos 180 ticks', () => {
    expect(powerUpVisible(1200)).toBe(true);
    expect(powerUpVisible(181)).toBe(true);
    expect(powerUpVisible(180)).toBe(true);
    expect(powerUpVisible(176)).toBe(false);
    expect(powerUpVisible(0)).toBe(false);
    expect(powerUpVisible(-1)).toBe(false);
  });

  it('fortifyShowsBrick alterna cada 16 ticks al final', () => {
    expect(fortifyShowsBrick(181)).toBe(false);
    expect(fortifyShowsBrick(0)).toBe(false);
    expect(fortifyShowsBrick(-1)).toBe(false);
    expect(fortifyShowsBrick(180)).toBe(true);
    expect(fortifyShowsBrick(175)).toBe(false);
    expect(fortifyShowsBrick(160)).toBe(false);
    expect(fortifyShowsBrick(159)).toBe(true);
    expect(fortifyShowsBrick(16)).toBe(true);
    expect(fortifyShowsBrick(15)).toBe(false);
  });
});
