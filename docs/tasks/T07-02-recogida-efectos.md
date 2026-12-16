# T07-02 — Recogida, puntos y los seis efectos

> **Estado**: ✅ Hecha · **Fase**: [07 — Power-ups y terreno completo](../phases/07-powerups.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

El jugador recoge power-ups al solaparlos, suma 500 puntos y cada tipo aplica su efecto exacto con su duración, incluida la fortificación y su reconstrucción del anillo.

## Depende de

- `T07-01` (fusionada en `main`).

## Contexto mínimo

- [Fase 07 → Recogida y Efectos](../phases/07-powerups.md#recogida) y [Resueltas](../phases/07-powerups.md#resueltas-2026-12-16).
- [Fase 07 → Render](../phases/07-powerups.md#render): el parpadeo de fortificación es solo visual (lo hace T07-03).
- `src/sim/rules.ts`: `POWER_UP_SCORE = 500`, `SCORE_BY_KIND`, `MAX_WEAPON_LEVEL` en `types.ts`.
- `src/sim/map.ts`: `isBaseRingSub`, `setTile`, `getTile`, `fortifyBase`.

## Archivos

**Crear o modificar**:
- `src/sim/powerups.ts`: recogida, puntos, los 6 efectos, temporizador de fortificación y reconstrucción del anillo.
- `src/sim/map.ts`: helper `baseRingSubs()`.
- `tests/powerups.test.ts`: ampliar con recogida y efectos.

**No tocar**: `sim/types.ts`, `sim/world.ts`, `sim/bullet.ts`, `sim/tank.ts`, `sim/ai.ts`, `render/`, `tests/helpers.ts`.

## Contrato

```ts
// sim/map.ts
/** Los 8 sub-bloques del anillo de la base, en orden: y ascendente y luego x ascendente. */
export function baseRingSubs(): { x: number; y: number }[];

// sim/powerups.ts (constantes exportadas para tests)
export const SHIELD_POWERUP_TICKS = 600;
export const FREEZE_POWERUP_TICKS = 600;
export const FORTIFY_POWERUP_TICKS = 1200;
```

Orden de `updatePowerUps(state, events)`:
1. **Recogida**: recorre `state.powerUps`; para cada uno, busca el primer tanque de `state.tanks` con `side === 'player'` cuyo rectángulo `(x, y, CELL, CELL)` solapa (solape estricto) con `(powerUp.x, powerUp.y, 16, 16)`. Si existe: suma `POWER_UP_SCORE` al `score` de su `PlayerState`, emite `{ type: 'powerUpTaken', kind, byPlayer: tank.playerIndex }`, aplica el efecto y elimina el power-up. La recogida ocurre antes de bajar `ttl` (con `ttl = 1` aún se recoge). Los enemigos no recogen.
2. **Caducidad**: a los power-ups no recogidos, `ttl--`; si llega a 0, se eliminan sin evento.
3. **Fortificación**: si `state.fortifyTicks > 0`, `state.fortifyTicks--`; si pasa a 0, escribe el anillo como `Terrain.Brick` (ver escritura del anillo).

Efectos (siempre se emite `powerUpTaken` y se suman los 500 puntos, aunque el efecto no tenga efecto útil):
- `shield`: `tank.shieldTicks = SHIELD_POWERUP_TICKS`.
- `weapon`: `nivel = Math.min(tank.weaponLevel + 1, MAX_WEAPON_LEVEL)`; se asigna a `tank.weaponLevel` y a `player.weaponLevel`.
- `freeze`: `state.freezeTicks = FREEZE_POWERUP_TICKS`.
- `fortify`: `state.fortifyTicks = FORTIFY_POWERUP_TICKS` y escribe el anillo como `Terrain.Rock`.
- `bomb`: elimina todos los tanques con `side === 'enemy'` de `state.tanks`; por cada uno emite `{ type: 'explosion', x: tank.x + CELL / 2, y: tank.y + CELL / 2, big: true }`. No emite `enemyKilled` (ni puntos ni `kills`), no toca `state.spawns` ni los tanques del jugador. Emite `powerUpTaken` antes de las explosiones.
- `life`: `player.lives++`. No emite `extraLife`.

Escritura del anillo (al fortificar y al reconstruir):
- Recorre `baseRingSubs()`. Un sub-bloque está ocupado si algún tanque de cualquier bando (rect `(x, y, CELL, CELL)`) solapa su rectángulo `(sx * SUB, sy * SUB, SUB, SUB)`.
- Ocupado → `setTile(map, sx, sy, Terrain.Empty)`; libre → `setTile(map, sx, sy, terrain)` (`Rock` al fortificar, `Brick` al terminar).
- No toca `baseBrickDamaged`.

Temporizadores:
- `shieldTicks` lo baja `updateTank` cada tick; tras el tick de recogida queda en 600.
- `freezeTicks` lo baja `rules.ts` después de `powerups.ts`; tras el tick de recogida queda en 599.
- `fortifyTicks` lo baja este `updatePowerUps`; tras el tick de recogida queda en 1199.

## Pasos

1. Añade `baseRingSubs()` en `map.ts` (mismos 8 sub-bloques que recorre `fortifyBase`).
2. Implementa en `powerups.ts` la recogida, los 6 efectos, la escritura del anillo y el temporizador de fortificación.
3. Amplía `tests/powerups.test.ts`.
4. Ejecuta la verificación completa.

## Criterios de aceptación

- [x] Solapar un tanque del jugador con un power-up lo recoge: +500 puntos, `powerUpTaken`, efecto aplicado y power-up eliminado.
- [x] Un tanque enemigo no recoge power-ups.
- [x] Un power-up con `ttl = 1` se puede recoger; si no, caduca.
- [x] Escudo (600), congelar (600) y fortificar (1200) aplican su efecto y su duración; el arma sube hasta 3 y se pierde al morir (comportamiento existente de `rules.ts`).
- [x] Con el arma a nivel 3 se rompe roca (comportamiento existente de `WEAPON_STATS`).
- [x] Fortificar convierte el anillo en roca, se mantiene roca hasta que `fortifyTicks` llega a 0 y entonces se reconstruye como ladrillo; nunca marca `baseBrickDamaged`.
- [x] Al fortificar y al reconstruir, un sub-bloque del anillo ocupado por un tanque queda vacío.
- [x] La bomba elimina solo los enemigos vivos, sin puntos, `kills` ni `enemyKilled`, y no toca `spawns`.
- [x] La vida suma 1 sin emitir `extraLife`.
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

`tests/powerups.test.ts`:
- recogida por jugador: +500, evento `powerUpTaken` con `byPlayer`, power-up eliminado y efecto aplicado;
- enemigo solapado no recoge (el power-up sigue);
- recogida con `ttl = 1` funciona;
- `shield`: `shieldTicks = 600` tras el tick de recogida y una bala enemiga no hace daño mientras dura;
- `weapon`: +1 en tanque y `PlayerState`; en nivel 3 se queda en 3; tras `playerKilled`/muerte el nivel vuelve a 0;
- `freeze`: `freezeTicks` activo tras recogerlo y los enemigos devuelven `NO_INPUT` mientras dura;
- `fortify`: los 8 sub-bloques del anillo pasan a `Rock` (también los rotos), `fortifyTicks` baja hasta 0 y entonces pasan a `Brick`; `baseBrickDamaged` sigue `false`;
- fortificar con un tanque encima de un sub-bloque del anillo: ese sub queda `Empty` al fortificar y al reconstruir, los demás cambian;
- `bomb`: con 2 enemigos vivos y 1 en `state.spawns`, elimina los 2 tanques, emite 2 `explosion` con `big: true`, ningún `enemyKilled`, no suma puntos extra ni `kills`, y la aparición sigue;
- `life`: `lives + 1` y ningún evento `extraLife`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Notas

- El parpadeo visual de la fortificación corresponde a T07-03; aquí el mapa debe seguir en `Rock` todo el tiempo.
- No modifiques `fortifyBase` (la usa `world.ts` al crear el estado); usa `baseRingSubs()` y `setTile` para la versión que respeta tanques.

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- **No edites otros documentos** (fases, tableros, README).

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-16 — Implementada recogida/efectos de power-ups, `baseRingSubs` y tests (T07-02).
