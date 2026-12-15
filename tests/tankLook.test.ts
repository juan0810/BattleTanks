import { describe, expect, it } from 'vitest';
import { enemyPaletteKey } from '../src/render/tankLook';
import { addTank, stateWith } from './helpers';

describe('paleta de enemigos', () => {
  it('un basic normal es silver en cualquier tick', () => {
    const state = stateWith();
    const tank = addTank(state, 'enemy', 0, 0, { kind: 'basic' });
    expect(enemyPaletteKey(tank, 0)).toBe('silver');
    expect(enemyPaletteKey(tank, 7)).toBe('silver');
    expect(enemyPaletteKey(tank, 16)).toBe('silver');
  });

  it('un armored cambia por hp', () => {
    const state = stateWith();
    expect(enemyPaletteKey(addTank(state, 'enemy', 0, 0, { kind: 'armored', hp: 4 }), 1)).toBe('armor4');
    expect(enemyPaletteKey(addTank(state, 'enemy', 16, 0, { kind: 'armored', hp: 3 }), 1)).toBe('armor3');
    expect(enemyPaletteKey(addTank(state, 'enemy', 32, 0, { kind: 'armored', hp: 2 }), 1)).toBe('armor2');
    expect(enemyPaletteKey(addTank(state, 'enemy', 48, 0, { kind: 'armored', hp: 1 }), 1)).toBe('silver');
  });

  it('un portador alterna rojo y su paleta normal cada 8 ticks', () => {
    const state = stateWith();
    const tank = addTank(state, 'enemy', 0, 0, { kind: 'basic', carriesPowerUp: true });
    expect(enemyPaletteKey(tank, 0)).toBe('red');
    expect(enemyPaletteKey(tank, 7)).toBe('red');
    expect(enemyPaletteKey(tank, 8)).toBe('silver');
    expect(enemyPaletteKey(tank, 15)).toBe('silver');
    expect(enemyPaletteKey(tank, 16)).toBe('red');
  });

  it('un armored portador alterna entre rojo y su paleta por hp', () => {
    const state = stateWith();
    const tank = addTank(state, 'enemy', 0, 0, { kind: 'armored', hp: 3, carriesPowerUp: true });
    expect(enemyPaletteKey(tank, 0)).toBe('red');
    expect(enemyPaletteKey(tank, 8)).toBe('armor3');
    expect(enemyPaletteKey(tank, 16)).toBe('red');
  });
});
