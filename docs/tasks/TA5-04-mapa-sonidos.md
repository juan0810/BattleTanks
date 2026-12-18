# TA5-04 — Sonido por evento en `EVENT_SFX`

> **Estado**: ✅ Hecha · **Mejora**: [A5 — Registros y tuning](../backlog/A5-registros-tuning.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Sustituir el `switch` de `AudioBus.handle()` por un registro `EVENT_SFX` indexado por `SimEvent['type']`, reproduciendo exactamente los mismos sonidos.

## Depende de

- —.

## Contexto mínimo

- [A5 — Audio](../backlog/A5-registros-tuning.md#audio-srcaudioaudiobuists) y [ADR-0011](../decisions/0011-registros-y-tuning.md).
- Hoy `src/audio/audioBus.ts` traduce cada evento en un `switch` y deja sin sonido `enemyKilled`, `playerKilled`, `stageClear` y `gameOver`.

## Archivos

**Modificar**:

- `src/audio/audioBus.ts`: añadir `EventSfxHandler` y `EVENT_SFX`; usarlos en `handle()`.
- `tests/audio.test.ts`: añadir tests del registro.

**No tocar**: cualquier otro archivo. En particular, no cambiar `SimEvent` en `src/sim/types.ts`, `SFX` en `src/audio/sfx.ts` ni el resto de métodos de `AudioBus`.

## Contrato

`src/audio/audioBus.ts`:

```ts
export type EventSfxHandler = (event: SimEvent) => SfxName | null;

export const EVENT_SFX: Record<SimEvent['type'], EventSfxHandler>;
```

Mapeo:

| Evento | Sonido |
| --- | --- |
| `shot` | `shotPlayer` si `side === 'player'`; si no, `shotEnemy` |
| `brickHit` | `brickHit` |
| `rockHit` | `rockHit` |
| `explosion` | `explosionBig` si `big`; si no, `explosionSmall` |
| `powerUpSpawned` | `powerUpSpawned` |
| `powerUpTaken` | `powerUpTaken` |
| `extraLife` | `extraLife` |
| `baseDestroyed` | `baseDestroyed` |
| `enemyKilled`, `playerKilled`, `stageClear`, `gameOver` | `null` (sin sonido) |

`handle(events)` recorre los eventos, obtiene el nombre con `EVENT_SFX[event.type](event)` y, si no es `null`, lo reproduce con `this.play(name)`.

## Pasos

1. Definir `EventSfxHandler` y `EVENT_SFX` en `src/audio/audioBus.ts`.
2. Sustituir el `switch` de `handle()` por la consulta al registro.
3. Añadir los tests en `tests/audio.test.ts`.

## Criterios de aceptación

- [x] `EVENT_SFX` tiene una entrada para todos los tipos de `SimEvent`.
- [x] `handle()` no contiene ningún `switch` sobre `event.type`.
- [x] El mapeo de sonidos es idéntico al actual; todos los tests existentes pasan.

## Tests obligatorios

`tests/audio.test.ts`:

- `EVENT_SFX` contiene las claves de todos los tipos de `SimEvent` (`shot`, `brickHit`, `rockHit`, `explosion`, `enemyKilled`, `playerKilled`, `powerUpSpawned`, `powerUpTaken`, `baseDestroyed`, `stageClear`, `gameOver`, `extraLife`);
- `shot` con `side: 'player'` devuelve `shotPlayer` y con `'enemy'` devuelve `shotEnemy`;
- `explosion` con `big: true` devuelve `explosionBig` y con `big: false`, `explosionSmall`;
- `baseDestroyed` devuelve `baseDestroyed`;
- `enemyKilled`, `playerKilled`, `stageClear` y `gameOver` devuelven `null`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-18 — Ficha creada.
- 2026-12-18 — `EVENT_SFX` sustituye al `switch` de `AudioBus.handle()`; tests del registro añadidos.
