import { describe, expect, it } from 'vitest';
import {
  campaignAfterLoss,
  campaignAfterWin,
  campaignLevel,
  campaignSeeds,
  campaignWithHiScore,
  createCampaign,
} from '../src/campaign';
import { levelFromCells } from '../src/levels/format';
import { START_LIVES } from '../src/config/tuning';
import { createState } from '../src/sim/world';

function makeLevels() {
  const rows = Array.from({ length: 13 }, () => '.............');
  return [levelFromCells('L1', rows, ['basic']), levelFromCells('L2', rows, ['fast'])] as const;
}

function makeState(overrides?: { score?: number; weaponLevel?: number; lives?: number; baseBrickDamaged?: boolean }) {
  const level = makeLevels()[0];
  const state = createState(level, 1, [
    { lives: overrides?.lives ?? START_LIVES, score: overrides?.score ?? 0, weaponLevel: overrides?.weaponLevel ?? 0 },
  ]);
  state.baseBrickDamaged = overrides?.baseBrickDamaged ?? false;
  // Simular bajas en el nivel actual (no deben pasar de nivel).
  state.players[0]!.kills.basic = 3;
  return state;
}

describe('campaña', () => {
  it('campaña inicial (nivel 0, 1 jugador, valores por defecto)', () => {
    const c = createCampaign(1200);
    expect(c.levelIndex).toBe(0);
    expect(c.hiScore).toBe(1200);
    expect(c.players).toEqual([{ lives: START_LIVES, score: 0, weaponLevel: 0 }]);
    expect(campaignSeeds(c)).toEqual([{ lives: START_LIVES, score: 0, weaponLevel: 0 }]);
  });

  it('avanzar tras ganar conserva vidas/puntos/arma y aplica bonificación de 1000 si baseBrickDamaged es false', () => {
    const c = createCampaign(0);
    const state = makeState({ score: 500, weaponLevel: 2, lives: 2, baseBrickDamaged: false });
    const next = campaignAfterWin(c, state);
    expect(next.levelIndex).toBe(1);
    expect(next.players).toEqual([{ lives: 2, score: 1500, weaponLevel: 2 }]);
    expect(next.hiScore).toBe(0);
    // no muta la campaña original
    expect(c.levelIndex).toBe(0);
  });

  it('no aplica bonificación si baseBrickDamaged es true', () => {
    const c = createCampaign(0);
    const state = makeState({ score: 500, weaponLevel: 1, lives: 1, baseBrickDamaged: true });
    const next = campaignAfterWin(c, state);
    expect(next.players[0]!.score).toBe(500);
  });

  it('tras perder vuelve a nivel 0 con estado limpio pero conserva hiScore', () => {
    const c = {
      levelIndex: 5,
      players: [{ lives: 1, score: 4200, weaponLevel: 3 }],
      hiScore: 9000,
    };
    const next = campaignAfterLoss(c);
    expect(next.levelIndex).toBe(0);
    expect(next.players).toEqual([{ lives: START_LIVES, score: 0, weaponLevel: 0 }]);
    expect(next.hiScore).toBe(9000);
  });

  it('campaignLevel vuelve al primero al pasar el final (levelIndex creciente)', () => {
    const levels = makeLevels();
    expect(campaignLevel({ levelIndex: 0, players: [], hiScore: 0 }, levels).name).toBe('L1');
    expect(campaignLevel({ levelIndex: 1, players: [], hiScore: 0 }, levels).name).toBe('L2');
    expect(campaignLevel({ levelIndex: 2, players: [], hiScore: 0 }, levels).name).toBe('L1');
    expect(campaignLevel({ levelIndex: 5, players: [], hiScore: 0 }, levels).name).toBe('L2');
  });

  it('campaignWithHiScore toma el máximo entre hiScore actual y score de jugadores', () => {
    const level = makeLevels()[0];
    const state = createState(level, 1, [
      { lives: 1, score: 3000, weaponLevel: 0 },
      { lives: 1, score: 5000, weaponLevel: 0 },
    ]);
    const c = { levelIndex: 0, players: [], hiScore: 4000 };
    expect(campaignWithHiScore(c, state).hiScore).toBe(5000);
    const c2 = { levelIndex: 0, players: [], hiScore: 9000 };
    expect(campaignWithHiScore(c2, state).hiScore).toBe(9000);
  });
});
