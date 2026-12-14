# T01-03 — Utilidades de test compartidas

> **Estado**: ✅ Hecha · **Fase**: [01 — Andamiaje](../phases/01-andamiaje.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Las utilidades para montar escenarios de test están en `tests/helpers.ts` y los tests existentes las usan, de modo que las fichas siguientes escriben tests sin duplicar código.

## Depende de

—. Puede ir en paralelo con T01-01: no comparten archivos, aunque T01-01 puede reformatear `tests/`. Si hay conflicto, rebase sobre `main`.

## Contexto mínimo

- `tests/tank.test.ts`: hoy define `stateWith`, `press` y `run` en el propio archivo.
- `src/sim/types.ts`: interfaz `Tank`.

## Archivos

**Crear o modificar**:
- `tests/helpers.ts` (nuevo).
- `tests/tank.test.ts`: borrar las utilidades locales e importarlas de `helpers.ts`.

**No tocar**: `src/`, ni otros tests.

## Contrato

```ts
// tests/helpers.ts
import type { Dir, GameState, InputCmd, SimEvent, Side, Tank } from '../src/sim/types';

/**
 * Estado de partida de 1 jugador, con semilla 1, oleada ['basic'] y un mapa de 13×13 celdas vacías,
 * salvo las celdas indicadas como `'x,y' → carácter` de levelFromCells ('B', 'R', 'W', 'G', 'I').
 */
export function stateWith(cells?: Record<string, string>): GameState;

/** Comando de entrada. */
export function cmd(dir: Dir | null, fire?: boolean): InputCmd; // fire por defecto false

/** Ejecuta `ticks` pasos de simulación con la misma entrada para el jugador 0. Devuelve todos los eventos emitidos. */
export function run(state: GameState, input: InputCmd, ticks: number): SimEvent[];

/**
 * Añade un tanque a `state.tanks` con id = state.nextId++ y lo devuelve.
 * Valores por defecto: dir Up, hp 1, weaponLevel 0, cooldown 0, shieldTicks 0, slideTicks 0,
 * moveTicks 0, carriesPowerUp false; playerIndex -1 y kind 'basic' si side es 'enemy'.
 * `overrides` sobrescribe cualquier campo salvo id y side.
 */
export function addTank(
  state: GameState,
  side: Side,
  x: number,
  y: number,
  overrides?: Partial<Omit<Tank, 'id' | 'side'>>,
): Tank;
```

## Pasos

1. Crear `tests/helpers.ts` con el contrato. `stateWith` reproduce exactamente la versión actual de `tests/tank.test.ts`.
2. En `tests/tank.test.ts`, sustituir `press(dir)` por `cmd(dir)` y `run(state, dir, n)` por `run(state, cmd(dir), n)`. No cambies lo que comprueba ningún test.
3. Añadir `tests/helpers.test.ts` con los tests obligatorios.

## Criterios de aceptación

- [x] `tests/tank.test.ts` ya no define utilidades propias y todos sus tests pasan sin cambiar sus `expect`.
- [x] `helpers.ts` no tiene lógica de juego: solo monta escenarios.

## Tests obligatorios

`tests/helpers.test.ts`:
- `stateWith({ '0,0': 'B' })` pone ladrillo en los 4 sub-bloques de la celda (0,0) y deja vacía la celda (1,0);
- `addTank` asigna ids distintos y consecutivos, y aplica `overrides`;
- `run` devuelve los eventos de todos los ticks y avanza `state.tick` en `ticks`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

(Si T01-01 aún no está fusionada, omite `lint` y `format:check`.)

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Registro de cambios

- 2026-12-14 — Ficha creada.
- 2026-12-14 — Implementadas utilidades compartidas de test y migrado `tank.test.ts`.
