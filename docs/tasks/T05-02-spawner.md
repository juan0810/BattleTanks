# T05-02 — Spawner: aparición de enemigos

> **Estado**: ✅ Hecha · **Fase**: [05 — Enemigos e IA](../phases/05-enemigos.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Los enemigos de `spawnQueue` van apareciendo en el campo, con estrella previa, como mucho 4 a la vez y rotando los puntos de aparición. Los números 4, 11 y 18 de la oleada son portadores.

## Depende de

- `T05-01` (fusionada).

## Contexto mínimo

- [Fase 05 → Spawner](../phases/05-enemigos.md#spawner-simspawnerts).
- Constantes de `sim/types.ts`: `SPAWN_ANIM_TICKS`, `SPAWN_INTERVAL`, `ENEMY_SPAWN_ORDER`, `ENEMY_SPAWN_CELLS`, `CARRIER_NUMBERS`, `MAX_ENEMIES_ON_FIELD`.
- `spawnEnemy` (`sim/enemies.ts`) e `isAreaFree` (`sim/tank.ts`).

## Archivos

**Crear o modificar**:
- `src/sim/spawner.ts`: implementar `updateSpawner` y actualizar su comentario.
- `tests/spawner.test.ts` (nuevo).

**No tocar**: `types.ts`, `world.ts`, `tank.ts`, `enemies.ts`, `ai.ts`, `rules.ts`, `render/`.

## Contrato

La firma no cambia: `updateSpawner(state: GameState, events: SimEvent[]): void`. Cada tick, en este orden:

1. **Avanzar las apariciones**. Para cada `spawn` de `state.spawns`:
   - si `ticks > 0`: `ticks--`;
   - después, en la misma pasada, si `ticks === 0` y `isAreaFree(state, spawn.x, spawn.y)`: `spawnEnemy(state, spawn.kind, spawn.x, spawn.y, spawn.carrier)` y la aparición se quita de la lista;
   - si `ticks === 0` y el punto está ocupado: se espera, sin cambios.
2. **Cuenta atrás**: si `spawnTicks > 0`, `spawnTicks--`.
3. **Nueva aparición**, solo si se cumplen las tres condiciones:
   - `spawnTicks === 0`;
   - `spawnQueue.length > 0`;
   - enemigos vivos + `spawns.length` < `MAX_ENEMIES_ON_FIELD`.
4. **Elegir punto**: se prueban hasta 3 puntos, empezando en `ENEMY_SPAWN_ORDER[spawnPoint]`. Un punto está libre si `isAreaFree` es `true` y ninguna aparición de `spawns` está en él.
   - Con el primer punto libre: se saca `kind = spawnQueue.shift()`, se hace `enemiesSpawned++` y se crea `{ x, y, ticks: SPAWN_ANIM_TICKS, kind, carrier }`. `carrier` es `true` si `CARRIER_NUMBERS` incluye `enemiesSpawned`.
   - Después: `spawnPoint` = índice siguiente al usado (módulo 3) y `spawnTicks = SPAWN_INTERVAL`.
   - Si los 3 están ocupados: nada cambia y se reintenta el tick siguiente.

Las coordenadas `x, y` del punto son `cellToPx` de la celda de `ENEMY_SPAWN_CELLS`.

Como `spawnTicks` empieza en 0, la primera aparición se crea en el tick 1. Con `SPAWN_ANIM_TICKS = 60`, el primer tanque nace en el tick 61.

No usa el RNG. No emite eventos.

## Pasos

1. Implementar el contrato.
2. Sustituir el comentario `PENDIENTE` de `updateSpawner` por uno que describa lo implementado. La línea del RNG sobra: los portadores son fijos.

## Criterios de aceptación

- [x] Nunca hay más de 4 enemigos contando las apariciones.
- [x] Salen todos los de la oleada, en su orden.
- [x] No usa `state.rng`.

## Tests obligatorios

`tests/spawner.test.ts`. Usa `stateWith` con una oleada propia: crea el estado y sustituye `state.spawnQueue`. Llama a `updateSpawner` o a `step` con `cmd(null)`.

- Tras el tick 1 hay una aparición en el centro, `(96, 0)`, y `spawnTicks === SPAWN_INTERVAL`.
- La aparición dura `SPAWN_ANIM_TICKS`: el tanque `enemy` existe justo al acabarla y no antes.
- Orden de puntos centro → derecha → izquierda → centro en apariciones sucesivas.
- Con un tanque encima del centro, la aparición va a la derecha.
- Con 4 enemigos vivos no se crea ninguna aparición aunque `spawnTicks === 0`.
- Con un tanque encima del punto al acabar la estrella, el enemigo espera y nace cuando el punto se libera.
- Con una oleada de 20, los enemigos 4, 11 y 18 llevan `carriesPowerUp` y el resto no.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Registro de cambios

- 2026-12-15 — Ficha creada.
- 2026-12-15 — Implementado `updateSpawner` (rotación de puntos, límite de 4, portadores fijos, espera si punto ocupado) y tests en `tests/spawner.test.ts`.
