import { describe, expect, it } from 'vitest';
import { BUILTIN_LEVELS } from '../src/levels/builtin';
import { levelFromCells, levelToTiles, tilesToRows, validateLevel } from '../src/levels/format';
import { createMap, damageTile, fortifyBase, getTile, rectBlockedForTank } from '../src/sim/map';
import {
  BASE_CELL,
  Dir,
  ENEMIES_PER_LEVEL,
  ENEMY_SPAWN_CELLS,
  GRID_SUBS,
  PLAYER_SPAWN_CELLS,
  START_LIVES,
  Terrain,
  type InputCmd,
} from '../src/sim/types';
import { createState, hashState, step } from '../src/sim/world';

const emptyTiles = (): number[] => new Array<number>(GRID_SUBS * GRID_SUBS).fill(Terrain.Empty);

describe('formato de nivel', () => {
  it('expande cada celda a 2×2 sub-bloques', () => {
    const rows = Array.from({ length: 13 }, () => '.............');
    rows[0] = 'B............';
    const level = levelFromCells('t', rows, ['basic']);
    expect(level.rows).toHaveLength(GRID_SUBS);
    expect(level.rows[0]?.startsWith('BB.')).toBe(true);
    expect(level.rows[1]?.startsWith('BB.')).toBe(true);
    expect(level.rows[2]?.startsWith('..')).toBe(true);
  });

  it('ida y vuelta filas ↔ tiles', () => {
    const level = BUILTIN_LEVELS[0]!;
    expect(tilesToRows(levelToTiles(level))).toEqual(level.rows);
  });

  it('rechaza niveles mal formados', () => {
    expect(() => validateLevel(null)).toThrow();
    expect(() => validateLevel({ name: 'x', rows: ['..'], wave: ['basic'] })).toThrow();
    const rows = Array.from({ length: GRID_SUBS }, () => '.'.repeat(GRID_SUBS));
    expect(() => validateLevel({ name: 'x', rows, wave: [] })).toThrow();
    expect(() => validateLevel({ name: 'x', rows, wave: ['dragon'] })).toThrow();
    expect(() =>
      validateLevel({ name: 'x', rows: [...rows.slice(1), 'X'.repeat(GRID_SUBS)], wave: ['basic'] }),
    ).toThrow();
  });
});

describe('niveles incluidos', () => {
  it.each(BUILTIN_LEVELS.map((l) => [l.name, l] as const))('%s es jugable', (_name, level) => {
    expect(level.wave).toHaveLength(ENEMIES_PER_LEVEL);
    const map = createMap(levelToTiles(level));
    const mustBeFree = [...ENEMY_SPAWN_CELLS, ...PLAYER_SPAWN_CELLS, BASE_CELL];
    for (const cell of mustBeFree) {
      expect(rectBlockedForTank(map, cell.x * 16, cell.y * 16, 16, 16)).toBe(false);
    }
  });
});

describe('mapa', () => {
  it('el ladrillo se destruye por sub-bloques', () => {
    const map = createMap(emptyTiles());
    map.tiles[0] = Terrain.Brick;
    map.tiles[1] = Terrain.Brick;
    expect(damageTile(map, 0, 0, false)).toBe('brick');
    expect(getTile(map, 0, 0)).toBe(Terrain.Empty);
    expect(getTile(map, 1, 0)).toBe(Terrain.Brick);
  });

  it('la roca solo se rompe con el arma al máximo', () => {
    const map = createMap(emptyTiles());
    map.tiles[0] = Terrain.Rock;
    expect(damageTile(map, 0, 0, false)).toBe('rock');
    expect(getTile(map, 0, 0)).toBe(Terrain.Rock);
    expect(damageTile(map, 0, 0, true)).toBe('rock');
    expect(getTile(map, 0, 0)).toBe(Terrain.Empty);
  });

  it('agua y arbustos no detienen las balas; fuera del campo es roca', () => {
    const map = createMap(emptyTiles());
    map.tiles[0] = Terrain.Water;
    map.tiles[1] = Terrain.Bush;
    expect(damageTile(map, 0, 0, true)).toBe('none');
    expect(damageTile(map, 1, 0, true)).toBe('none');
    expect(getTile(map, -1, 0)).toBe(Terrain.Rock);
  });

  it('el agua bloquea a los tanques; arbustos y hielo no', () => {
    const map = createMap(emptyTiles());
    map.tiles[0] = Terrain.Bush;
    map.tiles[1] = Terrain.Ice;
    expect(rectBlockedForTank(map, 0, 0, 16, 16)).toBe(false);
    map.tiles[GRID_SUBS] = Terrain.Water;
    expect(rectBlockedForTank(map, 0, 0, 16, 16)).toBe(true);
  });

  it('fortifica la base con un anillo sin tapar la base', () => {
    const map = createMap(emptyTiles());
    fortifyBase(map, Terrain.Rock);
    const bx = BASE_CELL.x * 2;
    const by = BASE_CELL.y * 2;
    expect(getTile(map, bx, by)).toBe(Terrain.Empty);
    expect(getTile(map, bx + 1, by + 1)).toBe(Terrain.Empty);
    expect(getTile(map, bx - 1, by)).toBe(Terrain.Rock);
    expect(getTile(map, bx + 2, by + 1)).toBe(Terrain.Rock);
    expect(getTile(map, bx, by - 1)).toBe(Terrain.Rock);
    expect(map.tiles.filter((t) => t === Terrain.Rock)).toHaveLength(8);
  });
});

describe('simulación', () => {
  const level = BUILTIN_LEVELS[0]!;

  it('crea el estado inicial con el jugador en su punto de aparición', () => {
    const state = createState(level, 1, [{ lives: START_LIVES, score: 0, weaponLevel: 0 }]);
    expect(state.players).toHaveLength(1);
    expect(state.tanks).toHaveLength(1);
    expect(state.tanks[0]).toMatchObject({ side: 'player', x: 4 * 16, y: 12 * 16 });
    expect(state.spawnQueue).toHaveLength(ENEMIES_PER_LEVEL);
    expect(state.status).toBe('playing');
  });

  it('admite dos jugadores (preparado para el modo online)', () => {
    const state = createState(level, 1, [
      { lives: START_LIVES, score: 0, weaponLevel: 0 },
      { lives: START_LIVES, score: 0, weaponLevel: 0 },
    ]);
    expect(state.tanks.map((t) => t.playerIndex)).toEqual([0, 1]);
  });

  it('createState conserva la semilla de jugador y los campos de campaña', () => {
    const state = createState(level, 1, [{ lives: 3, score: 100, weaponLevel: 2 }], 4);
    expect(state.levelIndex).toBe(4);
    expect(state.players[0]).toMatchObject({
      lives: 3,
      score: 100,
      weaponLevel: 2,
      tankId: 1,
      respawnTicks: 0,
      kills: { basic: 0, fast: 0, rapid: 0, armored: 0 },
    });
    expect(state.endTicks).toBe(-1);
    expect(state.gameOverTicks).toBe(-1);
    expect(state.baseBrickDamaged).toBe(false);
  });

  it('el intervalo de aparición usa levelIndex', () => {
    const slow = createState(level, 1, [{ lives: START_LIVES, score: 0, weaponLevel: 0 }], 0);
    const fast = createState(level, 1, [{ lives: START_LIVES, score: 0, weaponLevel: 0 }], 10);
    step(slow, [{ dir: null, fire: false }]);
    step(fast, [{ dir: null, fire: false }]);
    expect(slow.spawnTicks).toBe(190);
    expect(fast.spawnTicks).toBe(110);
  });

  it('es determinista: misma semilla y mismas entradas ⇒ mismo hash', () => {
    const inputs: InputCmd[] = Array.from({ length: 600 }, (_, i) => ({
      dir: ((i >> 4) % 4) as Dir,
      fire: i % 7 === 0,
    }));
    const run = (): number => {
      const state = createState(level, 42, [{ lives: START_LIVES, score: 0, weaponLevel: 0 }]);
      for (const cmd of inputs) step(state, [cmd]);
      return hashState(state);
    };
    expect(run()).toBe(run());
  });

  it('el estado sobrevive a una ida y vuelta por JSON', () => {
    const state = createState(level, 7, [{ lives: START_LIVES, score: 0, weaponLevel: 0 }]);
    step(state, [{ dir: Dir.Up, fire: true }]);
    const copy = JSON.parse(JSON.stringify(state));
    expect(hashState(copy)).toBe(hashState(state));
  });
});
