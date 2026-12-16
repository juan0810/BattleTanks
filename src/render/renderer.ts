import { BASE_CELL, CELL, FIELD_PX, GRID_SUBS, SUB, Terrain, type GameState } from '../sim/types';
import { isBaseRingSub } from '../sim/map';
import { drawHud, starFrame } from './hud';
import { FIELD_X, FIELD_Y, SCREEN_H, SCREEN_W } from './layout';
import type { Sprites } from './sprites';
import { enemyPaletteKey } from './tankLook';
import { fortifyShowsBrick, powerUpVisible, waterFrame } from './visuals';

/**
 * Dibuja el estado de la partida. Orden de capas:
 * terreno → base → estrellas de aparición → tanques → balas → arbustos (tapan a los tanques) → efectos → HUD.
 */
export class Renderer {
  constructor(private readonly sprites: Sprites) {}

  draw(ctx: CanvasRenderingContext2D, state: GameState): void {
    ctx.fillStyle = '#7c7c7c';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    ctx.fillStyle = '#000000';
    ctx.fillRect(FIELD_X, FIELD_Y, FIELD_PX, FIELD_PX);

    this.drawTerrain(ctx, state, false);
    const baseSprite = state.baseAlive ? this.sprites.base : this.sprites.baseDestroyed;
    ctx.drawImage(baseSprite, FIELD_X + BASE_CELL.x * CELL, FIELD_Y + BASE_CELL.y * CELL);

    for (const spawn of state.spawns) {
      const star = this.sprites.spawnStar[starFrame(spawn.ticks)];
      if (star) ctx.drawImage(star, FIELD_X + spawn.x, FIELD_Y + spawn.y);
    }

    for (const tank of state.tanks) {
      const frame = (tank.moveTicks >> 2) & 1;
      const sprite =
        tank.side === 'player'
          ? this.sprites.tanks[tank.dir]?.[frame]
          : tank.kind
            ? this.sprites.enemies[tank.kind][enemyPaletteKey(tank, state.tick)][tank.dir]?.[frame]
            : undefined;
      const x = FIELD_X + tank.x;
      const y = FIELD_Y + tank.y;
      if (sprite) ctx.drawImage(sprite, x, y);
      // Escudo: contorno parpadeante.
      if (tank.shieldTicks > 0 && (state.tick >> 2) % 2 === 0) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - 0.5, y - 0.5, CELL + 1, CELL + 1);
      }
    }
    for (const b of state.bullets) {
      ctx.drawImage(this.sprites.bullets[b.dir], FIELD_X + b.x, FIELD_Y + b.y);
    }

    this.drawTerrain(ctx, state, true);
    this.drawPowerUps(ctx, state);
    drawHud(ctx, state, this.sprites.enemyIcon);
  }

  /** Dibuja el terreno; los arbustos van en una pasada aparte, por encima de los tanques. */
  private drawTerrain(ctx: CanvasRenderingContext2D, state: GameState, bushPass: boolean): void {
    const { tiles } = state.map;
    for (let sy = 0; sy < GRID_SUBS; sy++) {
      for (let sx = 0; sx < GRID_SUBS; sx++) {
        const terrain = tiles[sy * GRID_SUBS + sx] as Terrain;
        if (terrain === Terrain.Empty || (terrain === Terrain.Bush) !== bushPass) continue;
        const sprite = this.terrainSprite(state, terrain, sx, sy);
        if (sprite) ctx.drawImage(sprite, FIELD_X + sx * SUB, FIELD_Y + sy * SUB);
      }
    }
  }

  private terrainSprite(state: GameState, terrain: Terrain, sx: number, sy: number): CanvasImageSource | undefined {
    if (terrain === Terrain.Water) return this.sprites.water[waterFrame(state.tick)];
    if (terrain === Terrain.Rock && isBaseRingSub(sx, sy) && fortifyShowsBrick(state.fortifyTicks)) {
      return this.sprites.tiles[Terrain.Brick];
    }
    return this.sprites.tiles[terrain];
  }

  private drawPowerUps(ctx: CanvasRenderingContext2D, state: GameState): void {
    for (const powerUp of state.powerUps) {
      if (!powerUpVisible(powerUp.ttl)) continue;
      ctx.drawImage(this.sprites.powerUps[powerUp.kind], FIELD_X + powerUp.x, FIELD_Y + powerUp.y);
    }
  }
}
