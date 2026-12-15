# T04-01 — Disparo: `WEAPON_STATS`, `tryFire` y límite de balas

> **Estado**: ✅ Hecha · **Fase**: [04 — Disparos y destrucción](../phases/04-disparos.md) · **Tipo**: contrato · **Tamaño**: S · **Issue**: —

## Objetivo

Con `cmd.fire`, un tanque crea una bala en la boca del cañón, respetando su límite de balas y el cooldown, y emite `shot`. La bala todavía no se mueve: eso es T04-02.

## Depende de

- `T01-02` y `T01-03` (fusionadas).

## Contexto mínimo

- [Fase 04 → Disparo](../phases/04-disparos.md#disparo-simtankts): tabla de niveles de arma.
- [ADR-0006](../decisions/0006-movimiento-alineacion.md): el centro del tanque cae siempre en una frontera de sub-bloque.

## Archivos

**Crear o modificar**:
- `src/sim/types.ts`: añadir el campo `ownerPlayer` a `Bullet` y las constantes del contrato.
- `src/sim/bullet.ts`: `WEAPON_STATS` (no toques `updateBullets`).
- `src/sim/tank.ts`: `tryFire`, y llamarla desde `updateTank`.
- `tests/bullet.test.ts` (nuevo).

**No tocar**: `world.ts`, `map.ts`, `render/`, `scenes/`, los demás tests.

## Contrato

```ts
// sim/types.ts
export const BULLET_SIZE = 4;      // caja de colisión de 4×4 px
export const FIRE_COOLDOWN = 8;    // ticks tras cada disparo

export interface Bullet {
  // …campos actuales sin cambios…
  /** playerIndex del tanque que disparó, o -1 si es enemigo. Sirve para puntuar aunque el tirador ya no exista. */
  ownerPlayer: number;
}

// sim/bullet.ts
export interface WeaponStats { speed: number; maxBullets: number; breaksRock: boolean }
/** Índice = nivel de arma (0..MAX_WEAPON_LEVEL). */
export const WEAPON_STATS: readonly WeaponStats[] = [
  { speed: 2, maxBullets: 1, breaksRock: false },
  { speed: 4, maxBullets: 1, breaksRock: false },
  { speed: 4, maxBullets: 2, breaksRock: false },
  { speed: 4, maxBullets: 2, breaksRock: true },
];

// sim/tank.ts
/** Intenta disparar. Devuelve true si ha creado una bala. */
export function tryFire(state: GameState, tank: Tank, events: SimEvent[]): boolean;
```

## Pasos

1. `tryFire` dispara solo si se cumplen las tres condiciones:
   - `tank.cooldown === 0`;
   - el número de balas de `state.bullets` con `ownerId === tank.id` es menor que `WEAPON_STATS[tank.weaponLevel].maxBullets`;
   - `state.status === 'playing'`.
2. Posición de la bala (`x`, `y` = esquina superior izquierda de la caja de 4×4), relativa al tanque de 16×16:

   | `tank.dir` | `x` | `y` |
   | --- | --- | --- |
   | Up | `tank.x + 6` | `tank.y` |
   | Down | `tank.x + 6` | `tank.y + 12` |
   | Left | `tank.x` | `tank.y + 6` |
   | Right | `tank.x + 12` | `tank.y + 6` |

   Así la bala va centrada en el carril de la frontera de sub-bloque y nace dentro del borde delantero del tanque.
3. La bala se crea con `id: state.nextId++`, `ownerId: tank.id`, `ownerPlayer: tank.playerIndex`, `side: tank.side`, `dir: tank.dir`, y `speed` y `breaksRock` de `WEAPON_STATS`. Se añade al final de `state.bullets`.
4. Al disparar: `tank.cooldown = FIRE_COOLDOWN` y se emite `{ type: 'shot', side: tank.side }`.
5. En `updateTank`, **después** del movimiento: `if (cmd.fire) tryFire(state, tank, events);`. Renombra `_events` a `events` y actualiza el comentario `PENDIENTE (fase 4)`.
6. Si al cambiar `Bullet` algún archivo deja de compilar, arréglalo solo si está en la lista de archivos. Si no, para y comenta.

## Criterios de aceptación

- [x] Mantener pulsado disparo con el arma de nivel 0 crea una sola bala viva.
- [x] Con el nivel 2 puede haber 2 balas, separadas al menos `FIRE_COOLDOWN` ticks.
- [x] El test de determinismo sigue pasando.

## Tests obligatorios

`tests/bullet.test.ts` (usa `stateWith`, `cmd`, `run` y `addTank` de `tests/helpers.ts`):
- la bala nace en la posición de la tabla para las 4 direcciones, con `dir`, `side`, `ownerId` y `ownerPlayer` correctos;
- disparar emite `shot` y deja `cooldown = FIRE_COOLDOWN`;
- con `cooldown > 0` no se dispara;
- nivel 0: con disparo pulsado durante 30 ticks solo hay 1 bala, porque aún no se mueven ni desaparecen;
- nivel 2: se permiten 2 balas y no una tercera;
- `speed` y `breaksRock` salen de `WEAPON_STATS` según `weaponLevel` (comprueba los niveles 0 y 3).

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Registro de cambios

- 2026-12-14 — Ficha creada.
- 2026-12-15 — Implementado disparo (`tryFire`), `WEAPON_STATS`, `ownerPlayer` en `Bullet` y tests (`tests/bullet.test.ts`).
