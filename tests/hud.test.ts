import { describe, expect, it } from 'vitest';
import { pendingEnemyIcons, reserveLives, starFrame } from '../src/render/hud';
import { updateSpawner } from '../src/sim/spawner';
import { stateWith } from './helpers';

describe('starFrame', () => {
  it('sigue la secuencia 0,1,2,3,2,1 cada 4 ticks', () => {
    expect([0, 4, 8, 12, 16, 20, 24].map((ticks) => starFrame(ticks))).toEqual([0, 1, 2, 3, 2, 1, 0]);
  });
});

describe('pendingEnemyIcons', () => {
  it('vale 20 con una oleada de 20 y baja en 1 cuando el spawner saca un enemigo', () => {
    const state = stateWith();
    state.spawnQueue = Array.from({ length: 20 }, () => 'basic');
    expect(pendingEnemyIcons(state)).toBe(20);
    updateSpawner(state, []);
    expect(pendingEnemyIcons(state)).toBe(19);
  });
});

describe('reserveLives', () => {
  it('calcula las vidas de reserva', () => {
    const state = stateWith();
    state.players[0]!.lives = 3;
    expect(reserveLives(state, 0)).toBe(2);
    state.players[0]!.lives = 1;
    expect(reserveLives(state, 0)).toBe(0);
    state.players[0]!.lives = 0;
    expect(reserveLives(state, 0)).toBe(0);
    expect(reserveLives(state, 9)).toBe(0);
  });
});
