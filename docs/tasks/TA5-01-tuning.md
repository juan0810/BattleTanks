# TA5-01 — Constantes de equilibrio en `src/config/tuning.ts`

> **Estado**: ✅ Hecha · **Mejora**: [A5 — Registros y tuning](../backlog/A5-registros-tuning.md) · **Tipo**: contrato · **Tamaño**: S · **Issue**: —

## Objetivo

Reunir en `src/config/tuning.ts` todas las constantes de equilibrio y la fórmula del intervalo de aparición, sin cambiar su valor ni el comportamiento.

## Depende de

- —.

## Contexto mínimo

- [A5 — Diseño](../backlog/A5-registros-tuning.md#diseño) y [ADR-0011](../decisions/0011-registros-y-tuning.md).
- Hoy las constantes están repartidas en `src/sim/types.ts`, `src/sim/tank.ts`, `src/sim/ai.ts`, `src/sim/powerups.ts`, `src/sim/rules.ts` y `src/sim/spawner.ts`.

## Archivos

**Crear**:

- `src/config/tuning.ts`: constantes y `spawnIntervalFor()`.
- `tests/tuning.test.ts`: tests nuevos.

**Modificar**:

- `src/sim/types.ts`: quitar las constantes movidas (solo se quedan geometría, `TICK_RATE`, tipos, puntos de aparición y `BASE_CELL`).
- `src/sim/tank.ts`: importar `FIRE_COOLDOWN`, `SPAWN_SHIELD_TICKS`, `PLAYER_SPEED16` e `ICE_SLIDE_TICKS` desde `../config/tuning`.
- `src/sim/ai.ts`: importar `HUNT_AFTER_TICKS`, `ASSAULT_AFTER_TICKS`, `AI_MIN_TICKS` y `AI_MAX_TICKS` desde `../config/tuning`.
- `src/sim/powerups.ts`: importar `POWER_UP_TTL`, `SHIELD_POWERUP_TICKS`, `FREEZE_POWERUP_TICKS`, `FORTIFY_POWERUP_TICKS` y `MAX_WEAPON_LEVEL` desde `../config/tuning`.
- `src/sim/rules.ts`: importar `POWER_UP_SCORE`, `PLAYER_RESPAWN_TICKS`, `END_TICKS`, `GAME_OVER_TICKS` y `EXTRA_LIFE_EVERY` desde `../config/tuning`.
- `src/sim/spawner.ts`: importar las constantes de oleada; usar `spawnIntervalFor(state.levelIndex)` en lugar de `Math.max(90, 190 - 8 * state.levelIndex)`.
- `src/campaign.ts`: importar `START_LIVES` desde `./config/tuning`.
- Tests que importen constantes movidas: `tests/ai.test.ts`, `tests/bullet.test.ts`, `tests/campaign.test.ts`, `tests/game.test.ts`, `tests/helpers.ts`, `tests/powerups.test.ts`, `tests/rules.test.ts`, `tests/sim.test.ts`, `tests/spawner.test.ts`, `tests/tank.test.ts` (solo cambiar el import).

**No tocar**: cualquier otro archivo. En particular, no cambiar valores, tablas (`ENEMY_STATS`, `WEAPON_STATS`, `SCORE_BY_KIND`) ni la firma de `createState` y `step`.

## Contrato

`src/config/tuning.ts` (sin imports y sin estado):

```ts
export const FIRE_COOLDOWN = 8;
export const PLAYER_SPEED16 = 16;
export const SPAWN_SHIELD_TICKS = 180;
export const ICE_SLIDE_TICKS = 24;

export const START_LIVES = 3;
export const MAX_WEAPON_LEVEL = 3;
export const EXTRA_LIFE_EVERY = 20000;
export const POWER_UP_SCORE = 500;

export const MAX_ENEMIES_ON_FIELD = 4;
export const ENEMIES_PER_LEVEL = 20;
export const SPAWN_ANIM_TICKS = 60;
export const SPAWN_INTERVAL = 190;
export const SPAWN_INTERVAL_STEP = 8;
export const SPAWN_INTERVAL_MIN = 90;
export const CARRIER_NUMBERS = [4, 11, 18] as const;

export const PLAYER_RESPAWN_TICKS = 60;
export const END_TICKS = 180;
export const GAME_OVER_TICKS = 180;

export const HUNT_AFTER_TICKS = 8 * 60;
export const ASSAULT_AFTER_TICKS = 20 * 60;
export const AI_MIN_TICKS = 32;
export const AI_MAX_TICKS = 96;

export const POWER_UP_TTL = 1200;
export const SHIELD_POWERUP_TICKS = 600;
export const FREEZE_POWERUP_TICKS = 600;
export const FORTIFY_POWERUP_TICKS = 1200;

/** Ticks entre apariciones de enemigo según el índice de nivel (mínimo SPAWN_INTERVAL_MIN). */
export function spawnIntervalFor(levelIndex: number): number;
```

`spawnIntervalFor(levelIndex)` devuelve `Math.max(SPAWN_INTERVAL_MIN, SPAWN_INTERVAL - SPAWN_INTERVAL_STEP * levelIndex)`.

## Pasos

1. Crear `src/config/tuning.ts` con el contrato.
2. Mover las constantes desde los módulos de `sim/` y borrarlas de su ubicación original.
3. Sustituir la fórmula de `src/sim/spawner.ts` por `spawnIntervalFor(state.levelIndex)`.
4. Actualizar los imports de `src/` y de los tests listados.
5. Escribir `tests/tuning.test.ts`.

## Criterios de aceptación

- [x] `src/config/tuning.ts` existe con todas las constantes y la función del contrato.
- [x] Ningún módulo de `src/sim/` declara las constantes movidas.
- [x] `spawnIntervalFor(0)` es 190, `spawnIntervalFor(10)` es 110 y `spawnIntervalFor(100)` es 90.
- [x] Todos los tests existentes pasan sin cambios de comportamiento.
- [x] `src/sim/` sigue sin importar `render/`, `audio/`, `input/`, `scenes/` ni `editor/`.

## Tests obligatorios

`tests/tuning.test.ts`:

- `spawnIntervalFor(0)` devuelve `SPAWN_INTERVAL`.
- `spawnIntervalFor(10)` devuelve `SPAWN_INTERVAL - 10 * SPAWN_INTERVAL_STEP`.
- `spawnIntervalFor(100)` devuelve `SPAWN_INTERVAL_MIN`.
- `CARRIER_NUMBERS` conserva `[4, 11, 18]`.

Los tests existentes de `tests/spawner.test.ts` deben seguir pasando sin cambiar sus expectativas.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-18 — Ficha creada.
- 2026-12-18 — Constantes movidas a `src/config/tuning.ts`; imports actualizados y tests de `spawnIntervalFor()` añadidos.
