import { describe, expect, it } from 'vitest';
import { getTile } from '../src/sim/map';
import { Dir, Terrain } from '../src/sim/types';
import { addTank, cmd, run, stateWith } from './helpers';

describe('helpers de test', () => {
  it("stateWith({ '0,0': 'B' }) pone ladrillo en los 4 sub-bloques de la celda (0,0) y deja vacía la celda (1,0)", () => {
    const state = stateWith({ '0,0': 'B' });
    expect(getTile(state.map, 0, 0)).toBe(Terrain.Brick);
    expect(getTile(state.map, 1, 0)).toBe(Terrain.Brick);
    expect(getTile(state.map, 0, 1)).toBe(Terrain.Brick);
    expect(getTile(state.map, 1, 1)).toBe(Terrain.Brick);
    expect(getTile(state.map, 2, 0)).toBe(Terrain.Empty);
    expect(getTile(state.map, 2, 1)).toBe(Terrain.Empty);
    expect(getTile(state.map, 3, 0)).toBe(Terrain.Empty);
    expect(getTile(state.map, 3, 1)).toBe(Terrain.Empty);
  });

  it('addTank asigna ids distintos y consecutivos, y aplica overrides', () => {
    const state = stateWith();
    const next = state.nextId;
    const a = addTank(state, 'enemy', 32, 48, { dir: Dir.Left, hp: 2, kind: 'fast' });
    const b = addTank(state, 'player', 64, 64, { playerIndex: 0, weaponLevel: 2 });

    expect(a.id).toBe(next);
    expect(b.id).toBe(next + 1);
    expect(state.tanks.at(-2)).toBe(a);
    expect(state.tanks.at(-1)).toBe(b);
    expect(a).toMatchObject({
      side: 'enemy',
      x: 32,
      y: 48,
      dir: Dir.Left,
      hp: 2,
      kind: 'fast',
      playerIndex: -1,
    });
    expect(b).toMatchObject({
      side: 'player',
      x: 64,
      y: 64,
      playerIndex: 0,
      weaponLevel: 2,
      kind: null,
    });
  });

  it('run devuelve los eventos de todos los ticks y avanza state.tick en ticks', () => {
    const state = stateWith();
    const startTick = state.tick;
    const events = run(state, cmd(null), 5);

    expect(state.tick).toBe(startTick + 5);
    expect(Array.isArray(events)).toBe(true);
    // No disparo ni movimiento: no deberían emitirse eventos, pero la forma es un array plano.
    expect(events).toEqual([]);
  });
});
