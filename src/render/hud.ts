import type { GameState } from '../sim/types';
import { drawText } from './font';
import { FIELD_Y, HUD_X } from './layout';

/** Fotograma de la estrella (0..3) para una aparición a la que le quedan `ticks`: secuencia 0,1,2,3,2,1 cada 4 ticks. */
export function starFrame(ticks: number): number {
  return [0, 1, 2, 3, 2, 1][(ticks >> 2) % 6] ?? 0;
}

/** Iconos de enemigo que se dibujan: uno por cada enemigo de `spawnQueue`. */
export function pendingEnemyIcons(state: GameState): number {
  return state.spawnQueue.length;
}

/** Vidas de reserva del jugador `i`: max(lives − 1, 0), o 0 si no existe. */
export function reserveLives(state: GameState, i: number): number {
  const player = state.players[i];
  return Math.max((player?.lives ?? 0) - 1, 0);
}

/** Panel lateral: enemigos restantes, vidas y puntuación. */
export function drawHud(ctx: CanvasRenderingContext2D, state: GameState, enemyIcon?: CanvasImageSource): void {
  const remaining = pendingEnemyIcons(state);
  for (let i = 0; i < remaining; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = HUD_X + col * 8;
    const y = FIELD_Y + row * 8;
    if (enemyIcon) {
      ctx.drawImage(enemyIcon, x, y);
    } else {
      ctx.fillStyle = '#202020';
      ctx.fillRect(x, y, 7, 7);
    }
  }

  const player = state.players[0];
  drawText(ctx, 'VIDAS', HUD_X, FIELD_Y + 88, '#202020');
  drawText(ctx, String(reserveLives(state, 0)), HUD_X, FIELD_Y + 98, '#202020');
  drawText(ctx, 'PTS', HUD_X, FIELD_Y + 128, '#202020');
  drawText(ctx, String(player?.score ?? 0), HUD_X, FIELD_Y + 138, '#202020');
}
