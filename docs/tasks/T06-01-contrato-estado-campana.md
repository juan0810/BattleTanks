# T06-01 — Contrato de fase 06: estado, PlayerSeed y createState

> **Estado**: ✅ Hecha · **Fase**: [06 — Reglas y flujo de partida](../phases/06-reglas-flujo.md) · **Tipo**: contrato · **Tamaño**: S · **Issue**: —

## Objetivo

Existen los tipos y campos de la fase 06 y `createState` recibe semillas de jugador y el índice de nivel; el juego compila y los tests existentes siguen en verde con la nueva firma.

## Depende de

- —

## Contexto mínimo

- [Fase 06](../phases/06-reglas-flujo.md), sobre todo “Reglas” y “Campaña”.
- [AGENTS.md](../../AGENTS.md): `sim/` determinista, sin tocar archivos fuera de la lista.

## Archivos

**Crear o modificar**:
- `src/sim/types.ts`: `PlayerSeed`, campos nuevos de `PlayerState`/`GameState`, evento `extraLife`, constantes de retardo.
- `src/sim/world.ts`: nueva firma de `createState` e inicialización de los campos nuevos.
- `src/sim/spawner.ts`: intervalo según `state.levelIndex`.
- `tests/helpers.ts`: adaptar a la nueva firma.
- `src/scenes/gameScene.ts`: adaptación mecánica a la nueva firma.
- `tests/sim.test.ts`: adaptación mecánica a la nueva firma.
- `tests/game.test.ts`: adaptación mecánica a la nueva firma.
- `tests/tank.test.ts`: adaptación mecánica a la nueva firma.
- `tests/bullet.test.ts`: adaptación mecánica a la nueva firma (`kills` en el `PlayerState` literal).

**No tocar**: `rules.ts`, `bullet.ts`, `render/`, `audio/`, `campaign.ts` (no existe aún), el resto de tests.

## Contrato

```ts
// sim/types.ts
export interface PlayerSeed {
  lives: number;
  score: number;
  weaponLevel: number;
}

export interface PlayerState {
  lives: number;
  score: number;
  weaponLevel: number;
  tankId: number | null;
  respawnTicks: number;
  /** Bajas por tipo en el nivel actual (para el recuento). No pasa de nivel. */
  kills: Record<EnemyKind, number>;
}

export interface GameState {
  // ...campos actuales...
  /** Índice de nivel dentro de la campaña (0 = primer nivel). */
  levelIndex: number;
  /** Cuenta atrás de victoria; -1 = inactivo. */
  endTicks: number;
  /** Cuenta atrás de derrota; -1 = inactivo. */
  gameOverTicks: number;
  /** Se pone a true si se destruye cualquier ladrillo del anillo de la base. */
  baseBrickDamaged: boolean;
}

export type SimEvent =
  // ...eventos actuales...
  | { type: 'extraLife'; playerIndex: number };

export const END_TICKS = 180;
export const GAME_OVER_TICKS = 180;
export const EXTRA_LIFE_EVERY = 20000;
```

```ts
// sim/world.ts
export function createState(
  level: LevelData,
  seed: number,
  seeds: PlayerSeed[],
  levelIndex = 0,
): GameState;
```

- `createState` inicializa `kills` a `{ basic:0, fast:0, rapid:0, armored:0 }` para cada jugador, `endTicks = -1`, `gameOverTicks = -1`, `baseBrickDamaged = false`, `levelIndex` con el parámetro.
- Cada jugador nace con `lives/score/weaponLevel` tomados de su `seed`; `tankId`/`respawnTicks` como hoy.
- `spawnPlayerTank` sigue funcionando (usa `player.weaponLevel`).
- No cambia el comportamiento de victoria/derrota: eso lo hace T06-02.

```ts
// sim/spawner.ts
```
- El intervalo entre apariciones pasa a `Math.max(90, 190 - 8 * state.levelIndex)` en lugar de la constante fija `SPAWN_INTERVAL`. La constante `SPAWN_INTERVAL` puede quedarse en `types.ts` (no usada) o eliminarse si no la usa nadie; preferir dejar de usarla en el spawner y no borrar exportaciones ajenas.
- El primer enemigo sigue apareciendo en el tick 1.

## Pasos

1. Añade tipos/campos/constantes/evento en `sim/types.ts`.
2. Cambia `createState` en `sim/world.ts` a la nueva firma e inicializa los campos nuevos.
3. En `sim/spawner.ts`, calcula el intervalo con `state.levelIndex`.
4. Adapta `tests/helpers.ts`: `stateWith` y cualquier helper que llame a `createState` deben usar la nueva firma (por defecto 1 jugador con `{ lives: START_LIVES, score: 0, weaponLevel: 0 }`, `levelIndex 0`).
5. Adapta mecánicamente `src/scenes/gameScene.ts` y los tests listados para que compilen con la nueva firma (sin cambiar su intención).
6. Ejecuta la verificación completa.

## Criterios de aceptación

- [x] `createState(level, seed, [{lives:3,score:100,weaponLevel:2}], 4)` crea un estado con `levelIndex 4`, score 100, weaponLevel 2, kills en cero y retardos inactivos.
- [x] El spawner usa `Math.max(90, 190 - 8 * state.levelIndex)`.
- [x] Los tests existentes pasan sin cambiar su semántica (solo adaptación mecánica de firma).
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

`tests/sim.test.ts` (actualizar/añadir):
- `createState` con `PlayerSeed` conserva vidas, puntos y arma y pone `levelIndex`, `kills` en cero, `endTicks/gameOverTicks` en -1, `baseBrickDamaged` en false.
- El intervalo de aparición usa `levelIndex` (con `levelIndex` alto, el intervalo efectivo es menor; comprobar con un estado de levelIndex 10 que aparecen antes que con levelIndex 0 en las mismas condiciones).

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Notas

- No implementes puntuación, retardos ni game over aquí: solo el contrato y la adaptación mecánica.
- `bullet.ts` y `rules.ts` se actualizan en T06-02.

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- **No edites otros documentos** (fases, tableros, README).

## Registro de cambios

- 2026-12-15 — Ficha creada.
- 2026-12-16 — Autorizada adaptación mecánica de `tests/bullet.test.ts`; verificación completa en verde.
