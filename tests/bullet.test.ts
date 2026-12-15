import { describe, expect, it } from 'vitest';
import { WEAPON_STATS } from '../src/sim/bullet';
import { tryFire } from '../src/sim/tank';
import { Dir, FIRE_COOLDOWN } from '../src/sim/types';
import { cmd, run, stateWith } from './helpers';

describe('disparo', () => {
  it('crea la bala en la boca del cañón según la dirección', () => {
    const cases = [
      { dir: Dir.Up, x: 6, y: 0 },
      { dir: Dir.Down, x: 6, y: 12 },
      { dir: Dir.Left, x: 0, y: 6 },
      { dir: Dir.Right, x: 12, y: 6 },
    ] as const;

    for (const c of cases) {
      const state = stateWith();
      const tank = state.tanks[0]!;
      tank.x = 0;
      tank.y = 0;
      tank.dir = c.dir;
      tank.cooldown = 0;

      const fired = tryFire(state, tank, []);
      expect(fired).toBe(true);
      expect(state.bullets).toHaveLength(1);
      expect(state.bullets[0]).toMatchObject({
        ownerId: tank.id,
        ownerPlayer: tank.playerIndex,
        side: tank.side,
        dir: c.dir,
        x: c.x,
        y: c.y,
      });
    }
  });

  it('disparar emite shot y aplica cooldown', () => {
    const state = stateWith();
    const tank = state.tanks[0]!;
    tank.cooldown = 0;
    const events: Parameters<typeof tryFire>[2] = [];

    expect(tryFire(state, tank, events)).toBe(true);
    expect(events).toEqual([{ type: 'shot', side: 'player' }]);
    expect(tank.cooldown).toBe(FIRE_COOLDOWN);
  });

  it('no dispara si hay cooldown', () => {
    const state = stateWith();
    const tank = state.tanks[0]!;
    tank.cooldown = 1;
    const events: Parameters<typeof tryFire>[2] = [];

    expect(tryFire(state, tank, events)).toBe(false);
    expect(state.bullets).toHaveLength(0);
    expect(events).toEqual([]);
  });

  it('nivel 0: mantener disparo 30 ticks crea solo 1 bala', () => {
    const state = stateWith();
    const tank = state.tanks[0]!;
    tank.weaponLevel = 0;
    tank.cooldown = 0;

    run(state, cmd(null, true), 30);
    const own = state.bullets.filter((b) => b.ownerId === tank.id);
    expect(own).toHaveLength(1);
  });

  it('nivel 2: permite 2 balas separadas por FIRE_COOLDOWN y no una tercera', () => {
    const state = stateWith();
    const tank = state.tanks[0]!;
    tank.weaponLevel = 2;

    const events1 = run(state, cmd(null, true), 1);
    expect(events1.filter((e) => e.type === 'shot')).toHaveLength(1);
    expect(state.bullets.filter((b) => b.ownerId === tank.id)).toHaveLength(1);

    // Antes de completar el cooldown no puede disparar la segunda.
    run(state, cmd(null, true), FIRE_COOLDOWN - 1);
    expect(state.bullets.filter((b) => b.ownerId === tank.id)).toHaveLength(1);

    // Al completar FIRE_COOLDOWN ticks desde el primer disparo, sale la segunda.
    run(state, cmd(null, true), 1);
    expect(state.bullets.filter((b) => b.ownerId === tank.id)).toHaveLength(2);

    // Con dos balas vivas (nivel 2) no puede crear una tercera aunque ya no haya cooldown.
    run(state, cmd(null, true), FIRE_COOLDOWN);
    expect(state.bullets.filter((b) => b.ownerId === tank.id)).toHaveLength(2);
  });

  it('speed y breaksRock salen de WEAPON_STATS', () => {
    for (const level of [0, 3] as const) {
      const state = stateWith();
      const tank = state.tanks[0]!;
      tank.weaponLevel = level;
      tank.cooldown = 0;
      expect(tryFire(state, tank, [])).toBe(true);
      const bullet = state.bullets[0]!;
      expect(bullet.speed).toBe(WEAPON_STATS[level].speed);
      expect(bullet.breaksRock).toBe(WEAPON_STATS[level].breaksRock);
    }
  });
});
