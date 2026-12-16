import { blocksBullet, damageTile, getTile, isBaseRingSub } from './map';
import { spawnPowerUp } from './powerups';
import {
  BASE_CELL,
  CELL,
  DIR_DX,
  DIR_DY,
  FIELD_PX,
  type Bullet,
  type Dir,
  type GameState,
  type SimEvent,
} from './types';

export interface WeaponStats {
  speed: number;
  maxBullets: number;
  breaksRock: boolean;
}

/** Índice = nivel de arma (0..MAX_WEAPON_LEVEL). */
export const WEAPON_STATS: readonly WeaponStats[] = [
  { speed: 2, maxBullets: 1, breaksRock: false },
  { speed: 4, maxBullets: 1, breaksRock: false },
  { speed: 4, maxBullets: 2, breaksRock: false },
  { speed: 4, maxBullets: 2, breaksRock: true },
];

function outOfField(bullet: Bullet): boolean {
  return bullet.x < 0 || bullet.y < 0 || bullet.x + 4 > FIELD_PX || bullet.y + 4 > FIELD_PX;
}

function frontSubs(bullet: Bullet): [number, number, number, number] {
  const dir: Dir = bullet.dir;
  if (dir === 0 /* Up */) {
    const sy = Math.floor(bullet.y / 8);
    const sxMid = Math.floor((bullet.x + 2) / 8);
    return [sxMid - 1, sy, sxMid, sy];
  }
  if (dir === 2 /* Down */) {
    const sy = Math.floor((bullet.y + 3) / 8);
    const sxMid = Math.floor((bullet.x + 2) / 8);
    return [sxMid - 1, sy, sxMid, sy];
  }
  if (dir === 3 /* Left */) {
    const sx = Math.floor(bullet.x / 8);
    const syMid = Math.floor((bullet.y + 2) / 8);
    return [sx, syMid - 1, sx, syMid];
  }
  // Right
  const sx = Math.floor((bullet.x + 3) / 8);
  const syMid = Math.floor((bullet.y + 2) / 8);
  return [sx, syMid - 1, sx, syMid];
}

function overlaps(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
}

function sweptOverlaps(
  ax0: number,
  ay0: number,
  ax1: number,
  ay1: number,
  bx0: number,
  by0: number,
  bx1: number,
  by1: number,
): boolean {
  const aMinX = Math.min(ax0, ax1);
  const aMaxX = Math.max(ax0, ax1) + 4;
  const aMinY = Math.min(ay0, ay1);
  const aMaxY = Math.max(ay0, ay1) + 4;
  const bMinX = Math.min(bx0, bx1);
  const bMaxX = Math.max(bx0, bx1) + 4;
  const bMinY = Math.min(by0, by1);
  const bMaxY = Math.max(by0, by1) + 4;
  return aMinX < bMaxX && bMinX < aMaxX && aMinY < bMaxY && bMinY < aMaxY;
}

function resolveBulletClashes(state: GameState, starts: { x: number; y: number }[], removed: Set<number>): void {
  const toRemove: number[] = [];
  const bullets = state.bullets;
  for (let i = 0; i < bullets.length; i++) {
    if (removed.has(i)) continue;
    const a = bullets[i]!;
    const sa = starts[i]!;
    for (let j = i + 1; j < bullets.length; j++) {
      if (removed.has(j)) continue;
      const b = bullets[j]!;
      if (a.side === b.side) continue;
      const sb = starts[j]!;
      if (sweptOverlaps(sa.x, sa.y, a.x, a.y, sb.x, sb.y, b.x, b.y)) {
        toRemove.push(i, j);
      }
    }
  }
  for (const idx of toRemove) removed.add(idx);
}

/**
 * Avanza todas las balas y resuelve colisiones.
 * Hecho (T04-02): movimiento píxel a píxel, borde y terreno (ladrillo/roca/agua/arbustos/hielo).
 * Hecho (T04-03): impacto en base y tanques (escudo, hp, bajas, eventos).
 * Hecho (T04-04): bala contra bala de bando contrario (rectángulo barrido).
 */
export function updateBullets(state: GameState, events: SimEvent[]): void {
  const starts = state.bullets.map((b) => ({ x: b.x, y: b.y }));
  const removed = new Set<number>();

  for (let i = 0; i < state.bullets.length; i++) {
    const bullet = state.bullets[i]!;
    for (let stepPx = 0; stepPx < bullet.speed; stepPx++) {
      bullet.x += DIR_DX[bullet.dir];
      bullet.y += DIR_DY[bullet.dir];
      const cx = bullet.x + 2;
      const cy = bullet.y + 2;

      if (outOfField(bullet)) {
        removed.add(i);
        events.push({ type: 'rockHit', x: cx, y: cy });
        break;
      }

      const [sx1, sy1, sx2, sy2] = frontSubs(bullet);
      const t1 = getTile(state.map, sx1, sy1);
      const t2 = getTile(state.map, sx2, sy2);
      if (blocksBullet(t1) || blocksBullet(t2)) {
        const r1 = damageTile(state.map, sx1, sy1, bullet.breaksRock);
        const r2 = damageTile(state.map, sx2, sy2, bullet.breaksRock);
        if ((r1 === 'brick' && isBaseRingSub(sx1, sy1)) || (r2 === 'brick' && isBaseRingSub(sx2, sy2))) {
          state.baseBrickDamaged = true;
        }
        removed.add(i);
        if (r1 === 'brick' || r2 === 'brick') {
          events.push({ type: 'brickHit', x: cx, y: cy });
        } else {
          events.push({ type: 'rockHit', x: cx, y: cy });
        }
        break;
      }

      // T04-03: base y tanques
      const baseX = BASE_CELL.x * CELL;
      const baseY = BASE_CELL.y * CELL;
      if (overlaps(bullet.x, bullet.y, 4, 4, baseX, baseY, CELL, CELL)) {
        if (state.baseAlive) {
          state.baseAlive = false;
          events.push({ type: 'explosion', x: baseX + CELL / 2, y: baseY + CELL / 2, big: true });
          events.push({ type: 'baseDestroyed' });
        }
        removed.add(i);
        break;
      }

      let hitTank = false;
      for (let ti = 0; ti < state.tanks.length; ti++) {
        const tank = state.tanks[ti]!;
        if (tank.side === bullet.side) continue;
        if (!overlaps(bullet.x, bullet.y, 4, 4, tank.x, tank.y, CELL, CELL)) continue;
        hitTank = true;
        removed.add(i);
        if (tank.shieldTicks > 0) {
          break;
        }
        if (tank.side === 'enemy' && tank.carriesPowerUp) {
          tank.carriesPowerUp = false;
          spawnPowerUp(state, events);
        }
        tank.hp--;
        const tx = tank.x + CELL / 2;
        const ty = tank.y + CELL / 2;
        if (tank.hp > 0) {
          events.push({ type: 'explosion', x: tx, y: ty, big: false });
        } else {
          state.tanks.splice(ti, 1);
          events.push({ type: 'explosion', x: tx, y: ty, big: true });
          if (tank.side === 'enemy') {
            events.push({ type: 'enemyKilled', kind: tank.kind!, byPlayer: bullet.ownerPlayer });
          } else {
            events.push({ type: 'playerKilled', playerIndex: tank.playerIndex });
            const player = state.players[tank.playerIndex];
            if (player) player.tankId = null;
          }
        }
        break;
      }
      if (hitTank) break;
    }
  }

  resolveBulletClashes(state, starts, removed);

  if (removed.size > 0) {
    state.bullets = state.bullets.filter((_, i) => !removed.has(i));
  }
}
