import { describe, expect, it } from 'vitest';
import { ENEMY_STATS, spawnEnemy } from '../src/sim/enemies';
import { isAreaFree, tryFire, turnTank, updateTank } from '../src/sim/tank';
import { Dir } from '../src/sim/types';
import { addTank, cmd, stateWith } from './helpers';

describe('enemigos', () => {
  it('spawnEnemy crea el tanque con las estadísticas del tipo', () => {
    const state = stateWith();
    const nextId = state.nextId;
    const tank = spawnEnemy(state, 'armored', 32, 16, true);

    expect(tank.id).toBe(nextId);
    expect(state.nextId).toBe(nextId + 1);
    expect(tank).toMatchObject({
      side: 'enemy',
      kind: 'armored',
      playerIndex: -1,
      x: 32,
      y: 16,
      dir: Dir.Down,
      hp: 4,
      carriesPowerUp: true,
      blocked: false,
      moveAcc: 0,
      aiTicks: 0,
      age: 0,
    });
    expect(state.tanks).toContain(tank);
  });

  it('avanza a la velocidad de su tipo en campo abierto', () => {
    const state = stateWith();
    state.tanks = []; // solo controlamos el tanque de prueba
    const basic = spawnEnemy(state, 'basic', 0, 0, false);
    const fast = spawnEnemy(state, 'fast', 32, 0, false);
    const armored = spawnEnemy(state, 'armored', 64, 0, false);
    const input = cmd(Dir.Down);

    for (let i = 0; i < 160; i++) {
      updateTank(state, basic, input, []);
      updateTank(state, fast, input, []);
      updateTank(state, armored, input, []);
    }
    expect(basic.y).toBe(80);
    expect(armored.y).toBe(100);

    const fastState = stateWith();
    fastState.tanks = [];
    const fastOnly = spawnEnemy(fastState, 'fast', 32, 0, false);
    for (let i = 0; i < 16; i++) updateTank(fastState, fastOnly, input, []);
    expect(fastOnly.y).toBe(24);
  });

  it('girar pone moveAcc a 0', () => {
    const state = stateWith();
    state.tanks = [];
    const tank = spawnEnemy(state, 'basic', 0, 0, false);
    const down = cmd(Dir.Down);
    updateTank(state, tank, down, []); // acumula 8
    expect(tank.moveAcc).toBe(8);
    turnTank(tank, Dir.Right);
    expect(tank.moveAcc).toBe(0);
  });

  it('chocar marca blocked y avanzar libre lo limpia', () => {
    const state = stateWith({ '0,1': 'B' });
    state.tanks = [];
    const tank = spawnEnemy(state, 'basic', 0, 0, false);
    const down = cmd(Dir.Down);
    for (let i = 0; i < 20; i++) updateTank(state, tank, down, []);
    expect(tank.blocked).toBe(true);

    const free = stateWith();
    free.tanks = [];
    const t2 = spawnEnemy(free, 'basic', 0, 0, false);
    for (let i = 0; i < 2; i++) updateTank(free, t2, down, []);
    expect(t2.blocked).toBe(false);
  });

  it('un rapid dispara balas de velocidad 4 y respeta el máximo de 1', () => {
    const state = stateWith();
    state.tanks = [];
    const tank = spawnEnemy(state, 'rapid', 0, 0, false);
    tank.dir = Dir.Right;

    const fired = tryFire(state, tank, []);
    expect(fired).toBe(true);
    expect(state.bullets).toHaveLength(1);
    expect(state.bullets[0]).toMatchObject({
      ownerId: tank.id,
      side: 'enemy',
      speed: ENEMY_STATS.rapid.bulletSpeed,
      breaksRock: false,
    });
    expect(state.bullets[0]!.speed).toBe(4);

    tank.cooldown = 0;
    const firedAgain = tryFire(state, tank, []);
    expect(firedAgain).toBe(false);
    expect(state.bullets).toHaveLength(1);
  });

  it('isAreaFree detecta solapes de 1 px y huecos libres', () => {
    const state = stateWith();
    state.tanks = [];
    addTank(state, 'enemy', 16, 16);

    expect(isAreaFree(state, 0, 0)).toBe(true);
    expect(isAreaFree(state, 16, 16)).toBe(false);
    expect(isAreaFree(state, 31, 16)).toBe(false); // solapa 1 px
    expect(isAreaFree(state, 32, 16)).toBe(true);
  });
});
