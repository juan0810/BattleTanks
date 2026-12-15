import { describe, expect, it } from 'vitest';
import { updateRules } from '../src/sim/rules';
import { addTank, cmd, run, stateWith } from './helpers';
import { PLAYER_RESPAWN_TICKS, type SimEvent } from '../src/sim/types';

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

  it('tras la tercera muerte no reaparece y la partida se pierde', () => {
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

    run(state, cmd(null), PLAYER_RESPAWN_TICKS + 5);
    expect(player.tankId).toBeNull();
    expect(state.tanks.some((t) => t.side === 'player')).toBe(false);
    expect(state.status).toBe('lost');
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
