import { START_LIVES } from './config/tuning';
import type { LevelData } from './levels/format';
import type { GameState, PlayerSeed } from './sim/types';

export interface Campaign {
  /** Índice de nivel en la campaña (crece sin volver a 0 al completar la lista). */
  levelIndex: number;
  /** Semillas de jugador para el siguiente nivel. */
  players: PlayerSeed[];
  hiScore: number;
}

/** Campaña inicial: nivel 0, 1 jugador con vidas/puntos/arma por defecto. */
export function createCampaign(hiScore: number, playerCount = 1): Campaign {
  return {
    levelIndex: 0,
    players: Array.from({ length: playerCount }, () => ({
      lives: START_LIVES,
      score: 0,
      weaponLevel: 0,
    })),
    hiScore,
  };
}

/** Nivel real a jugar (la lista se recorre en bucle). */
export function campaignLevel(campaign: Campaign, levels: readonly LevelData[]): LevelData {
  const level = levels[campaign.levelIndex % levels.length];
  if (!level) throw new Error('La campaña necesita al menos un nivel');
  return level;
}

/** Semillas para pasar a createState al iniciar/reintentar un nivel. */
export function campaignSeeds(campaign: Campaign): PlayerSeed[] {
  return campaign.players.map((p) => ({ lives: p.lives, score: p.score, weaponLevel: p.weaponLevel }));
}

/** Avanza tras ganar el nivel: conserva vidas/puntos/arma y suma +1000 por jugador si baseBrickDamaged es false. */
export function campaignAfterWin(campaign: Campaign, state: GameState): Campaign {
  const bonus = state.baseBrickDamaged ? 0 : 1000;
  return {
    levelIndex: campaign.levelIndex + 1,
    players: state.players.map((p) => ({
      lives: p.lives,
      score: p.score + bonus,
      weaponLevel: p.weaponLevel,
    })),
    hiScore: campaign.hiScore,
  };
}

/** Reinicia tras game over: vuelve al nivel 0 con jugadores nuevos y conserva hiScore. */
export function campaignAfterLoss(campaign: Campaign): Campaign {
  return createCampaign(campaign.hiScore, campaign.players.length);
}

/** Actualiza hiScore con la puntuación máxima de los jugadores del estado. */
export function campaignWithHiScore(campaign: Campaign, state: GameState): Campaign {
  const maxScore = state.players.reduce((max, p) => Math.max(max, p.score), campaign.hiScore);
  return { ...campaign, hiScore: maxScore };
}
