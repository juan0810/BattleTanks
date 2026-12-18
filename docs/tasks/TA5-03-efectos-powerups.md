# TA5-03 — Efectos de power-up en `POWER_UP_EFFECTS`

> **Estado**: ✅ Hecha · **Mejora**: [A5 — Registros y tuning](../backlog/A5-registros-tuning.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

Sustituir el `switch` de `applyPowerUp()` por un registro `POWER_UP_EFFECTS` indexado por `PowerUpKind`, sin cambiar el efecto de ningún power-up.

## Depende de

- `TA5-01` (fusionada en `main`): deja `powerups.ts` importando sus constantes desde `../config/tuning`.

## Contexto mínimo

- [A5 — Power-ups](../backlog/A5-registros-tuning.md#power-ups-srcsimpowerupsts) y [ADR-0011](../decisions/0011-registros-y-tuning.md).
- Hoy `applyPowerUp()` en `src/sim/powerups.ts` suma la puntuación, emite `powerUpTaken` y luego decide con un `switch (kind)`.

## Archivos

**Modificar**:

- `src/sim/powerups.ts`: añadir `PowerUpContext`, `PowerUpEffect` y `POWER_UP_EFFECTS`; usarlos en `applyPowerUp()`.
- `tests/powerups.test.ts`: añadir tests del registro.

**No tocar**: cualquier otro archivo. En particular, no cambiar `POWER_UP_KINDS`, `spawnPowerUp`, `updatePowerUps` ni los valores de los efectos.

## Contrato

`src/sim/powerups.ts`:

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

Comportamiento que debe conservar cada entrada:

- `shield`: `tank.shieldTicks = SHIELD_POWERUP_TICKS`.
- `weapon`: sube `tank.weaponLevel` y `player.weaponLevel` (si existe jugador) con tope `MAX_WEAPON_LEVEL`.
- `freeze`: `state.freezeTicks = FREEZE_POWERUP_TICKS`.
- `fortify`: `state.fortifyTicks = FORTIFY_POWERUP_TICKS` y `writeBaseRing(state, Terrain.Rock)`.
- `bomb`: quita todos los tanques enemigos y emite una explosión grande en cada uno.
- `life`: suma 1 a `player.lives` si existe jugador.

`applyPowerUp()` mantiene antes del efecto la puntuación (`POWER_UP_SCORE`) y el evento `powerUpTaken`, y después llama a `POWER_UP_EFFECTS[kind]({ state, tank, player, events })`.

## Pasos

1. Definir `PowerUpContext`, `PowerUpEffect` y `POWER_UP_EFFECTS` en `src/sim/powerups.ts`.
2. Mover el cuerpo de cada rama del `switch` a su entrada del registro.
3. Reducir `applyPowerUp()` a la parte común más la llamada al registro.
4. Añadir los tests en `tests/powerups.test.ts`.

## Criterios de aceptación

- [x] No queda ningún `switch (kind)` en `src/sim/powerups.ts`.
- [x] `POWER_UP_EFFECTS` tiene una entrada para los seis valores de `PowerUpKind`.
- [x] El orden de eventos y los efectos son idénticos a los actuales; todos los tests existentes pasan.

## Tests obligatorios

`tests/powerups.test.ts`:

- `Object.keys(POWER_UP_EFFECTS)` contiene todos los valores de `POWER_UP_KINDS` y solo esos;
- cada entrada de `POWER_UP_EFFECTS` es una función;
- los tests existentes de los seis power-ups siguen pasando sin cambios.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-18 — Ficha creada.
- 2026-12-18 — `POWER_UP_EFFECTS` sustituye al `switch` de `applyPowerUp()`; tests del registro añadidos.
