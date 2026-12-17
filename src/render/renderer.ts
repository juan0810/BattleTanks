import { BASE_CELL, CELL, FIELD_PX, GRID_SUBS, SUB, Terrain, type GameState, type SimEvent } from '../sim/types';
import { baseRingSubs } from '../sim/map';
import { drawHud, starFrame } from './hud';
import { FIELD_X, FIELD_Y, SCREEN_H, SCREEN_W } from './layout';
import type { Sprites } from './sprites';
import { enemyPaletteKey } from './tankLook';
import { TerrainCacheState } from './terrainCache';
import { fortifyShowsBrick, powerUpVisible, waterFrame } from './visuals';

/**
 * Dibuja el estado de la partida. Orden de capas:
 * terreno → base → estrellas de aparición → tanques → balas → arbustos (tapan a los tanques) → efectos → HUD.
 */
export class Renderer {
  private readonly terrainCache = new TerrainCacheState();
  private groundCanvas: HTMLCanvasElement | null = null;
  private bushCanvas: HTMLCanvasElement | null = null;
  private lastBushMap: GameState['map'] | null = null;

  constructor(private readonly sprites: Sprites) {}

  handle(events: readonly SimEvent[]): void {
    this.terrainCache.handle(events);
  }

  draw(ctx: CanvasRenderingContext2D, state: GameState): void {
    ctx.fillStyle = '#7c7c7c';
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    ctx.fillStyle = '#000000';
    ctx.fillRect(FIELD_X, FIELD_Y, FIELD_PX, FIELD_PX);

    this.ensureTerrainCanvases(state);
    if (this.groundCanvas) ctx.drawImage(this.groundCanvas, FIELD_X, FIELD_Y);
    this.drawWater(ctx, state);
    this.drawFortifyBlink(ctx, state);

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

    if (this.bushCanvas) ctx.drawImage(this.bushCanvas, FIELD_X, FIELD_Y);
    this.drawPowerUps(ctx, state);
    drawHud(ctx, state, this.sprites.enemyIcon);
  }

  private ensureTerrainCanvases(state: GameState): void {
    const sameBushMap = this.lastBushMap === state.map;
    if (!this.groundCanvas || !this.bushCanvas) {
      this.groundCanvas = this.createCanvas();
      this.bushCanvas = this.createCanvas();
      this.redrawGround(state);
      this.redrawBush(state);
      this.lastBushMap = state.map;
      return;
    }
    if (this.terrainCache.needsRedraw(state.map, state.fortifyTicks > 0)) this.redrawGround(state);
    if (!sameBushMap) {
      this.redrawBush(state);
      this.lastBushMap = state.map;
    }
  }

  private createCanvas(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = FIELD_PX;
    canvas.height = FIELD_PX;
    return canvas;
  }

  private redrawGround(state: GameState): void {
    if (!this.groundCanvas) return;
    const ctx = this.groundCanvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, FIELD_PX, FIELD_PX);
    const { tiles } = state.map;
    for (let sy = 0; sy < GRID_SUBS; sy++) {
      for (let sx = 0; sx < GRID_SUBS; sx++) {
        const terrain = tiles[sy * GRID_SUBS + sx] as Terrain;
        if (terrain !== Terrain.Brick && terrain !== Terrain.Rock && terrain !== Terrain.Ice) continue;
        const sprite = this.sprites.tiles[terrain];
        if (sprite) ctx.drawImage(sprite, sx * SUB, sy * SUB);
      }
    }
  }

  private redrawBush(state: GameState): void {
    if (!this.bushCanvas) return;
    const ctx = this.bushCanvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, FIELD_PX, FIELD_PX);
    const { tiles } = state.map;
    for (let sy = 0; sy < GRID_SUBS; sy++) {
      for (let sx = 0; sx < GRID_SUBS; sx++) {
        const terrain = tiles[sy * GRID_SUBS + sx] as Terrain;
        if (terrain !== Terrain.Bush) continue;
        const sprite = this.sprites.tiles[terrain];
        if (sprite) ctx.drawImage(sprite, sx * SUB, sy * SUB);
      }
    }
  }

  private drawWater(ctx: CanvasRenderingContext2D, state: GameState): void {
    const { tiles } = state.map;
    const frame = waterFrame(state.tick);
    for (let sy = 0; sy < GRID_SUBS; sy++) {
      for (let sx = 0; sx < GRID_SUBS; sx++) {
        if ((tiles[sy * GRID_SUBS + sx] as Terrain) !== Terrain.Water) continue;
        ctx.drawImage(this.sprites.water[frame], FIELD_X + sx * SUB, FIELD_Y + sy * SUB);
      }
    }
  }

  private drawFortifyBlink(ctx: CanvasRenderingContext2D, state: GameState): void {
    if (state.fortifyTicks <= 0 || !fortifyShowsBrick(state.fortifyTicks)) return;
    const brick = this.sprites.tiles[Terrain.Brick];
    if (!brick) return;
    for (const sub of baseRingSubs()) {
      if ((state.map.tiles[sub.y * GRID_SUBS + sub.x] as Terrain) !== Terrain.Rock) continue;
      ctx.drawImage(brick, FIELD_X + sub.x * SUB, FIELD_Y + sub.y * SUB);
    }
  }

  private drawPowerUps(ctx: CanvasRenderingContext2D, state: GameState): void {
    for (const powerUp of state.powerUps) {
      if (!powerUpVisible(powerUp.ttl)) continue;
      ctx.drawImage(this.sprites.powerUps[powerUp.kind], FIELD_X + powerUp.x, FIELD_Y + powerUp.y);
    }
  }
}
