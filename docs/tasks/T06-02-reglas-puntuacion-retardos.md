# T06-02 — Reglas: puntuación, vida extra y retardos de victoria/derrota

> **Estado**: ✅ Hecha · **Fase**: [06 — Reglas y flujo de partida](../phases/06-reglas-flujo.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

La simulación otorga puntos y vidas extra, detecta victoria/derrota con retardos y marca si se dañó el anillo de la base; ya no termina de forma inmediata.

## Depende de

- T06-01

## Contexto mínimo

- [Fase 06 → Reglas](../phases/06-reglas-flujo.md#reglas-simrulests).
- [Fase 06 → Resueltas](../phases/06-reglas-flujo.md#resueltas-2026-12-15): bonificación definida (solo ganar, ladrillo del anillo de la base); sin continuar.
- [AGENTS.md](../../AGENTS.md): `sim/` determinista.

## Archivos

**Crear o modificar**:
- `src/sim/rules.ts`: puntos, kills, vida extra, victoria/derrota con retardos.
- `src/sim/bullet.ts`: no poner `status='lost'` al destruir la base; marcar `baseBrickDamaged` al romper un ladrillo del anillo.
- `src/sim/map.ts`: helper `isBaseRingSub(sx, sy)`.
- `tests/rules.test.ts`: actualizar y ampliar.
- `tests/bullet.test.ts`: actualizar la expectativa de derrota diferida por base.

**No tocar**: `world.ts` (salvo que sea imprescindible y esté listado), `render/`, `scenes/`, `spawner.ts`.

## Contrato

```ts
// sim/map.ts
/** Indica si el sub-bloque (sx,sy) pertenece al anillo de 8 sub-bloques que rodea la base. */
export function isBaseRingSub(sx: number, sy: number): boolean;
```

Reglas (`sim/rules.ts`):
- Al procesar un evento `enemyKilled`, suma `SCORE_BY_KIND[kind]` al `score` del jugador `byPlayer` (si existe) e incrementa `kills[kind]` de ese jugador.
- Vida extra: al sumar puntos, si `Math.floor(score / EXTRA_LIFE_EVERY) > Math.floor((score - points) / EXTRA_LIFE_EVERY)` entonces `player.lives++` y emite `{ type: 'extraLife', playerIndex }`.
- Victoria: si `state.status === 'playing'` y `state.spawnQueue.length === 0` y `state.spawns.length === 0` y no hay tanques enemigos vivos, entonces cuenta `endTicks` desde `END_TICKS` hasta 0 (decrementa 1 por tick). Al llegar a 0: `state.status = 'won'` y emite `stageClear`. Mientras cuenta, el juego sigue en `playing`.
- Derrota: si `state.status === 'playing'` y (`!state.baseAlive` o todos los jugadores sin vidas y sin tanque), activa `gameOverTicks` en `GAME_OVER_TICKS` si vale -1 y lo decrementa cada tick. Al llegar a 0: `state.status = 'lost'` y emite `gameOver`. Mientras cuenta, la simulación sigue (no pongas `status='lost'` antes).
- No aplicar victoria si ya hay derrota en curso, ni derrota si ya hay victoria en curso (la primera condición que active un retardo gana; si ambas se dieran en el mismo tick, prioriza derrota).
- Mantén la lógica existente de muerte/reaparición del jugador y `freezeTicks`.

Balas (`sim/bullet.ts`):
- Cuando `damageTile` devuelve `'brick'` y `isBaseRingSub(sx, sy)` es true para ese sub-bloque, pon `state.baseBrickDamaged = true`.
- Al destruir la base: conserva `state.baseAlive = false` y los eventos `explosion` y `baseDestroyed`, pero **no** pongas `state.status = 'lost'`.

## Pasos

1. Añade `isBaseRingSub` en `map.ts` (los 8 sub-bloques del anillo, mismos que `fortifyBase` rellena).
2. Actualiza `bullet.ts`: marca `baseBrickDamaged`; quita `status='lost'` inmediato al destruir base.
3. Reescribe/actualiza `updateRules` para puntos/kills/vida extra y retardos.
4. Actualiza tests.

## Criterios de aceptación

- [x] Matar un enemigo suma los puntos correctos al jugador que disparó y aumenta `kills` de ese tipo.
- [x] Al cruzar 20 000 puntos se gana una vida y se emite `extraLife`.
- [x] La victoria ocurre solo cuando no quedan enemigos por salir, ni apariciones, ni enemigos vivos, y tras 180 ticks; emite `stageClear`.
- [x] Destruir la base o quedarse sin vidas activa `gameOverTicks` y emite `gameOver` a los 180 ticks; no hay `status='lost'` inmediato.
- [x] Destruir un ladrillo del anillo de la base pone `baseBrickDamaged=true`; destruir otro ladrillo no.
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

`tests/rules.test.ts`:
- puntos por tipo y por jugador; `kills` incrementa.
- vida extra al cruzar 20 000 (incluye caso de cruzar de golpe con enemigo de 400).
- victoria solo con cola vacía, sin apariciones ni enemigos y tras 180 ticks.
- derrota por base con retardo de 180 ticks y por vidas con retardo; `status` sigue `playing` durante el retardo.

`tests/bullet.test.ts` (ajuste mínimo):
- al destruir la base se emite `baseDestroyed` y `baseAlive` queda false, pero `status` sigue `playing` (el retardo lo lleva rules).

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Notas

- La bonificación de +1000 por anillo intacto se aplica en la escena de recuento/campaña (T06-04), no en `rules.ts`. Aquí solo se deja el dato `baseBrickDamaged`.
- `playerKilled` ya lo emite `bullet.ts`; no lo dupliques.

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- **No edites otros documentos** (fases, tableros, README).

## Registro de cambios

- 2026-12-15 — Ficha creada.
- 2026-12-16 — Implementadas puntuación, vida extra, daño del anillo y retardos de victoria/derrota.
