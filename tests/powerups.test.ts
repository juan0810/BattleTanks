import { describe, expect, it } from 'vitest';
import { thinkEnemy } from '../src/sim/ai';
import { updateBullets } from '../src/sim/bullet';
import { getTile, setTile } from '../src/sim/map';
import { FORTIFY_POWERUP_TICKS, FREEZE_POWERUP_TICKS, POWER_UP_TTL, SHIELD_POWERUP_TICKS } from '../src/config/tuning';
import { POWER_UP_EFFECTS, POWER_UP_KINDS, spawnPowerUp, updatePowerUps } from '../src/sim/powerups';
import { updateRules } from '../src/sim/rules';
import { updateTank } from '../src/sim/tank';
import { Dir, NO_INPUT, Terrain, type SimEvent } from '../src/sim/types';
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

const BASE_RING = [
  [11, 23],
  [12, 23],
  [13, 23],
  [14, 23],
  [11, 24],
  [14, 24],
  [11, 25],
  [14, 25],
] as const;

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

describe('POWER_UP_EFFECTS', () => {
  it('contiene todos los valores de POWER_UP_KINDS y solo esos', () => {
    expect(Object.keys(POWER_UP_EFFECTS)).toEqual([...POWER_UP_KINDS]);
  });

  it('cada entrada del registro es una función', () => {
    for (const kind of POWER_UP_KINDS) {
      expect(typeof POWER_UP_EFFECTS[kind]).toBe('function');
    }
  });
});

describe('power-ups: recogida y efectos', () => {
  it('recogida por jugador suma 500, emite evento y elimina el power-up', () => {
    const state = stateWith();
    const player = state.tanks.find((t) => t.side === 'player')!;
    player.x = 40;
    player.y = 40;
    player.weaponLevel = 0;
    state.players[0]!.score = 100;
    state.powerUps = [{ id: 1, kind: 'shield', x: 40, y: 40, ttl: 10 }];

    const events: SimEvent[] = [];
    updatePowerUps(state, events);

    expect(state.players[0]!.score).toBe(600);
    expect(events).toContainEqual({ type: 'powerUpTaken', kind: 'shield', byPlayer: 0 });
    expect(state.powerUps).toHaveLength(0);
    expect(player.shieldTicks).toBe(SHIELD_POWERUP_TICKS);
  });

  it('enemigo solapado no recoge y el power-up sigue', () => {
    const state = stateWith();
    addTank(state, 'enemy', 40, 40, { kind: 'basic' });
    state.powerUps = [{ id: 1, kind: 'weapon', x: 40, y: 40, ttl: 10 }];

    const events: SimEvent[] = [];
    updatePowerUps(state, events);

    expect(events).toEqual([]);
    expect(state.powerUps).toHaveLength(1);
    expect(state.powerUps[0]!.ttl).toBe(9);
  });

  it('recogida con ttl = 1 funciona', () => {
    const state = stateWith();
    const player = state.tanks.find((t) => t.side === 'player')!;
    player.x = 40;
    player.y = 40;
    state.powerUps = [{ id: 1, kind: 'freeze', x: 40, y: 40, ttl: 1 }];

    updatePowerUps(state, []);

    expect(state.powerUps).toHaveLength(0);
    expect(state.freezeTicks).toBe(FREEZE_POWERUP_TICKS);
  });

  it('shield deja shieldTicks en 600 y una bala enemiga no hace daño mientras dura', () => {
    const state = stateWith();
    const player = state.tanks.find((t) => t.side === 'player')!;
    player.x = 40;
    player.y = 40;
    player.shieldTicks = 0;
    state.powerUps = [{ id: 1, kind: 'shield', x: 40, y: 40, ttl: 10 }];
    updatePowerUps(state, []);
    expect(player.shieldTicks).toBe(600);

    updateTank(state, player, NO_INPUT, []);
    expect(player.shieldTicks).toBe(599);

    hitBullet(state, 'enemy', player.x, player.y);
    const events: SimEvent[] = [];
    updateBullets(state, events);
    expect(state.tanks.find((t) => t.id === player.id)).toBe(player);
    expect(events.some((e) => e.type === 'playerKilled')).toBe(false);
  });

  it('weapon sube en tanque y PlayerState, se queda en 3 y tras morir vuelve a 0', () => {
    const state = stateWith();
    const player = state.tanks.find((t) => t.side === 'player')!;
    player.x = 40;
    player.y = 40;
    player.weaponLevel = 0;
    state.players[0]!.weaponLevel = 0;
    state.powerUps = [{ id: 1, kind: 'weapon', x: 40, y: 40, ttl: 10 }];
    updatePowerUps(state, []);
    expect(player.weaponLevel).toBe(1);
    expect(state.players[0]!.weaponLevel).toBe(1);

    player.x = 60;
    player.y = 60;
    state.powerUps = [{ id: 2, kind: 'weapon', x: 60, y: 60, ttl: 10 }];
    updatePowerUps(state, []);
    expect(player.weaponLevel).toBe(2);
    expect(state.players[0]!.weaponLevel).toBe(2);

    player.x = 80;
    player.y = 80;
    state.powerUps = [{ id: 3, kind: 'weapon', x: 80, y: 80, ttl: 10 }];
    updatePowerUps(state, []);
    state.powerUps = [{ id: 4, kind: 'weapon', x: 80, y: 80, ttl: 10 }];
    updatePowerUps(state, []);
    expect(player.weaponLevel).toBe(3);
    expect(state.players[0]!.weaponLevel).toBe(3);

    state.tanks = state.tanks.filter((t) => t.id !== player.id);
    state.players[0]!.tankId = null;
    const events: SimEvent[] = [];
    updateRules(state, [{ type: 'playerKilled', playerIndex: 0 }, ...events]);
    expect(state.players[0]!.weaponLevel).toBe(0);
  });

  it('freeze deja freezeTicks activo y los enemigos devuelven NO_INPUT mientras dura', () => {
    const state = stateWith();
    const player = state.tanks.find((t) => t.side === 'player')!;
    player.x = 40;
    player.y = 40;
    const enemy = addTank(state, 'enemy', 100, 100, { kind: 'basic', dir: Dir.Right, aiTicks: 10 });
    state.powerUps = [{ id: 1, kind: 'freeze', x: 40, y: 40, ttl: 10 }];

    updatePowerUps(state, []);
    expect(state.freezeTicks).toBe(FREEZE_POWERUP_TICKS);
    expect(thinkEnemy(state, enemy)).toEqual(NO_INPUT);

    const before = { x: enemy.x, y: enemy.y, dir: enemy.dir, ai: enemy.aiTicks };
    updateTank(state, enemy, NO_INPUT, []);
    expect({ x: enemy.x, y: enemy.y, dir: enemy.dir, ai: enemy.aiTicks }).toEqual(before);
  });

  it('fortify pone roca, baja hasta 0, reconstruye ladrillo y no marca baseBrickDamaged', () => {
    const state = stateWith();
    const player = state.tanks.find((t) => t.side === 'player')!;
    player.x = 40;
    player.y = 40;
    setTile(state.map, 11, 23, Terrain.Empty);
    state.powerUps = [{ id: 1, kind: 'fortify', x: 40, y: 40, ttl: 10 }];

    updatePowerUps(state, []);
    expect(state.fortifyTicks).toBe(FORTIFY_POWERUP_TICKS - 1);
    for (const [sx, sy] of BASE_RING) {
      expect(getTile(state.map, sx, sy)).toBe(Terrain.Rock);
    }
    expect(state.baseBrickDamaged).toBe(false);

    for (let i = 0; i < FORTIFY_POWERUP_TICKS - 2; i++) updatePowerUps(state, []);
    expect(state.fortifyTicks).toBe(1);
    expect(getTile(state.map, 11, 23)).toBe(Terrain.Rock);

    updatePowerUps(state, []);
    expect(state.fortifyTicks).toBe(0);
    for (const [sx, sy] of BASE_RING) {
      expect(getTile(state.map, sx, sy)).toBe(Terrain.Brick);
    }
    expect(state.baseBrickDamaged).toBe(false);
  });

  it('fortificar/reconstruir deja vacío un sub-bloque ocupado por tanque', () => {
    const state = stateWith();
    const player = state.tanks.find((t) => t.side === 'player')!;
    player.x = 40;
    player.y = 40;
    // tanque ocupa (11,23),(12,23),(11,24),(12,24); solo (11,23),(12,23),(11,24) son anillo
    addTank(state, 'enemy', 88, 184, { kind: 'basic' });
    state.powerUps = [{ id: 1, kind: 'fortify', x: 40, y: 40, ttl: 10 }];

    updatePowerUps(state, []);
    expect(getTile(state.map, 11, 23)).toBe(Terrain.Empty);
    expect(getTile(state.map, 12, 23)).toBe(Terrain.Empty);
    expect(getTile(state.map, 11, 24)).toBe(Terrain.Empty);
    expect(getTile(state.map, 14, 23)).toBe(Terrain.Rock);

    state.fortifyTicks = 1;
    updatePowerUps(state, []);
    expect(getTile(state.map, 11, 23)).toBe(Terrain.Empty);
    expect(getTile(state.map, 12, 23)).toBe(Terrain.Empty);
    expect(getTile(state.map, 11, 24)).toBe(Terrain.Empty);
    expect(getTile(state.map, 14, 23)).toBe(Terrain.Brick);
  });

  it('bomb elimina solo enemigos vivos, emite explosiones y no toca spawns/score/kills', () => {
    const state = stateWith();
    const player = state.tanks.find((t) => t.side === 'player')!;
    player.x = 40;
    player.y = 40;
    const e1 = addTank(state, 'enemy', 100, 40, { kind: 'basic' });
    const e2 = addTank(state, 'enemy', 140, 40, { kind: 'fast' });
    state.spawns.push({ x: 0, y: 0, ticks: 30, kind: 'basic', carrier: false });
    state.powerUps = [{ id: 1, kind: 'bomb', x: 40, y: 40, ttl: 10 }];
    state.players[0]!.score = 0;
    state.players[0]!.kills = { basic: 0, fast: 0, rapid: 0, armored: 0 };

    const events: SimEvent[] = [];
    updatePowerUps(state, events);

    expect(state.tanks.map((t) => t.id)).toEqual([player.id]);
    expect(state.spawns).toHaveLength(1);
    expect(state.players[0]!.score).toBe(500);
    expect(state.players[0]!.kills).toEqual({ basic: 0, fast: 0, rapid: 0, armored: 0 });
    expect(events[0]).toEqual({ type: 'powerUpTaken', kind: 'bomb', byPlayer: 0 });
    const explosions = events.filter((e) => e.type === 'explosion');
    expect(explosions).toHaveLength(2);
    expect(explosions).toContainEqual({ type: 'explosion', x: e1.x + 8, y: e1.y + 8, big: true });
    expect(explosions).toContainEqual({ type: 'explosion', x: e2.x + 8, y: e2.y + 8, big: true });
    expect(events.some((e) => e.type === 'enemyKilled')).toBe(false);
  });

  it('life suma 1 vida y no emite extraLife', () => {
    const state = stateWith();
    const player = state.tanks.find((t) => t.side === 'player')!;
    player.x = 40;
    player.y = 40;
    state.players[0]!.lives = 2;
    state.powerUps = [{ id: 1, kind: 'life', x: 40, y: 40, ttl: 10 }];

    const events: SimEvent[] = [];
    updatePowerUps(state, events);

    expect(state.players[0]!.lives).toBe(3);
    expect(events.some((e) => e.type === 'extraLife')).toBe(false);
    expect(events).toContainEqual({ type: 'powerUpTaken', kind: 'life', byPlayer: 0 });
  });
});
