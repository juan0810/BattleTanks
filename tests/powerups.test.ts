import { describe, expect, it } from 'vitest';
import { updateBullets } from '../src/sim/bullet';
import { POWER_UP_KINDS, POWER_UP_TTL, spawnPowerUp, updatePowerUps } from '../src/sim/powerups';
import { Dir, type SimEvent } from '../src/sim/types';
import { addTank, stateWith } from './helpers';

function hitBullet(state: ReturnType<typeof stateWith>, side: 'player' | 'enemy', x: number, y: number): void {
  state.bullets.push({
    id: state.nextId++,
    ownerId: 999,
    side,
    x,
    y,
    dir: Dir.Up,
    speed: 1,
    breaksRock: false,
    ownerPlayer: side === 'player' ? 0 : -1,
  });
}

describe('power-ups: aparición y caducidad', () => {
  it('portador básico: primer impacto suelta y el segundo no', () => {
    const state = stateWith();
    const tank = addTank(state, 'enemy', 80, 80, { carriesPowerUp: true, hp: 1, kind: 'basic' });
    hitBullet(state, 'player', tank.x, tank.y);

    const events: SimEvent[] = [];
    updateBullets(state, events);

    expect(tank.carriesPowerUp).toBe(false);
    expect(state.powerUps).toHaveLength(1);
    expect(events.some((e) => e.type === 'powerUpSpawned')).toBe(true);
    expect(state.tanks.find((t) => t.id === tank.id)).toBeUndefined();

    const survivor = addTank(state, 'enemy', 120, 80, { carriesPowerUp: false, hp: 2, kind: 'basic' });
    hitBullet(state, 'player', survivor.x, survivor.y);
    const events2: SimEvent[] = [];
    updateBullets(state, events2);
    expect(state.powerUps).toHaveLength(1);
    expect(events2.some((e) => e.type === 'powerUpSpawned')).toBe(false);
  });

  it('blindado con carriesPowerUp: primer impacto no letal suelta y sigue vivo', () => {
    const state = stateWith();
    const tank = addTank(state, 'enemy', 80, 80, { carriesPowerUp: true, hp: 4, kind: 'armored' });
    hitBullet(state, 'player', tank.x, tank.y);

    const events: SimEvent[] = [];
    updateBullets(state, events);

    expect(tank.carriesPowerUp).toBe(false);
    expect(tank.hp).toBe(3);
    expect(state.tanks.find((t) => t.id === tank.id)).toBe(tank);
    expect(state.powerUps).toHaveLength(1);
    expect(events.filter((e) => e.type === 'powerUpSpawned')).toHaveLength(1);
    expect(events.some((e) => e.type === 'enemyKilled')).toBe(false);
  });

  it('impacto letal sobre portador también suelta el power-up', () => {
    const state = stateWith();
    const tank = addTank(state, 'enemy', 80, 80, { carriesPowerUp: true, hp: 1, kind: 'basic' });
    hitBullet(state, 'player', tank.x, tank.y);

    const events: SimEvent[] = [];
    updateBullets(state, events);

    expect(state.powerUps).toHaveLength(1);
    expect(events.map((e) => e.type)).toContain('powerUpSpawned');
    expect(events.map((e) => e.type)).toContain('explosion');
    expect(events.map((e) => e.type)).toContain('enemyKilled');
    const spawned = events.findIndex((e) => e.type === 'powerUpSpawned');
    const explosion = events.findIndex((e) => e.type === 'explosion');
    expect(spawned).toBeGreaterThanOrEqual(0);
    expect(explosion).toBeGreaterThan(spawned);
  });

  it('el power-up generado cumple posición, alineación, id y ttl', () => {
    const state = stateWith();
    state.nextId = 77;
    const events: SimEvent[] = [];
    spawnPowerUp(state, events);

    expect(state.powerUps).toHaveLength(1);
    const p = state.powerUps[0]!;
    expect(p.id).toBe(77);
    expect(state.nextId).toBe(78);
    expect(p.ttl).toBe(1200);
    expect(POWER_UP_KINDS).toContain(p.kind);
    expect(p.x % 8).toBe(0);
    expect(p.y % 8).toBe(0);
    expect(p.x).toBeGreaterThanOrEqual(0);
    expect(p.y).toBeGreaterThanOrEqual(0);
    expect(p.x).toBeLessThanOrEqual(192);
    expect(p.y).toBeLessThanOrEqual(192);

    // No solapa base+anillo: x0=88,y0=184,w=32,h=24
    const overlapsBase = p.x < 88 + 32 && 88 < p.x + 16 && p.y < 184 + 24 && 184 < p.y + 16;
    expect(overlapsBase).toBe(false);
    expect(events).toEqual([{ type: 'powerUpSpawned', kind: p.kind }]);
  });

  it('determinismo: misma semilla y mismo portador producen el mismo resultado', () => {
    const runOnce = () => {
      const state = stateWith();
      const tank = addTank(state, 'enemy', 80, 80, { carriesPowerUp: true, hp: 1, kind: 'basic' });
      hitBullet(state, 'player', tank.x, tank.y);
      const events: SimEvent[] = [];
      updateBullets(state, events);
      return { powerUp: state.powerUps[0], nextId: state.nextId, rng: state.rng.s, events };
    };

    expect(runOnce()).toEqual(runOnce());
  });

  it('sustitución: dos spawnPowerUp dejan solo el segundo', () => {
    const state = stateWith();
    const events: SimEvent[] = [];
    spawnPowerUp(state, events);
    const first = state.powerUps[0]!;
    spawnPowerUp(state, events);
    expect(state.powerUps).toHaveLength(1);
    expect(state.powerUps[0]!.id).not.toBe(first.id);
    expect(events).toHaveLength(2);
    expect(events[0]).toMatchObject({ type: 'powerUpSpawned' });
    expect(events[1]).toMatchObject({ type: 'powerUpSpawned' });
  });

  it('caducidad: ttl 1 se elimina sin evento; creado caduca a los 1200 ticks', () => {
    const state = stateWith();
    state.powerUps = [{ id: 1, kind: 'shield', x: 0, y: 0, ttl: 1 }];
    const events: SimEvent[] = [];
    updatePowerUps(state, events);
    expect(state.powerUps).toHaveLength(0);
    expect(events).toEqual([]);

    const state2 = stateWith();
    spawnPowerUp(state2, []);
    for (let i = 0; i < POWER_UP_TTL - 1; i++) {
      updatePowerUps(state2, []);
      expect(state2.powerUps).toHaveLength(1);
    }
    updatePowerUps(state2, []);
    expect(state2.powerUps).toHaveLength(0);
  });
});
