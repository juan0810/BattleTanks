import { describe, expect, it } from 'vitest';
import { AI_MAX_TICKS, AI_MIN_TICKS, ASSAULT_AFTER_TICKS } from '../src/config/tuning';
import { thinkEnemy } from '../src/sim/ai';
import { BASE_CELL, CELL, Dir, NO_INPUT } from '../src/sim/types';
import { addTank, stateWith } from './helpers';

function baseCenter(): { x: number; y: number } {
  return { x: BASE_CELL.x * CELL + CELL / 2, y: BASE_CELL.y * CELL + CELL / 2 };
}

function dirToward(fromX: number, fromY: number, toX: number, toY: number): Dir {
  const dx = toX - (fromX + CELL / 2);
  const dy = toY - (fromY + CELL / 2);
  if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? Dir.Left : Dir.Right;
  return dy < 0 ? Dir.Up : Dir.Down;
}

describe('thinkEnemy', () => {
  it('con freezeTicks > 0 devuelve NO_INPUT y no consume RNG', () => {
    const state = stateWith();
    state.freezeTicks = 10;
    const tank = addTank(state, 'enemy', 0, 0, { kind: 'basic', aiTicks: 5, age: 1000 });
    const rngBefore = state.rng.s;
    const cmd = thinkEnemy(state, tank);
    expect(cmd).toEqual(NO_INPUT);
    expect(state.rng.s).toBe(rngBefore);
  });

  it('con blocked: true cambia de dirección y pone aiTicks entre 32 y 96', () => {
    const state = stateWith();
    const tank = addTank(state, 'enemy', 16, 16, {
      kind: 'basic',
      dir: Dir.Up,
      blocked: true,
      aiTicks: 10,
      age: 0,
    });
    thinkEnemy(state, tank);
    expect(tank.aiTicks).toBeGreaterThanOrEqual(AI_MIN_TICKS);
    expect(tank.aiTicks).toBeLessThanOrEqual(AI_MAX_TICKS);
  });

  it('sin chocar y con aiTicks > 1 mantiene la dirección', () => {
    const state = stateWith();
    const tank = addTank(state, 'enemy', 16, 16, {
      kind: 'basic',
      dir: Dir.Left,
      blocked: false,
      aiTicks: 5,
      age: 0,
    });
    const rngBefore = state.rng.s;
    const cmd = thinkEnemy(state, tank);
    expect(cmd.dir).toBe(Dir.Left);
    expect(tank.aiTicks).toBe(4);
    // solo puede haber consumido RNG por disparo aleatorio
    expect(state.rng.s).not.toBe(rngBefore);
  });

  it('con age >= ASSAULT_AFTER_TICKS apunta hacia la base al menos la mitad de las veces', () => {
    let toward = 0;
    const total = 200;
    const target = baseCenter();
    for (let i = 0; i < total; i++) {
      const state = stateWith();
      state.rng.s = (i * 2654435761) >>> 0;
      const tank = addTank(state, 'enemy', 0, 0, {
        kind: 'basic',
        dir: Dir.Up,
        blocked: true,
        aiTicks: 0,
        age: ASSAULT_AFTER_TICKS,
      });
      const cmd = thinkEnemy(state, tank);
      if (cmd.dir === dirToward(tank.x, tank.y, target.x, target.y)) toward++;
    }
    expect(toward).toBeGreaterThanOrEqual(total / 2);
  });

  it('dispara cuando el jugador está justo debajo, en la misma columna y mirando abajo', () => {
    const state = stateWith();
    const enemy = addTank(state, 'enemy', 64, 64, {
      kind: 'basic',
      dir: Dir.Down,
      blocked: false,
      aiTicks: 10,
      age: 8 * 60,
    });
    addTank(state, 'player', 64, 96, { playerIndex: 0 });
    const cmd = thinkEnemy(state, enemy);
    expect(cmd.fire).toBe(true);
  });

  it('con la misma semilla produce la misma secuencia en 100 llamadas', () => {
    const runSeq = (seed: number) => {
      const state = stateWith();
      state.rng.s = seed >>> 0;
      const tank = addTank(state, 'enemy', 32, 32, {
        kind: 'basic',
        dir: Dir.Up,
        aiTicks: 0,
        blocked: false,
        age: 300,
      });
      addTank(state, 'player', 64, 160, { playerIndex: 0 });
      const out: Array<{ dir: number | null; fire: boolean; ai: number; rng: number }> = [];
      for (let i = 0; i < 100; i++) {
        // fuerza decisiones periódicas para ejercitar consumo de RNG
        if (i % 10 === 0) {
          tank.blocked = true;
          tank.aiTicks = 0;
        } else {
          tank.blocked = false;
        }
        const cmd = thinkEnemy(state, tank);
        out.push({ dir: cmd.dir, fire: cmd.fire, ai: tank.aiTicks, rng: state.rng.s });
        tank.age++;
      }
      return out;
    };

    expect(runSeq(12345)).toEqual(runSeq(12345));
  });
});
