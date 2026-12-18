import { describe, expect, it } from 'vitest';
import { BUILTIN_LEVELS } from '../src/levels/builtin';
import { levelFromCells, levelToTiles, tilesToRows, validateLevel } from '../src/levels/format';
import {
  BASE_APPROACH_CELLS,
  createMap,
  damageTile,
  fortifyBase,
  getTile,
  hasOpenPath,
  isOpenCell,
  rectBlockedForTank,
  setTile,
} from '../src/sim/map';
import { ENEMIES_PER_LEVEL, START_LIVES } from '../src/config/tuning';
import {
  BASE_CELL,
  Dir,
  ENEMY_SPAWN_CELLS,
  GRID_CELLS,
  GRID_SUBS,
  PLAYER_SPAWN_CELLS,
  Terrain,
  type InputCmd,
  type TileMap,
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
    fortifyBase(map, Terrain.Brick);
    for (const cell of ENEMY_SPAWN_CELLS) {
      expect(hasOpenPath(map, cell, BASE_APPROACH_CELLS)).toBe(true);
    }
  });

  it('la campaña incluye los 10 niveles en orden', () => {
    expect(BUILTIN_LEVELS.map((level) => level.name)).toEqual([
      'Primer contacto',
      'Muralla',
      'Islas',
      'Bosque',
      'Fortaleza',
      'Lago helado',
      'Laberinto',
      'Puentes',
      'Acero',
      'Asedio final',
    ]);
  });

  it('la composición de oleada de cada nivel queda fijada', () => {
    const expected = [
      { basic: 14, fast: 3, rapid: 2, armored: 1 },
      { basic: 12, fast: 4, rapid: 2, armored: 2 },
      { basic: 10, fast: 5, rapid: 3, armored: 2 },
      { basic: 8, fast: 6, rapid: 3, armored: 3 },
      { basic: 8, fast: 4, rapid: 5, armored: 3 },
      { basic: 6, fast: 6, rapid: 4, armored: 4 },
      { basic: 6, fast: 5, rapid: 5, armored: 4 },
      { basic: 4, fast: 6, rapid: 5, armored: 5 },
      { basic: 4, fast: 4, rapid: 6, armored: 6 },
      { basic: 2, fast: 5, rapid: 5, armored: 8 },
    ];
    expect(BUILTIN_LEVELS).toHaveLength(expected.length);
    BUILTIN_LEVELS.forEach((level, index) => {
      const counts = { basic: 0, fast: 0, rapid: 0, armored: 0 };
      for (const kind of level.wave) counts[kind] += 1;
      expect(counts).toEqual(expected[index]);
    });
  });
});

describe('camino jugable (BFS)', () => {
  const fillCell = (map: TileMap, cx: number, cy: number, terrain: Terrain): void => {
    for (let sy = cy * 2; sy < cy * 2 + 2; sy++) {
      for (let sx = cx * 2; sx < cx * 2 + 2; sx++) setTile(map, sx, sy, terrain);
    }
  };

  it('BASE_APPROACH_CELLS tiene exactamente las 7 celdas del contrato', () => {
    expect(BASE_APPROACH_CELLS).toEqual([
      { x: 5, y: 10 },
      { x: 6, y: 10 },
      { x: 7, y: 10 },
      { x: 4, y: 11 },
      { x: 8, y: 11 },
      { x: 4, y: 12 },
      { x: 8, y: 12 },
    ]);
  });

  it('isOpenCell respeta los bordes del tablero', () => {
    const map = createMap(emptyTiles());
    expect(isOpenCell(map, 0, 0)).toBe(true);
    expect(isOpenCell(map, 12, 12)).toBe(true);
    expect(isOpenCell(map, -1, 0)).toBe(false);
    expect(isOpenCell(map, 13, 0)).toBe(false);
    expect(isOpenCell(map, 0, -1)).toBe(false);
    expect(isOpenCell(map, 0, 13)).toBe(false);
  });

  it('arbustos e hielo pasan; ladrillo, roca y agua bloquean', () => {
    const map = createMap(emptyTiles());
    fillCell(map, 2, 2, Terrain.Bush);
    expect(isOpenCell(map, 2, 2)).toBe(true);
    fillCell(map, 3, 2, Terrain.Ice);
    expect(isOpenCell(map, 3, 2)).toBe(true);
    for (const terrain of [Terrain.Brick, Terrain.Rock, Terrain.Water]) {
      fillCell(map, 4, 2, terrain);
      expect(isOpenCell(map, 4, 2)).toBe(false);
    }
  });

  it('un solo sub-bloque bloqueado invalida la celda', () => {
    const map = createMap(emptyTiles());
    setTile(map, 9, 5, Terrain.Brick);
    expect(isOpenCell(map, 4, 2)).toBe(false);
    setTile(map, 9, 5, Terrain.Empty);
    expect(isOpenCell(map, 4, 2)).toBe(true);
  });

  it('hasOpenPath alcanza el objetivo en un mapa vacío', () => {
    const map = createMap(emptyTiles());
    expect(hasOpenPath(map, { x: 0, y: 0 }, [{ x: 6, y: 10 }])).toBe(true);
    expect(hasOpenPath(map, { x: 6, y: 10 }, [{ x: 6, y: 10 }])).toBe(true);
  });

  it('sin objetivos o desde una celda bloqueada no hay camino', () => {
    const map = createMap(emptyTiles());
    expect(hasOpenPath(map, { x: 0, y: 0 }, [])).toBe(false);
    fillCell(map, 0, 0, Terrain.Rock);
    expect(hasOpenPath(map, { x: 0, y: 0 }, [{ x: 6, y: 10 }])).toBe(false);
  });

  it('un muro de ladrillo bloquea y un hueco de una celda deja pasar', () => {
    const map = createMap(emptyTiles());
    for (let cx = 0; cx < GRID_CELLS; cx++) fillCell(map, cx, 5, Terrain.Brick);
    expect(hasOpenPath(map, { x: 0, y: 0 }, [{ x: 6, y: 10 }])).toBe(false);
    fillCell(map, 3, 5, Terrain.Empty);
    expect(hasOpenPath(map, { x: 0, y: 0 }, [{ x: 6, y: 10 }])).toBe(true);
  });

  it('una diagonal entre dos celdas abiertas sin paso ortogonal no comunica', () => {
    const map = createMap(emptyTiles());
    for (let cx = 0; cx < GRID_CELLS; cx++) fillCell(map, cx, 5, Terrain.Brick);
    for (let cy = 0; cy < GRID_CELLS; cy++) fillCell(map, 3, cy, Terrain.Brick);
    fillCell(map, 3, 5, Terrain.Empty);
    expect(hasOpenPath(map, { x: 3, y: 5 }, [{ x: 4, y: 4 }])).toBe(false);
    fillCell(map, 3, 4, Terrain.Empty);
    expect(hasOpenPath(map, { x: 3, y: 5 }, [{ x: 4, y: 4 }])).toBe(true);
  });

  it('hasOpenPath no muta el mapa', () => {
    const map = createMap(emptyTiles());
    fillCell(map, 6, 5, Terrain.Water);
    const before = map.tiles.slice();
    hasOpenPath(map, { x: 0, y: 0 }, BASE_APPROACH_CELLS);
    expect(map.tiles).toEqual(before);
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

  it('es determinista con el nivel 10', () => {
    const level10 = BUILTIN_LEVELS[9]!;
    const inputs: InputCmd[] = Array.from({ length: 600 }, (_, i) => ({
      dir: ((i >> 4) % 4) as Dir,
      fire: i % 7 === 0,
    }));
    const run = (seed: number): number => {
      const state = createState(level10, seed, [{ lives: START_LIVES, score: 0, weaponLevel: 0 }]);
      for (const cmd of inputs) step(state, [cmd]);
      return hashState(state);
    };
    expect(run(42)).toBe(run(42));
    expect(run(42)).not.toBe(run(43));
  });

  it('el estado sobrevive a una ida y vuelta por JSON', () => {
    const state = createState(level, 7, [{ lives: START_LIVES, score: 0, weaponLevel: 0 }]);
    step(state, [{ dir: Dir.Up, fire: true }]);
    const copy = JSON.parse(JSON.stringify(state));
    expect(hashState(copy)).toBe(hashState(state));
  });
});
