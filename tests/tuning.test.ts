import { describe, expect, it } from 'vitest';
import {
  CARRIER_NUMBERS,
  SPAWN_INTERVAL,
  SPAWN_INTERVAL_MIN,
  SPAWN_INTERVAL_STEP,
  spawnIntervalFor,
} from '../src/config/tuning';

describe('tuning', () => {
  it('spawnIntervalFor(0) devuelve SPAWN_INTERVAL', () => {
    expect(spawnIntervalFor(0)).toBe(SPAWN_INTERVAL);
    expect(spawnIntervalFor(0)).toBe(190);
  });

  it('spawnIntervalFor(10) devuelve SPAWN_INTERVAL - 10 * SPAWN_INTERVAL_STEP', () => {
    expect(spawnIntervalFor(10)).toBe(SPAWN_INTERVAL - 10 * SPAWN_INTERVAL_STEP);
    expect(spawnIntervalFor(10)).toBe(110);
  });

  it('spawnIntervalFor(100) devuelve SPAWN_INTERVAL_MIN', () => {
    expect(spawnIntervalFor(100)).toBe(SPAWN_INTERVAL_MIN);
    expect(spawnIntervalFor(100)).toBe(90);
  });

  it('CARRIER_NUMBERS conserva [4, 11, 18]', () => {
    expect(CARRIER_NUMBERS).toEqual([4, 11, 18]);
  });
});
