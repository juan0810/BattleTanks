import { CARRIER_NUMBERS, MAX_ENEMIES_ON_FIELD, SPAWN_ANIM_TICKS, spawnIntervalFor } from '../config/tuning';
import { spawnEnemy } from './enemies';
import { cellToPx } from './map';
import { isAreaFree } from './tank';
import { ENEMY_SPAWN_CELLS, ENEMY_SPAWN_ORDER, type GameState, type SimEvent, type Spawn } from './types';

/**
 * Saca enemigos de `spawnQueue` y los coloca en el campo.
 * Contrato:
 *  - como mucho MAX_ENEMIES_ON_FIELD enemigos vivos + apariciones a la vez;
 *  - rota entre ENEMY_SPAWN_CELLS (centro → derecha → izquierda) y espera si el punto está ocupado;
 *  - intervalo entre apariciones controlado por `spawnTicks`;
 *  - los números de oleada de CARRIER_NUMBERS salen con `carriesPowerUp`.
 * No usa el RNG ni emite eventos.
 */
export function updateSpawner(state: GameState, _events: SimEvent[]): void {
  // 1. Avanzar las apariciones en curso.
  const remaining: Spawn[] = [];
  for (const spawn of state.spawns) {
    if (spawn.ticks > 0) spawn.ticks--;
    if (spawn.ticks === 0 && isAreaFree(state, spawn.x, spawn.y)) {
      spawnEnemy(state, spawn.kind, spawn.x, spawn.y, spawn.carrier);
    } else if (spawn.ticks === 0) {
      remaining.push(spawn);
    } else {
      remaining.push(spawn);
    }
  }
  state.spawns = remaining;

  // 2. Cuenta atrás del intervalo.
  if (state.spawnTicks > 0) state.spawnTicks--;

  // 3. Nueva aparición solo si toca y hay hueco.
  const enemiesAlive = state.tanks.filter((t) => t.side === 'enemy').length;
  if (state.spawnTicks !== 0) return;
  if (state.spawnQueue.length === 0) return;
  if (enemiesAlive + state.spawns.length >= MAX_ENEMIES_ON_FIELD) return;

  // 4. Elegir punto: probar hasta 3 desde el siguiente en el orden.
  for (let i = 0; i < ENEMY_SPAWN_ORDER.length; i++) {
    const orderIdx = (state.spawnPoint + i) % ENEMY_SPAWN_ORDER.length;
    const cellIndex = ENEMY_SPAWN_ORDER[orderIdx];
    const cell = ENEMY_SPAWN_CELLS[cellIndex];
    if (!cell) continue;
    const x = cellToPx(cell.x);
    const y = cellToPx(cell.y);
    const occupiedBySpawn = state.spawns.some((s) => s.x === x && s.y === y);
    if (!isAreaFree(state, x, y) || occupiedBySpawn) continue;

    const kind = state.spawnQueue.shift();
    if (!kind) return;
    state.enemiesSpawned++;
    state.spawns.push({
      x,
      y,
      ticks: SPAWN_ANIM_TICKS,
      kind,
      carrier: CARRIER_NUMBERS.some((n) => n === state.enemiesSpawned),
    });
    state.spawnPoint = (orderIdx + 1) % ENEMY_SPAWN_ORDER.length;
    state.spawnTicks = spawnIntervalFor(state.levelIndex);
    return;
  }
}
