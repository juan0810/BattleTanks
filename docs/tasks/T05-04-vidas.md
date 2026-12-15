# T05-04 — Muerte, reaparición y derrota por vidas

> **Estado**: ✅ Hecha · **Fase**: [05 — Enemigos e IA](../phases/05-enemigos.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Cuando matan al jugador, pierde una vida y el nivel de arma. Al rato reaparece con escudo y, sin vidas, la partida se pierde. Además se descuenta `freezeTicks`.

## Depende de

- `T05-01` (fusionada).

## Contexto mínimo

- [Fase 05 → Jugador: muerte y reaparición](../phases/05-enemigos.md#jugador-muerte-y-reaparición-simrulests).
- `bullet.ts` ya emite `{ type: 'playerKilled', playerIndex }` y pone `players[i].tankId = null` al morir. `updateRules` se llama después de `updateBullets`, con los eventos del mismo tick.
- `spawnPlayerTank` (`sim/tank.ts`), `isAreaFree`, `PLAYER_RESPAWN_TICKS` y `PLAYER_SPAWN_CELLS`.

## Archivos

**Crear o modificar**:
- `src/sim/rules.ts`: implementar la parte de la fase 05 de `updateRules` y actualizar su comentario.
- `tests/rules.test.ts` (nuevo).

**No tocar**: `types.ts`, `world.ts`, `tank.ts`, `bullet.ts`, `spawner.ts`, `ai.ts`, `render/`.

## Contrato

La firma no cambia: `updateRules(state: GameState, events: SimEvent[]): void`. Cada tick, en este orden:

1. **Muertes del tick**: por cada evento `playerKilled` de `events`, para su `player = state.players[playerIndex]`:
   - `lives--`, `weaponLevel = 0` y `respawnTicks = PLAYER_RESPAWN_TICKS`.
2. **Reaparición**: por cada jugador con `tankId === null` y `lives > 0` que **no** haya muerto en este tick:
   - si `respawnTicks > 0`: `respawnTicks--`;
   - si después vale 0 y `isAreaFree` en su punto de `PLAYER_SPAWN_CELLS` (`cellToPx`): `spawnPlayerTank(state, i)`, que ya pone escudo y su `weaponLevel`;
   - si el punto está ocupado, espera con `respawnTicks === 0`.
3. **Derrota por vidas**: si todos los jugadores tienen `lives === 0` y `tankId === null`, entonces `state.status = 'lost'`.
4. **Congelación**: si `state.freezeTicks > 0`, `freezeTicks--`.

`lives` cuenta la vida actual: con `START_LIVES = 3` el jugador tiene 3 tanques en total.

**Fuera de alcance**: `fortifyTicks` (fase 07); `gameOver`, `stageClear`, la puntuación y el retardo de game over (fase 06).

## Pasos

1. Implementar el contrato.
2. Actualizar el comentario de `updateRules`: qué hace ya y qué queda para las fases 06 y 07.

## Criterios de aceptación

- [x] Al recibir un disparo, el jugador pierde una vida y reaparece con escudo tras `PLAYER_RESPAWN_TICKS` ticks.
- [x] Sin vidas, `status === 'lost'` y `step` ya no avanza.

## Tests obligatorios

`tests/rules.test.ts`. Para matar al jugador, pon una bala enemiga delante o usa `addTank` con un enemigo que dispare. También vale quitar el tanque de `state.tanks`, poner `tankId = null` y pasar a `updateRules` un evento `playerKilled`:
- tras una muerte: `lives === 2`, `weaponLevel === 0` y `tankId === null`;
- si muere en el tick T, reaparece en el tick T + `PLAYER_RESPAWN_TICKS` y no antes, en `(64, 192)` y con `shieldTicks > 0`;
- con otro tanque encima de su punto, espera y reaparece cuando el punto se libera;
- tras la tercera muerte: `lives === 0`, no reaparece y `status === 'lost'`;
- `freezeTicks` baja de 1 en 1 hasta 0 y no pasa de ahí.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Registro de cambios

- 2026-12-15 — Ficha creada.
- 2026-12-15 — Implementado en `src/sim/rules.ts`: vidas/respawn/derrota por vidas y cuenta atrás de `freezeTicks`; tests en `tests/rules.test.ts`.
