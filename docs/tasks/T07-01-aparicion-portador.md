# T07-01 — Aparición al primer impacto, sustitución y caducidad

> **Estado**: ✅ Hecha · **Fase**: [07 — Power-ups y terreno completo](../phases/07-powerups.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

Al recibir el primer impacto, un portador suelta un power-up aleatorio en una posición válida del campo; solo hay uno a la vez y caduca a los 20 s.

## Depende de

- —

## Contexto mínimo

- [Fase 07 → Aparición](../phases/07-powerups.md#aparición-simpowerupsts) y [Fase 07 → Resueltas](../phases/07-powerups.md#resueltas-2026-12-16).
- [ADR-0002](../decisions/0002-simulacion-determinista.md): todo el azar sale de `state.rng`.
- `src/sim/types.ts`: `PowerUp`, `PowerUpKind`, `POWER_UP_KINDS`, `BASE_CELL`, `CELL`, `SUB`, `FIELD_PX` ya existen.

## Archivos

**Crear o modificar**:
- `src/sim/powerups.ts`: constantes, `spawnPowerUp` y caducidad en `updatePowerUps`.
- `src/sim/bullet.ts`: soltar el power-up al primer impacto sobre un portador.
- `tests/powerups.test.ts` (nuevo): aparición, sustitución y caducidad.

**No tocar**: `sim/types.ts`, `sim/world.ts`, `sim/rules.ts`, `sim/map.ts`, `render/`, `tests/helpers.ts`. La recogida y los efectos son de T07-02.

## Contrato

```ts
// sim/powerups.ts
export const POWER_UP_TTL = 1200;

/** Crea un power-up aleatorio (tipo, posición e id) que sustituye al que hubiera. */
export function spawnPowerUp(state: GameState, events: SimEvent[]): void;

/** Caducidad de los power-ups: ttl-- y elimina los que llegan a 0 (sin evento). */
export function updatePowerUps(state: GameState, events: SimEvent[]): void;
```

Reglas de `spawnPowerUp`:
- **Tipo**: `rngInt(state.rng, POWER_UP_KINDS.length)` → índice en `POWER_UP_KINDS`.
- **Posición**: lista fija de esquinas válidas, recorriendo `y` de 0 a 192 de 8 en 8 y, dentro de cada fila, `x` de 0 a 192 de 8 en 8. Es válida si el rectángulo `(x, y, 16, 16)` no se solapa (solape estricto) con el rectángulo de la base y su anillo: `x0 = BASE_CELL.x * CELL - SUB` (88), `y0 = BASE_CELL.y * CELL - SUB` (184), `w = CELL + 2 * SUB` (32), `h = CELL + SUB` (24). El índice sale de `rngInt(state.rng, posicionesValidas.length)`.
- **Orden del azar**: primero el tipo, después la posición.
- Crea `{ id: state.nextId++, kind, x, y, ttl: POWER_UP_TTL }`, hace `state.powerUps = [powerUp]` y emite `{ type: 'powerUpSpawned', kind }`.

Reglas de `updatePowerUps` (en esta ficha solo caducidad):
- Para cada power-up: `ttl--`; si `ttl <= 0`, se elimina sin emitir evento.

Regla de `bullet.ts`:
- En el impacto de una bala contra un tanque, **después** de comprobar `tank.shieldTicks > 0` y **antes** de `tank.hp--`: si `tank.side === 'enemy' && tank.carriesPowerUp`, poner `tank.carriesPowerUp = false` y llamar a `spawnPowerUp(state, events)`. Debe ocurrir también si el impacto es no letal (blindado) o letal. El evento `powerUpSpawned` queda antes de la explosión/baja de ese impacto en el array de eventos.

## Pasos

1. Implementa en `powerups.ts` la lista de posiciones válidas, `spawnPowerUp`, `POWER_UP_TTL` y la caducidad en `updatePowerUps`.
2. Conecta `bullet.ts` según el contrato.
3. Escribe `tests/powerups.test.ts`.
4. Ejecuta la verificación completa.

## Criterios de aceptación

- [x] Un portador suelta un power-up al primer impacto que lo daña, sea básico o blindado, y muera o no con ese impacto; el segundo impacto no suelta otro.
- [x] El power-up creado está dentro del campo, alineado a 8 px y sin solapar la base ni su anillo.
- [x] Con la misma semilla, tipo, posición e id son deterministas.
- [x] Un nuevo power-up sustituye al anterior: nunca hay más de uno en `state.powerUps`.
- [x] `ttl` baja 1 por tick y el power-up desaparece al llegar a 0 sin emitir evento.
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

`tests/powerups.test.ts`:
- portador básico: primer impacto → `carriesPowerUp = false`, 1 power-up y evento `powerUpSpawned`; un segundo impacto no añade otro;
- blindado (`hp: 4`, `carriesPowerUp: true`): el primer impacto no letal suelta el power-up y el tanque sigue vivo;
- impacto letal sobre portador: también suelta el power-up;
- el power-up generado cumple: `x` e `y` múltiplos de 8, `x/y` entre 0 y 192, sin solape con el rectángulo base+anillo, `ttl === 1200`, `id` de `nextId`;
- determinismo: dos estados con la misma semilla y mismo portador producen el mismo `kind`, `x`, `y`, `id`;
- sustitución: dos `spawnPowerUp` seguidos dejan `state.powerUps.length === 1` con el segundo;
- caducidad: con `ttl = 1`, una llamada a `updatePowerUps` lo elimina sin eventos; creado con `spawnPowerUp`, desaparece tras 1200 llamadas a `updatePowerUps`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Notas

- No uses `Math.random`, `Date` ni `performance` en `sim/`.
- `tests/helpers.ts` tiene `stateWith` y `addTank`; úsalos en lugar de duplicar constructores.

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- **No edites otros documentos** (fases, tableros, README).

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-16 — Implementada aparición al primer impacto, sustitución y caducidad (`spawnPowerUp`, `updatePowerUps`, hook en `bullet.ts`) con tests.
