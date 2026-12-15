import { describe, expect, it } from 'vitest';
import { WEAPON_STATS, updateBullets } from '../src/sim/bullet';
import { getTile } from '../src/sim/map';
import { tryFire } from '../src/sim/tank';
import { step } from '../src/sim/world';
import { Dir, FIRE_COOLDOWN, Terrain } from '../src/sim/types';
import { addTank, cmd, run, stateWith } from './helpers';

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

  it('nivel 2: permite 2 balas pero no una tercera', () => {
    const state = stateWith();
    const tank = state.tanks[0]!;
    tank.weaponLevel = 2;

    expect(tryFire(state, tank, [])).toBe(true);
    state.tick += FIRE_COOLDOWN; // solo para simular paso de tiempo mental; cooldown real se controla en tanque
    tank.cooldown = 0;
    expect(tryFire(state, tank, [])).toBe(true);
    tank.cooldown = 0;
    expect(tryFire(state, tank, [])).toBe(false);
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

  it('addTank enemigo puede disparar con ownerPlayer -1', () => {
    const state = stateWith();
    const enemy = addTank(state, 'enemy', 32, 32, { dir: Dir.Down, weaponLevel: 0 });
    const events: Parameters<typeof tryFire>[2] = [];
    expect(tryFire(state, enemy, events)).toBe(true);
    expect(state.bullets[0]).toMatchObject({ ownerPlayer: -1, side: 'enemy', ownerId: enemy.id });
    expect(events).toEqual([{ type: 'shot', side: 'enemy' }]);
  });
});

describe('updateBullets: movimiento, terreno y bordes', () => {
  it('la bala avanza speed px por tick en las 4 direcciones', () => {
    const cases = [
      { dir: Dir.Up, dx: 0, dy: -2 },
      { dir: Dir.Down, dx: 0, dy: 2 },
      { dir: Dir.Left, dx: -2, dy: 0 },
      { dir: Dir.Right, dx: 2, dy: 0 },
    ] as const;
    for (const c of cases) {
      const state = stateWith();
      state.bullets.push({
        id: state.nextId++,
        ownerId: 999,
        side: 'player',
        x: 100,
        y: 100,
        dir: c.dir,
        speed: 2,
        breaksRock: false,
        ownerPlayer: 0,
      });
      const events: ReturnType<typeof step> = [];
      updateBullets(state, events);
      expect(state.bullets[0]).toMatchObject({ x: 100 + c.dx, y: 100 + c.dy });
      expect(events).toEqual([]);
    }
  });

  it('impacto contra ladrillo elimina exactamente 2 sub-bloques del carril y emite brickHit', () => {
    // Muro vertical de ladrillo en celda (6,5) = sub-bloques (12,10),(13,10),(12,11),(13,11)
    const state = stateWith({ '6,5': 'B' });
    const tank = state.tanks[0]!;
    tank.x = 6 * 16; // alineado con la celda
    tank.y = 7 * 16;
    tank.dir = Dir.Up;
    tank.cooldown = 0;
    tank.shieldTicks = 0;
    tank.weaponLevel = 0; // speed 2
    expect(tryFire(state, tank, [])).toBe(true);
    // bala en (6*16+6=102, 7*16=112), dir Up. Debe impactar fila sy=floor(y/8) de la celda 5
    const events = run(state, cmd(null, false), 20);
    expect(state.bullets).toHaveLength(0);
    expect(events.some((e) => e.type === 'brickHit')).toBe(true);
    // Solo los 2 sub-bloques inferiores de la celda (fila de sub-bloque 11) deben haberse roto
    expect(getTile(state.map, 12, 10)).toBe(Terrain.Brick);
    expect(getTile(state.map, 13, 10)).toBe(Terrain.Brick);
    expect(getTile(state.map, 12, 11)).toBe(Terrain.Empty);
    expect(getTile(state.map, 13, 11)).toBe(Terrain.Empty);
  });

  it('un segundo disparo atraviesa la celda: tras él los 4 sub-bloques quedan vacíos', () => {
    const state = stateWith({ '6,5': 'B' });
    const tank = state.tanks[0]!;
    tank.x = 6 * 16;
    tank.y = 7 * 16;
    tank.dir = Dir.Up;
    tank.shieldTicks = 0;

    // primer disparo
    tank.cooldown = 0;
    tank.weaponLevel = 0;
    expect(tryFire(state, tank, [])).toBe(true);
    run(state, cmd(null, false), 20);
    expect(state.bullets).toHaveLength(0);

    // segundo disparo (abre la otra mitad)
    tank.cooldown = 0;
    expect(tryFire(state, tank, [])).toBe(true);
    run(state, cmd(null, false), 20);
    expect(state.bullets).toHaveLength(0);

    expect(getTile(state.map, 12, 10)).toBe(Terrain.Empty);
    expect(getTile(state.map, 13, 10)).toBe(Terrain.Empty);
    expect(getTile(state.map, 12, 11)).toBe(Terrain.Empty);
    expect(getTile(state.map, 13, 11)).toBe(Terrain.Empty);
  });

  it('roca nivel 0 no se rompe y emite rockHit; nivel 3 la rompe', () => {
    // nivel 0
    {
      const state = stateWith({ '6,5': 'R' });
      const tank = state.tanks[0]!;
      tank.x = 6 * 16;
      tank.y = 7 * 16;
      tank.dir = Dir.Up;
      tank.cooldown = 0;
      tank.shieldTicks = 0;
      tank.weaponLevel = 0;
      expect(tryFire(state, tank, [])).toBe(true);
      const events = run(state, cmd(null, false), 20);
      expect(events.some((e) => e.type === 'rockHit')).toBe(true);
      expect(getTile(state.map, 12, 10)).toBe(Terrain.Rock);
      expect(getTile(state.map, 13, 10)).toBe(Terrain.Rock);
      expect(getTile(state.map, 12, 11)).toBe(Terrain.Rock);
      expect(getTile(state.map, 13, 11)).toBe(Terrain.Rock);
    }
    // nivel 3 (breaksRock)
    {
      const state = stateWith({ '6,5': 'R' });
      const tank = state.tanks[0]!;
      tank.x = 6 * 16;
      tank.y = 7 * 16;
      tank.dir = Dir.Up;
      tank.cooldown = 0;
      tank.shieldTicks = 0;
      tank.weaponLevel = 3;
      expect(tryFire(state, tank, [])).toBe(true);
      run(state, cmd(null, false), 20);
      // rompe los 2 sub-bloques del carril
      expect(getTile(state.map, 12, 11)).toBe(Terrain.Empty);
      expect(getTile(state.map, 13, 11)).toBe(Terrain.Empty);
      // la otra mitad sigue
      expect(getTile(state.map, 12, 10)).toBe(Terrain.Rock);
      expect(getTile(state.map, 13, 10)).toBe(Terrain.Rock);
    }
  });

  it('agua, arbustos y hielo no detienen la bala', () => {
    for (const [ch, terrain] of [
      ['W', Terrain.Water],
      ['G', Terrain.Bush],
      ['I', Terrain.Ice],
    ] as const) {
      const state = stateWith({ '6,5': ch, '6,4': '.' });
      const tank = state.tanks[0]!;
      tank.x = 6 * 16;
      tank.y = 7 * 16;
      tank.dir = Dir.Up;
      tank.cooldown = 0;
      tank.shieldTicks = 0;
      tank.weaponLevel = 0;
      expect(tryFire(state, tank, [])).toBe(true);
      const events = run(state, cmd(null, false), 80);
      // la bala no debe haberse detenido en la celda 5; debe seguir y salir por borde superior
      expect(events.some((e) => e.type === 'rockHit')).toBe(true);
      expect(state.bullets).toHaveLength(0);
      // el terreno sigue intacto
      expect(getTile(state.map, 12, 10)).toBe(terrain);
    }
  });

  it('salir por el borde elimina la bala y emite rockHit', () => {
    const state = stateWith();
    const tank = state.tanks[0]!;
    tank.x = 6 * 16;
    tank.y = 0;
    tank.dir = Dir.Up;
    tank.cooldown = 0;
    tank.shieldTicks = 0;
    expect(tryFire(state, tank, [])).toBe(true);
    const events = run(state, cmd(null, false), 5);
    expect(state.bullets).toHaveLength(0);
    expect(events.some((e) => e.type === 'rockHit' && e.x === 6 * 16 + 8)).toBe(true);
    const hit = events.find((e) => e.type === 'rockHit');
    expect(hit && 'y' in hit ? hit.y : null).toBe(1);
  });

  it('bala de nivel 1 (4 px/tick) a 1 px de un muro de 1 sub-bloque no lo atraviesa', () => {
    // Muro de ladrillo en (6,5): cubre sub-bloques y=10,11 (px 80..95). Queremos disparar hacia arriba.
    // Colocamos bala manualmente justo debajo, a 1px del muro, speed 4 dir Up.
    const state = stateWith({ '6,5': 'B' });
    state.bullets.push({
      id: state.nextId++,
      ownerId: 999,
      side: 'player',
      x: 6 * 16 + 6, // 102, centrada en carril de celda 6
      y: 12 * 8, // 96, justo debajo del sub-bloque (fila 11 empieza en y=88..95). y=96 => borde superior en 96
      dir: Dir.Up,
      speed: 4,
      breaksRock: false,
      ownerPlayer: 0,
    });
    // Un tick: mueve 4px hacia arriba: 96->95->94->93->92. Al llegar a y=92, borde delantero y=92? wait compute
    // Mejor: colocar a 1px de distancia del muro. Muro ocupa y 80-95 (sub-bloques fila 10,11).
    // Bala 4px alta subiendo: su borde delantero es y. Quiere entrar en y=95 (dentro muro) cuando y pasa a 95.
    // Posicionamos bala en y=96 (fuera, justo debajo; el píxel 96 es empty, 95 es ladrillo).
    // step 1: y=95 (entra en fila sy=floor(95/8)=11 -> hit)
    const events: ReturnType<typeof step> = [];
    updateBullets(state, events);
    expect(state.bullets).toHaveLength(0);
    expect(events.some((e) => e.type === 'brickHit')).toBe(true);
    // no debe haber pasado al otro lado: sub-bloques superiores del muro siguen si solo golpeó fila inferior
    expect(getTile(state.map, 12, 11)).toBe(Terrain.Empty);
    // la bala no aparece arriba del muro
    expect(state.bullets.find((b) => b.y < 80)).toBeUndefined();
  });
});
