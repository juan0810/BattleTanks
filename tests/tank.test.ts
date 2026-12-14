import { describe, expect, it } from 'vitest';
import { levelFromCells } from '../src/levels/format';
import { ICE_SLIDE_TICKS } from '../src/sim/tank';
import { Dir, type GameState, type InputCmd } from '../src/sim/types';
import { createState, step } from '../src/sim/world';

/** Nivel vacío con las celdas indicadas sustituidas: { 'x,y': 'B' }. */
function stateWith(cells: Record<string, string> = {}): GameState {
  const rows = Array.from({ length: 13 }, (_, y) =>
    Array.from({ length: 13 }, (_, x) => cells[`${x},${y}`] ?? '.').join(''),
  );
  return createState(levelFromCells('test', rows, ['basic']), 1);
}

const press = (dir: Dir | null): InputCmd => ({ dir, fire: false });

function run(state: GameState, dir: Dir | null, ticks: number): void {
  for (let i = 0; i < ticks; i++) step(state, [press(dir)]);
}

describe('movimiento del tanque', () => {
  it('avanza en la dirección pulsada y se para al soltar', () => {
    const state = stateWith();
    const tank = state.tanks[0]!;
    expect([tank.x, tank.y]).toEqual([64, 192]);
    run(state, Dir.Up, 10);
    expect([tank.x, tank.y]).toEqual([64, 182]);
    run(state, null, 10);
    expect(tank.y).toBe(182);
  });

  it('gira y se alinea a la rejilla de 8 px al cambiar de eje', () => {
    const state = stateWith();
    const tank = state.tanks[0]!;
    run(state, Dir.Up, 10); // y = 182
    run(state, Dir.Right, 1);
    expect(tank.dir).toBe(Dir.Right);
    expect(tank.y).toBe(184);
    expect(tank.x).toBe(65);
  });

  it('se detiene contra el ladrillo', () => {
    const state = stateWith({ '4,10': 'B' });
    run(state, Dir.Up, 50);
    expect(state.tanks[0]!.y).toBe(176);
  });

  it('el agua bloquea, los arbustos no', () => {
    const water = stateWith({ '4,10': 'W' });
    run(water, Dir.Up, 50);
    expect(water.tanks[0]!.y).toBe(176);
    const bush = stateWith({ '4,10': 'G' });
    run(bush, Dir.Up, 50);
    expect(bush.tanks[0]!.y).toBe(142);
  });

  it('no sale del campo', () => {
    const state = stateWith();
    const tank = state.tanks[0]!;
    run(state, Dir.Down, 20);
    expect(tank.y).toBe(192);
    run(state, Dir.Left, 200);
    expect(tank.x).toBe(0);
  });

  it('no atraviesa el anillo de la base', () => {
    const state = stateWith();
    run(state, Dir.Right, 100);
    expect(state.tanks[0]!.x).toBe(72); // el anillo empieza en x = 88
  });

  it('no atraviesa a otro tanque', () => {
    const state = createState(levelFromCells('t', Array(13).fill('.............'), ['basic']), 1, 2);
    const [p1, p2] = state.tanks;
    p2!.x = 64;
    p2!.y = 150;
    run(state, Dir.Up, 100);
    expect(p1!.y).toBe(166);
  });

  it('resbala sobre el hielo al soltar la dirección', () => {
    const cells: Record<string, string> = {};
    for (let y = 2; y <= 11; y++) cells[`4,${y}`] = 'I';
    const state = stateWith(cells);
    const tank = state.tanks[0]!;
    run(state, Dir.Up, 30);
    const yAtRelease = tank.y;
    run(state, null, ICE_SLIDE_TICKS + 10);
    expect(tank.y).toBe(yAtRelease - ICE_SLIDE_TICKS);
  });
});
