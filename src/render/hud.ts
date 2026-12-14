import type { GameState } from '../sim/types';
import { drawText } from './font';
import { FIELD_Y, HUD_X } from './layout';

/** Panel lateral: enemigos restantes, vidas y puntuación. */
export function drawHud(ctx: CanvasRenderingContext2D, state: GameState): void {
  const enemiesOnField = state.tanks.filter((t) => t.side === 'enemy').length;
  const remaining = state.spawnQueue.length + enemiesOnField;
  const player = state.players[0];

  drawText(ctx, 'ENEM', HUD_X, FIELD_Y, '#202020');
  drawText(ctx, String(remaining), HUD_X, FIELD_Y + 10, '#202020');
  drawText(ctx, 'VIDAS', HUD_X, FIELD_Y + 40, '#202020');
  drawText(ctx, String(player?.lives ?? 0), HUD_X, FIELD_Y + 50, '#202020');
  drawText(ctx, 'PTS', HUD_X, FIELD_Y + 80, '#202020');
  drawText(ctx, String(player?.score ?? 0), HUD_X, FIELD_Y + 90, '#202020');
}
