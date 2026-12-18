import { describe, expect, it } from 'vitest';
import { SCORE_BY_KIND, updateRules } from '../src/sim/rules';
import { addTank, cmd, run, stateWith } from './helpers';
import { END_TICKS, GAME_OVER_TICKS, PLAYER_RESPAWN_TICKS } from '../src/config/tuning';
import type { SimEvent } from '../src/sim/types';

describe('reglas: vidas y reaparición', () => {
  it('al morir, pierde una vida, el arma y queda esperando respawn', () => {
    const state = stateWith();
    const player = state.players[0]!;
    player.weaponLevel = 3;
    player.tankId = null;

    updateRules(state, [{ type: 'playerKilled', playerIndex: 0 }]);

    expect(player.lives).toBe(2);
    expect(player.weaponLevel).toBe(0);
    expect(player.tankId).toBeNull();
    expect(player.respawnTicks).toBe(PLAYER_RESPAWN_TICKS);
    expect(state.status).toBe('playing');
  });

  it('reaparece en su punto con escudo tras PLAYER_RESPAWN_TICKS ticks y no antes', () => {
    const state = stateWith();
    const player = state.players[0]!;
    // Simula muerte ya procesada en el tick T.
    state.tanks = state.tanks.filter((t) => t.side !== 'player');
    player.tankId = null;
    player.lives = 2;
    player.weaponLevel = 0;
    player.respawnTicks = PLAYER_RESPAWN_TICKS;

    run(state, cmd(null), PLAYER_RESPAWN_TICKS - 1);
    expect(player.tankId).toBeNull();
    expect(state.tanks.some((t) => t.side === 'player')).toBe(false);

    run(state, cmd(null), 1);
    expect(player.tankId).not.toBeNull();
    const tank = state.tanks.find((t) => t.id === player.tankId)!;
    expect(tank.x).toBe(64);
    expect(tank.y).toBe(192);
    expect(tank.shieldTicks).toBeGreaterThan(0);
  });

  it('si el punto de aparición está ocupado, espera y reaparece al liberarse', () => {
    const state = stateWith();
    const player = state.players[0]!;
    state.tanks = state.tanks.filter((t) => t.side !== 'player');
    player.tankId = null;
    player.lives = 2;
    player.respawnTicks = 0;
    const blocker = addTank(state, 'enemy', 64, 192);

    updateRules(state, []);
    expect(player.tankId).toBeNull();

    state.tanks = state.tanks.filter((t) => t.id !== blocker.id);
    updateRules(state, []);
    expect(player.tankId).not.toBeNull();
    const tank = state.tanks.find((t) => t.id === player.tankId)!;
    expect(tank.x).toBe(64);
    expect(tank.y).toBe(192);
  });

  it('tras la tercera muerte no reaparece y la derrota se difiere 180 ticks', () => {
    const state = stateWith();
    const player = state.players[0]!;

    // Dos muertes previas: consumir vidas manualmente pero de forma realista.
    player.lives = 1;
    state.tanks = state.tanks.filter((t) => t.side !== 'player');
    player.tankId = null;
    player.respawnTicks = 0;

    updateRules(state, [{ type: 'playerKilled', playerIndex: 0 }]);
    expect(player.lives).toBe(0);
    expect(player.tankId).toBeNull();
    expect(state.status).toBe('playing');
    expect(state.gameOverTicks).toBe(GAME_OVER_TICKS - 1);

    // Durante el retardo la simulación sigue en playing.
    run(state, cmd(null), GAME_OVER_TICKS - 2);
    expect(state.status).toBe('playing');
    expect(player.tankId).toBeNull();

    const events = run(state, cmd(null), 1);
    expect(state.status).toBe('lost');
    expect(events).toContainEqual({ type: 'gameOver' });
  });

  it('freezeTicks baja de 1 en 1 hasta 0 y no pasa de ahí', () => {
    const state = stateWith();
    state.freezeTicks = 2;

    updateRules(state, []);
    expect(state.freezeTicks).toBe(1);
    updateRules(state, []);
    expect(state.freezeTicks).toBe(0);
    updateRules(state, []);
    expect(state.freezeTicks).toBe(0);
  });

  it('matar al jugador con una bala enemiga real aplica la regla de vidas', () => {
    const state = stateWith();
    const playerTank = state.tanks.find((t) => t.side === 'player')!;
    playerTank.shieldTicks = 0;
    // Bala enemiga apuntando al jugador desde arriba, justo encima.
    state.bullets.push({
      id: state.nextId++,
      ownerId: 999,
      ownerPlayer: -1,
      side: 'enemy',
      x: playerTank.x + 6,
      y: playerTank.y - 1,
      dir: 2, // Down
      speed: 2,
      breaksRock: false,
    });

    const events: SimEvent[] = [];
    for (let i = 0; i < 4; i++) events.push(...run(state, cmd(null), 1));

    expect(events.some((e) => e.type === 'playerKilled' && e.playerIndex === 0)).toBe(true);
    expect(state.players[0]!.lives).toBe(2);
    expect(state.players[0]!.weaponLevel).toBe(0);
  });
});

describe('reglas: puntuación y vida extra', () => {
  it('suma puntos por tipo al jugador que disparó y aumenta kills', () => {
    const state = stateWith();
    const player = state.players[0]!;
    const events: SimEvent[] = [
      { type: 'enemyKilled', kind: 'basic', byPlayer: 0 },
      { type: 'enemyKilled', kind: 'armored', byPlayer: 0 },
    ];

    updateRules(state, events);

    expect(player.score).toBe(SCORE_BY_KIND.basic + SCORE_BY_KIND.armored);
    expect(player.kills.basic).toBe(1);
    expect(player.kills.armored).toBe(1);
    expect(player.kills.fast).toBe(0);
  });

  it('da vida extra y emite extraLife al cruzar 20000 puntos', () => {
    const state = stateWith();
    const player = state.players[0]!;
    player.score = 19900;
    player.lives = 2;
    const events: SimEvent[] = [{ type: 'enemyKilled', kind: 'basic', byPlayer: 0 }];

    updateRules(state, events);

    expect(player.score).toBe(20000);
    expect(player.lives).toBe(3);
    expect(events).toContainEqual({ type: 'extraLife', playerIndex: 0 });
  });

  it('da vida extra al cruzar de golpe con enemigo de 400', () => {
    const state = stateWith();
    const player = state.players[0]!;
    player.score = 19800;
    player.lives = 1;
    const events: SimEvent[] = [{ type: 'enemyKilled', kind: 'armored', byPlayer: 0 }];

    updateRules(state, events);

    expect(player.score).toBe(20200);
    expect(player.lives).toBe(2);
    expect(events).toContainEqual({ type: 'extraLife', playerIndex: 0 });
  });
});

describe('reglas: victoria y derrota diferidas', () => {
  it('victoria solo con cola vacía, sin apariciones ni enemigos y tras 180 ticks', () => {
    const state = stateWith();
    state.spawnQueue = [];
    state.spawns = [];
    state.tanks = state.tanks.filter((t) => t.side !== 'enemy');

    const events1: SimEvent[] = [];
    updateRules(state, events1);
    expect(state.status).toBe('playing');
    expect(state.endTicks).toBe(END_TICKS - 1);
    expect(events1).not.toContainEqual({ type: 'stageClear' });

    // No gana antes de agotar la cuenta.
    const state2 = stateWith();
    state2.spawnQueue = [];
    state2.spawns = [];
    state2.tanks = state2.tanks.filter((t) => t.side !== 'enemy');
    run(state2, cmd(null), END_TICKS - 1);
    expect(state2.status).toBe('playing');

    const evs = run(state2, cmd(null), 1);
    expect(state2.status).toBe('won');
    expect(evs).toContainEqual({ type: 'stageClear' });
  });

  it('no hay victoria si quedan enemigos en cola, en aparición o vivos', () => {
    const base = () => {
      const s = stateWith();
      s.spawnQueue = [];
      s.spawns = [];
      s.tanks = s.tanks.filter((t) => t.side !== 'enemy');
      return s;
    };

    const s1 = base();
    s1.spawnQueue = ['basic'];
    updateRules(s1, []);
    expect(s1.endTicks).toBe(-1);

    const s2 = base();
    s2.spawns.push({ x: 0, y: 0, ticks: 10, kind: 'basic', carrier: false });
    updateRules(s2, []);
    expect(s2.endTicks).toBe(-1);

    const s3 = base();
    addTank(s3, 'enemy', 0, 0, { kind: 'basic' });
    updateRules(s3, []);
    expect(s3.endTicks).toBe(-1);
  });

  it('derrota por base con retardo de 180 ticks; status sigue playing durante el retardo', () => {
    const state = stateWith();
    state.spawnQueue = [];
    state.spawns = [];
    state.baseAlive = false;

    const events: SimEvent[] = [];
    updateRules(state, events);
    expect(state.status).toBe('playing');
    expect(state.gameOverTicks).toBe(GAME_OVER_TICKS - 1);

    run(state, cmd(null), GAME_OVER_TICKS - 2);
    expect(state.status).toBe('playing');

    const tail = run(state, cmd(null), 1);
    expect(state.status).toBe('lost');
    expect(tail).toContainEqual({ type: 'gameOver' });
  });

  it('derrota por vidas con retardo; status sigue playing durante el retardo', () => {
    const state = stateWith();
    state.spawnQueue = [];
    state.spawns = [];
    state.players[0]!.lives = 0;
    state.players[0]!.tankId = null;
    state.tanks = state.tanks.filter((t) => t.side !== 'player');

    updateRules(state, []);
    expect(state.status).toBe('playing');
    expect(state.gameOverTicks).toBe(GAME_OVER_TICKS - 1);

    run(state, cmd(null), GAME_OVER_TICKS - 1);
    expect(state.status).toBe('lost');
  });

  it('prioriza derrota sobre victoria si ambas se dan en el mismo tick', () => {
    const state = stateWith();
    state.spawnQueue = [];
    state.spawns = [];
    state.tanks = state.tanks.filter((t) => t.side !== 'enemy');
    state.baseAlive = false; // también derrota

    updateRules(state, []);
    expect(state.gameOverTicks).toBe(GAME_OVER_TICKS - 1);
    expect(state.endTicks).toBe(-1);

    run(state, cmd(null), GAME_OVER_TICKS - 1);
    expect(state.status).toBe('lost');
  });
});
