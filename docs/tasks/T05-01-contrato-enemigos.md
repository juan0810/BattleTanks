# T05-01 — Contrato de enemigos: campos nuevos, `ENEMY_STATS` y punto fijo

> **Estado**: ✅ Hecha · **Fase**: [05 — Enemigos e IA](../phases/05-enemigos.md) · **Tipo**: contrato · **Tamaño**: S · **Issue**: —

## Objetivo

Existen los tipos y constantes de la fase 05, `spawnEnemy` crea un enemigo con las estadísticas de su tipo, los tanques se mueven con velocidad en punto fijo y los enemigos disparan con su propia bala. Todavía no aparecen solos ni piensan: eso es T05-02 y T05-03.

## Depende de

- —

## Contexto mínimo

- [Fase 05 → Velocidades](../phases/05-enemigos.md#velocidades-adr-0008) y [Estadísticas por tipo](../phases/05-enemigos.md#estadísticas-por-tipo-simenemiests-nuevo).
- [ADR-0008](../decisions/0008-velocidades-punto-fijo.md): acumulador `moveAcc` en 1/16 px.

## Archivos

**Crear o modificar**:
- `src/sim/types.ts`: campos nuevos de `Tank` y `GameState`, tipo `Spawn` y constantes.
- `src/sim/enemies.ts` (nuevo): `ENEMY_STATS` y `spawnEnemy`.
- `src/sim/tank.ts`: punto fijo en `moveTank`, `blocked`, `age`, `isAreaFree` y disparo enemigo en `tryFire`.
- `src/sim/world.ts`: inicializar los campos nuevos de `GameState` en `createState`.
- `tests/helpers.ts`: valores por defecto de los campos nuevos en `addTank`.
- `tests/enemies.test.ts` (nuevo).

**No tocar**: `bullet.ts`, `spawner.ts`, `ai.ts`, `rules.ts`, `render/`, los demás tests.

## Contrato

```ts
// sim/types.ts
export interface Tank {
  // …campos actuales sin cambios…
  /** Resto de movimiento en 1/16 px (ADR-0008). */
  moveAcc: number;
  /** Ticks hasta que la IA se replantee la dirección. Solo enemigos. */
  aiTicks: number;
  /** Ticks desde que nació. */
  age: number;
  /** En el último tick intentó avanzar un píxel y chocó. */
  blocked: boolean;
}

/** Aparición en curso (estrella parpadeante). Reserva su punto de aparición. */
export interface Spawn {
  x: number;
  y: number;
  /** Ticks que faltan para que nazca el tanque. */
  ticks: number;
  kind: EnemyKind;
  carrier: boolean;
}

export interface GameState {
  // …campos actuales sin cambios…
  spawns: Spawn[];
  /** Índice en ENEMY_SPAWN_ORDER del siguiente punto que se probará. */
  spawnPoint: number;
  /** Enemigos sacados ya de spawnQueue (apariciones incluidas). */
  enemiesSpawned: number;
}

export const SPAWN_ANIM_TICKS = 60;
export const SPAWN_INTERVAL = 190;
/** Índices de ENEMY_SPAWN_CELLS en orden de uso: centro → derecha → izquierda. */
export const ENEMY_SPAWN_ORDER = [1, 2, 0] as const;
/** Números (desde 1) de la oleada que llevan power-up. */
export const CARRIER_NUMBERS = [4, 11, 18] as const;
export const PLAYER_RESPAWN_TICKS = 60;

// sim/enemies.ts
export interface EnemyStats {
  /** Velocidad en 1/16 px por tick. */
  speed16: number;
  /** Velocidad de la bala en px/tick. */
  bulletSpeed: number;
  /** Dispara al azar con probabilidad 1/fireOneIn por tick. */
  fireOneIn: number;
  hp: number;
}

export const ENEMY_STATS: Record<EnemyKind, EnemyStats>;

/** Crea un enemigo en (x, y) mirando hacia abajo, lo añade a state.tanks y lo devuelve. */
export function spawnEnemy(state: GameState, kind: EnemyKind, x: number, y: number, carrier: boolean): Tank;

// sim/tank.ts
/** Velocidad del jugador en 1/16 px por tick (sustituye a PLAYER_SPEED). */
export const PLAYER_SPEED16 = 16;

/** ¿Está libre de tanques el cuadrado de 16×16 con esquina en (x, y)? No mira el terreno. */
export function isAreaFree(state: GameState, x: number, y: number): boolean;
```

Valores de `ENEMY_STATS` (tabla de la fase):

| Tipo | `speed16` | `bulletSpeed` | `fireOneIn` | `hp` |
| --- | --- | --- | --- | --- |
| `basic` | 8 | 2 | 64 | 1 |
| `fast` | 24 | 3 | 48 | 1 |
| `rapid` | 12 | 4 | 24 | 1 |
| `armored` | 10 | 3 | 40 | 4 |

`spawnEnemy` crea: `id = state.nextId++`, `side: 'enemy'`, `playerIndex: -1`, `dir: Dir.Down`, `hp` de la tabla, `carriesPowerUp: carrier`, y el resto de campos numéricos a 0 y `blocked: false`.

## Pasos

1. **Tipos y constantes** como en el contrato. `createState` inicializa `spawns: []`, `spawnPoint: 0` y `enemiesSpawned: 0`. `spawnPlayerTank` y `addTank` ponen `moveAcc`, `aiTicks` y `age` a 0, y `blocked` a `false`.
2. **Punto fijo** en `tank.ts`:
   - `speedOf` pasa a devolver `speed16`: `PLAYER_SPEED16` para el jugador y `ENEMY_STATS[kind].speed16` para el enemigo.
   - `moveTank`: `moveAcc += speed16`; avanza `moveAcc >> 4` píxeles, uno a uno con `canOccupy`, y deja `moveAcc &= 15`.
   - Si un píxel choca: `moveAcc = 0` y `blocked = true`. Si no choca ninguno, `blocked = false`. Si en el tick no se intenta mover, `blocked = false`.
   - `turnTank` pone `moveAcc = 0`.
   - Borra `PLAYER_SPEED`.
3. `updateTank` hace `age++` al principio de cada llamada.
4. `isAreaFree`: ningún tanque de `state.tanks` solapa el cuadrado. Usa el `overlaps` que ya hay.
5. `tryFire`: para un enemigo (`side === 'enemy'`), las estadísticas del arma son `{ speed: ENEMY_STATS[kind].bulletSpeed, maxBullets: 1, breaksRock: false }`. Para el jugador, `WEAPON_STATS[weaponLevel]`, como hasta ahora.

## Criterios de aceptación

- [x] Los tests de `tank.test.ts`, `bullet.test.ts` y `sim.test.ts` pasan sin cambiar sus `expect`.
- [x] Todas las posiciones siguen siendo enteras.
- [x] `src/sim/` no importa nada de fuera de `sim/` y `core/`.

## Tests obligatorios

`tests/enemies.test.ts`:
- `spawnEnemy(state, 'armored', …)` crea un tanque con `hp: 4`, `dir: Dir.Down`, `side: 'enemy'` y el `carriesPowerUp` pedido, con id `state.nextId` anterior;
- en campo abierto y moviéndose en línea recta: un `basic` avanza 80 px en 160 ticks, un `fast` 24 px en 16 ticks y un `armored` 100 px en 160 ticks. Usa `updateTank` directamente con un `InputCmd` fijo;
- girar pone `moveAcc` a 0;
- chocar contra ladrillo deja `blocked === true`, y avanzar libre lo deja en `false`;
- un `rapid` dispara una bala de `speed` 4, y no puede tener 2 balas vivas a la vez;
- `isAreaFree` es `false` si un tanque solapa aunque sea 1 px, y `true` si no.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Registro de cambios

- 2026-12-15 — Ficha creada.
- 2026-12-15 — Contrato de enemigos implementado (campos, ENEMY_STATS/spawnEnemy, punto fijo, disparo enemigo).
