# A5 — Registros y tuning

> **Estado**: ✅ Hecho · **Tipo**: prerrequisito técnico · **Depende de**: — · **Última revisión**: 2026-12-18

## Objetivo

Sacar de los módulos centrales las constantes de equilibrio y las decisiones por tipo (terreno, power-up, evento de audio y opciones del título) para que añadir o ajustar contenido no obligue a editar varios `switch` ni archivos compartidos.

## Alcance

**Dentro**:

- `src/config/tuning.ts` con las constantes de equilibrio y `spawnIntervalFor()`.
- `TERRAIN_RULES` en `src/sim/map.ts`.
- `POWER_UP_EFFECTS` en `src/sim/powerups.ts`.
- `EVENT_SFX` en `src/audio/audioBus.ts`.
- `buildTitleMenu()` en `src/scenes/titleMenu.ts`.
- Decisión registrada en [ADR-0011](../decisions/0011-registros-y-tuning.md).

**Fuera**:

- Mover las tablas de contenido (`ENEMY_STATS`, `WEAPON_STATS`, `SCORE_BY_KIND`): ya son registros y se quedan en sus módulos.
- Cambiar cualquier valor de equilibrio o el comportamiento del juego: el refactor es equivalente.
- Opciones de usuario, menú de opciones o reasignación de teclas (M18, M20).
- Cambiar el formato de nivel (M06).

## Diseño

### Contrato de `src/config/tuning.ts`

Módulo de datos, sin estado ni imports de `sim/`:

```ts
export function spawnIntervalFor(levelIndex: number): number;
```

Constantes:

| Grupo | Constantes |
| --- | --- |
| Disparo y tanque | `FIRE_COOLDOWN = 8`, `PLAYER_SPEED16 = 16`, `SPAWN_SHIELD_TICKS = 180`, `ICE_SLIDE_TICKS = 24` |
| Vidas y puntos | `START_LIVES = 3`, `MAX_WEAPON_LEVEL = 3`, `EXTRA_LIFE_EVERY = 20000`, `POWER_UP_SCORE = 500` |
| Oleada | `ENEMIES_PER_LEVEL = 20`, `MAX_ENEMIES_ON_FIELD = 4`, `SPAWN_ANIM_TICKS = 60`, `SPAWN_INTERVAL = 190`, `SPAWN_INTERVAL_STEP = 8`, `SPAWN_INTERVAL_MIN = 90`, `CARRIER_NUMBERS = [4, 11, 18]` |
| Reaparición y fin | `PLAYER_RESPAWN_TICKS = 60`, `END_TICKS = 180`, `GAME_OVER_TICKS = 180` |
| IA | `HUNT_AFTER_TICKS = 8 * 60`, `ASSAULT_AFTER_TICKS = 20 * 60`, `AI_MIN_TICKS = 32`, `AI_MAX_TICKS = 96` |
| Power-ups | `POWER_UP_TTL = 1200`, `SHIELD_POWERUP_TICKS = 600`, `FREEZE_POWERUP_TICKS = 600`, `FORTIFY_POWERUP_TICKS = 1200` |

`spawnIntervalFor(levelIndex)` devuelve `max(SPAWN_INTERVAL_MIN, SPAWN_INTERVAL - SPAWN_INTERVAL_STEP * levelIndex)`.

### Terreno (`src/sim/map.ts`)

```ts
export interface TerrainRule {
  blocksTank: boolean;
  blocksBullet: boolean;
  destroyedBy: 'none' | 'bullet' | 'strongBullet';
}

export const TERRAIN_RULES: Record<Terrain, TerrainRule>;
```

- Ladrillo: bloquea tanque y bala, `destroyedBy: 'bullet'`.
- Roca: bloquea tanque y bala, `destroyedBy: 'strongBullet'`.
- Agua: bloquea tanque, no bala, `destroyedBy: 'none'`.
- Arbustos, hielo y vacío: no bloquean, `destroyedBy: 'none'`.

`blocksTank()`, `blocksBullet()` y `damageTile()` consultan el registro y conservan su firma y resultado.

### Power-ups (`src/sim/powerups.ts`)

```ts
export interface PowerUpContext {
  state: GameState;
  tank: Tank;
  player: PlayerState | undefined;
  events: SimEvent[];
}
export type PowerUpEffect = (ctx: PowerUpContext) => void;

export const POWER_UP_EFFECTS: Record<PowerUpKind, PowerUpEffect>;
```

`applyPowerUp()` mantiene la puntuación y el evento `powerUpTaken` comunes, y luego llama a `POWER_UP_EFFECTS[kind](context)`. Cada efecto conserva exactamente el comportamiento actual (arma limitada a `MAX_WEAPON_LEVEL`, bomba con una explosión grande por enemigo, etc.).

### Audio (`src/audio/audioBus.ts`)

```ts
export type EventSfxHandler = (event: SimEvent) => SfxName | null;

export const EVENT_SFX: Record<SimEvent['type'], EventSfxHandler>;
```

`handle()` recorre los eventos, busca el nombre con `EVENT_SFX[event.type](event)` y lo reproduce si no es `null`. Mismo mapeo que el `switch` actual (`enemyKilled`, `playerKilled`, `stageClear` y `gameOver` no tienen sonido).

### Menú del título (`src/scenes/titleMenu.ts`)

```ts
export interface TitleMenuActions {
  onStart: () => void;
  onEditor: () => void;
  onUserLevels: () => void;
}
export interface TitleMenuItem {
  label: string;
  action: () => void;
}
export function buildTitleMenu(actions: TitleMenuActions): readonly TitleMenuItem[];
```

Devuelve en orden: `1 JUGADOR` → `onStart`, `NIVELES PROPIOS` → `onUserLevels`, `EDITOR` → `onEditor`. `TitleScene` navega, dibuja y ejecuta a partir de esa lista.

## Reglas

- Una tarea = una ficha = un PR = una sesión.
- No cambia ningún valor de equilibrio ni el resultado de la simulación.
- Los tests actuales deben seguir pasando; solo se actualizan imports en TA5-01.
- Tamaño máximo S (< 150 líneas de producción).

## Tareas atómicas

| Ficha | Contenido | Tipo | Depende de |
| --- | --- | --- | --- |
| [TA5-01](../tasks/TA5-01-tuning.md) | `src/config/tuning.ts` y mover constantes de equilibrio | contrato | — |
| [TA5-02](../tasks/TA5-02-reglas-terreno.md) | `TERRAIN_RULES` en `sim/map.ts` | paralela | — |
| [TA5-03](../tasks/TA5-03-efectos-powerups.md) | `POWER_UP_EFFECTS` en `sim/powerups.ts` | secuencial | TA5-01 |
| [TA5-04](../tasks/TA5-04-mapa-sonidos.md) | `EVENT_SFX` en `audio/audioBus.ts` | paralela | — |
| [TA5-05](../tasks/TA5-05-menu-titulo.md) | `buildTitleMenu()` y título desde la lista | paralela | — |

TA5-02, TA5-03 y TA5-05 pueden ir en paralelo con TA5-01 salvo TA5-03, que toca `powerups.ts` después de mover sus constantes.

## Criterios de aceptación

- [x] `src/config/tuning.ts` existe y ningún módulo de `sim/` conserva las constantes listadas arriba.
- [x] Terreno, power-ups, audio y menú se resuelven por registro; no quedan `switch` sobre `PowerUpKind`, `Terrain` ni `SimEvent['type']` para decidir efecto, bloqueo o sonido.
- [x] `TitleScene` obtiene sus opciones de `buildTitleMenu()`.
- [x] El comportamiento y los valores de equilibrio no cambian: todos los tests existentes pasan.
- [x] Cada ficha tiene sus tests nuevos y está en `✅ Hecha`.

## Tests

- `tests/tuning.test.ts`: `spawnIntervalFor()` en nivel 0, 10 y por encima del mínimo.
- `tests/terrain.test.ts`: registro completo y `damageTile()` por terreno.
- `tests/powerups.test.ts`: `POWER_UP_EFFECTS` cubre todos los tipos y los seis efectos siguen pasando.
- `tests/audio.test.ts`: `EVENT_SFX` cubre todos los eventos y el mapeo de sonido.
- `tests/titleMenu.test.ts`: orden de opciones y acción de cada una.

## Preguntas abiertas

Ninguna. Las decisiones están en [ADR-0011](../decisions/0011-registros-y-tuning.md).

## Registro de cambios

- 2026-12-18 — Documento creado: diseño de A5, fichas TA5-01…TA5-05 y ADR-0011.
- 2026-12-18 — A5 terminado y fusionado (PR #87): fichas TA5-01…TA5-05 ✅ y criterios de aceptación comprobados.
