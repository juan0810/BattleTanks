import { describe, expect, it } from 'vitest';
import { updateSpawner } from '../src/sim/spawner';
import { CARRIER_NUMBERS, MAX_ENEMIES_ON_FIELD, SPAWN_ANIM_TICKS, SPAWN_INTERVAL } from '../src/config/tuning';
import { ENEMY_SPAWN_CELLS, type EnemyKind } from '../src/sim/types';
import { addTank, stateWith } from './helpers';

function withQueue(queue: EnemyKind[]) {
  const state = stateWith();
  state.spawnQueue = queue.slice();
  state.spawnTicks = 0;
  state.spawnPoint = 0;
  state.enemiesSpawned = 0;
  state.spawns = [];
  return state;
}

const CENTER = { x: ENEMY_SPAWN_CELLS[1]!.x * 16, y: ENEMY_SPAWN_CELLS[1]!.y * 16 };
const RIGHT = { x: ENEMY_SPAWN_CELLS[2]!.x * 16, y: ENEMY_SPAWN_CELLS[2]!.y * 16 };
const LEFT = { x: ENEMY_SPAWN_CELLS[0]!.x * 16, y: ENEMY_SPAWN_CELLS[0]!.y * 16 };

describe('spawner', () => {
  it('tras el tick 1 crea una aparición en el centro y fija el intervalo', () => {
    const state = withQueue(['basic']);
    updateSpawner(state, []);

    expect(state.spawns).toHaveLength(1);
    expect(state.spawns[0]).toMatchObject({ x: CENTER.x, y: CENTER.y, kind: 'basic' });
    expect(state.spawnTicks).toBe(SPAWN_INTERVAL);
  });

  it('la aparición dura SPAWN_ANIM_TICKS: nace justo al acabar y no antes', () => {
    const state = withQueue(['basic']);
    updateSpawner(state, []); // crea aparición (ticks=60)

    for (let i = 0; i < SPAWN_ANIM_TICKS - 1; i++) updateSpawner(state, []);
    expect(state.tanks.filter((t) => t.side === 'enemy')).toHaveLength(0);
    expect(state.spawns).toHaveLength(1);

    updateSpawner(state, []); // último tick: nace
    const enemies = state.tanks.filter((t) => t.side === 'enemy');
    expect(enemies).toHaveLength(1);
    expect(enemies[0]).toMatchObject({ x: CENTER.x, y: CENTER.y, kind: 'basic' });
    expect(state.spawns).toHaveLength(0);
  });

  it('rota puntos centro → derecha → izquierda → centro', () => {
    const state = withQueue(['basic', 'fast', 'rapid', 'armored']);
    // 1: centro
    updateSpawner(state, []);
    expect(state.spawns[0]).toMatchObject({ x: CENTER.x, y: CENTER.y });
    // completar aparición 1
    for (let i = 0; i < SPAWN_ANIM_TICKS; i++) updateSpawner(state, []);
    expect(state.tanks.filter((t) => t.side === 'enemy')).toHaveLength(1);
    // avanzar hasta que se cree la siguiente (el decremento a 0 la crea)
    while (state.spawns.length === 0) updateSpawner(state, []);
    expect(state.spawns.some((s) => s.x === RIGHT.x && s.y === RIGHT.y)).toBe(true);
    // completar aparición 2 (limpiar enemigos para no bloquear límite)
    for (let i = 0; i < SPAWN_ANIM_TICKS; i++) updateSpawner(state, []);
    state.tanks = state.tanks.filter((t) => t.side === 'player');
    while (state.spawns.length === 0) updateSpawner(state, []);
    expect(state.spawns.some((s) => s.x === LEFT.x && s.y === LEFT.y)).toBe(true);
    // completar aparición 3
    for (let i = 0; i < SPAWN_ANIM_TICKS; i++) updateSpawner(state, []);
    state.tanks = state.tanks.filter((t) => t.side === 'player');
    while (state.spawns.length === 0) updateSpawner(state, []);
    // vuelta al centro
    expect(state.spawns.some((s) => s.x === CENTER.x && s.y === CENTER.y)).toBe(true);
  });

  it('si el centro está ocupado, usa la derecha', () => {
    const state = withQueue(['basic']);
    addTank(state, 'enemy', CENTER.x, CENTER.y);
    // hay 1 enemigo vivo, límite permite 3 más pero punto centro ocupado
    updateSpawner(state, []);
    expect(state.spawns).toHaveLength(1);
    expect(state.spawns[0]).toMatchObject({ x: RIGHT.x, y: RIGHT.y });
  });

  it('con 4 enemigos vivos no crea aparición aunque spawnTicks sea 0', () => {
    const state = withQueue(['basic']);
    addTank(state, 'enemy', 0, 32);
    addTank(state, 'enemy', 32, 32);
    addTank(state, 'enemy', 64, 32);
    addTank(state, 'enemy', 96, 32);
    state.spawnTicks = 0;
    updateSpawner(state, []);
    expect(state.spawns).toHaveLength(0);
    expect(state.spawnQueue).toHaveLength(1);
  });

  it('si el punto se ocupa al acabar la estrella, espera y nace al liberarse', () => {
    const state = withQueue(['basic']);
    updateSpawner(state, []); // crea aparición en centro
    // poner un tanque encima antes de que termine
    const blocker = addTank(state, 'player', CENTER.x, CENTER.y);
    // avanzar hasta que la estrella termine
    for (let i = 0; i < SPAWN_ANIM_TICKS + 5; i++) updateSpawner(state, []);
    expect(state.tanks.filter((t) => t.side === 'enemy')).toHaveLength(0);
    expect(state.spawns).toHaveLength(1); // sigue esperando

    // liberar el punto
    state.tanks = state.tanks.filter((t) => t !== blocker);
    updateSpawner(state, []);
    expect(state.tanks.filter((t) => t.side === 'enemy')).toHaveLength(1);
    expect(state.spawns).toHaveLength(0);
  });

  it('en una oleada de 20, solo 4, 11 y 18 son portadores', () => {
    const wave: EnemyKind[] = Array.from({ length: 20 }, () => 'basic');
    const state = withQueue(wave);
    const born: { n: number; carries: boolean }[] = [];

    // simular hasta que salgan todos, recogiendo cada enemigo al nacer
    for (let i = 0; i < 20000; i++) {
      state.tanks = state.tanks.filter((t) => t.side === 'player');
      updateSpawner(state, []);
      for (const s of state.spawns) s.ticks = 0;
      updateSpawner(state, []);
      for (const e of state.tanks.filter((t) => t.side === 'enemy')) {
        born.push({ n: born.length + 1, carries: e.carriesPowerUp });
      }
      state.tanks = state.tanks.filter((t) => t.side === 'player');
      if (state.enemiesSpawned >= 20 && state.spawns.length === 0) break;
    }

    expect(born).toHaveLength(20);
    const carriers = born.filter((b) => b.carries).map((b) => b.n);
    expect(carriers).toEqual([...CARRIER_NUMBERS]);
    born.forEach((b) => {
      expect(b.carries).toBe((CARRIER_NUMBERS as readonly number[]).includes(b.n));
    });
  });

  it('nunca supera 4 enemigos contando apariciones', () => {
    const state = withQueue(['basic', 'basic', 'basic', 'basic', 'basic', 'basic']);
    for (let i = 0; i < 500; i++) {
      updateSpawner(state, []);
      const alive = state.tanks.filter((t) => t.side === 'enemy').length;
      expect(alive + state.spawns.length).toBeLessThanOrEqual(MAX_ENEMIES_ON_FIELD);
    }
  });

  it('no usa state.rng', () => {
    const state = withQueue(['basic', 'fast', 'rapid']);
    const rngBefore = JSON.stringify(state.rng);
    for (let i = 0; i < 500; i++) updateSpawner(state, []);
    expect(JSON.stringify(state.rng)).toBe(rngBefore);
  });

  it('saca toda la oleada en orden', () => {
    const wave: EnemyKind[] = ['basic', 'fast', 'rapid', 'armored', 'basic'];
    const state = withQueue(wave);
    const born: EnemyKind[] = [];
    for (let i = 0; i < 10000; i++) {
      updateSpawner(state, []);
      for (const e of state.tanks.filter((t) => t.side === 'enemy')) born.push(e.kind!);
      state.tanks = state.tanks.filter((t) => t.side === 'player');
      if (state.spawnQueue.length === 0 && state.spawns.length === 0) break;
    }
    expect(born).toEqual(wave);
  });
});
