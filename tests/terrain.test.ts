import { describe, expect, it } from 'vitest';
import { blocksBullet, blocksTank, createMap, damageTile, getTile, setTile, TERRAIN_RULES } from '../src/sim/map';
import { GRID_SUBS, Terrain } from '../src/sim/types';

const TERRAINS: readonly Terrain[] = [
  Terrain.Empty,
  Terrain.Brick,
  Terrain.Rock,
  Terrain.Water,
  Terrain.Bush,
  Terrain.Ice,
];

function emptyMap(): ReturnType<typeof createMap> {
  return createMap(new Array<number>(GRID_SUBS * GRID_SUBS).fill(Terrain.Empty));
}

describe('TERRAIN_RULES', () => {
  it('contiene los seis terrenos con los valores de la tabla', () => {
    expect(TERRAIN_RULES).toEqual({
      [Terrain.Empty]: { blocksTank: false, blocksBullet: false, destroyedBy: 'none' },
      [Terrain.Brick]: { blocksTank: true, blocksBullet: true, destroyedBy: 'bullet' },
      [Terrain.Rock]: { blocksTank: true, blocksBullet: true, destroyedBy: 'strongBullet' },
      [Terrain.Water]: { blocksTank: true, blocksBullet: false, destroyedBy: 'none' },
      [Terrain.Bush]: { blocksTank: false, blocksBullet: false, destroyedBy: 'none' },
      [Terrain.Ice]: { blocksTank: false, blocksBullet: false, destroyedBy: 'none' },
    });
  });

  it('blocksTank() y blocksBullet() coinciden con el registro para cada terreno', () => {
    for (const terrain of TERRAINS) {
      expect(blocksTank(terrain)).toBe(TERRAIN_RULES[terrain].blocksTank);
      expect(blocksBullet(terrain)).toBe(TERRAIN_RULES[terrain].blocksBullet);
    }
  });
});

describe('damageTile', () => {
  it('ladrillo devuelve brick y lo deja Empty', () => {
    const map = emptyMap();
    setTile(map, 1, 1, Terrain.Brick);

    expect(damageTile(map, 1, 1, false)).toBe('brick');
    expect(getTile(map, 1, 1)).toBe(Terrain.Empty);
  });

  it('roca sin breaksRock devuelve rock y no la cambia', () => {
    const map = emptyMap();
    setTile(map, 1, 1, Terrain.Rock);

    expect(damageTile(map, 1, 1, false)).toBe('rock');
    expect(getTile(map, 1, 1)).toBe(Terrain.Rock);
  });

  it('roca con breaksRock devuelve rock y la deja Empty', () => {
    const map = emptyMap();
    setTile(map, 1, 1, Terrain.Rock);

    expect(damageTile(map, 1, 1, true)).toBe('rock');
    expect(getTile(map, 1, 1)).toBe(Terrain.Empty);
  });

  it('vacío, agua, arbustos o hielo devuelven none y no cambian el mapa', () => {
    const unchanged = [Terrain.Empty, Terrain.Water, Terrain.Bush, Terrain.Ice];
    for (const terrain of unchanged) {
      const map = emptyMap();
      setTile(map, 1, 1, terrain);

      expect(damageTile(map, 1, 1, true)).toBe('none');
      expect(getTile(map, 1, 1)).toBe(terrain);
    }
  });
});
