# T08-01 — Síntesis, catálogo de efectos y `AudioBus`

> **Estado**: ✅ Hecha · **Fase**: [08 — Audio](../phases/08-audio.md) · **Tipo**: contrato · **Tamaño**: S · **Issue**: —

## Objetivo

El `Synth` gana ruido filtrado, envolvente y límite de voces, y `AudioBus` traduce todos los `SimEvent` a un catálogo de efectos propio.

## Depende de

- —

## Contexto mínimo

- [Fase 08 → Síntesis y catálogo](../phases/08-audio.md#síntesis-audiosynthts) y [Resueltas](../phases/08-audio.md#resueltas-2026-12-16).
- [ADR-0002](../decisions/0002-simulacion-determinista.md) y [ADR-0004](../decisions/0004-contenido-original-procedural.md).

## Archivos

**Crear o modificar**:
- `src/audio/synth.ts`: `SoundSink`, `Voice`, `toneAt`, `noise`, compresor y límite de 8 voces.
- `src/audio/sfx.ts` (nuevo): catálogo `SFX` de funciones puras.
- `src/audio/audioBus.ts`: mapeo completo de eventos y `play(name)`.
- `tests/audio.test.ts` (nuevo): dobles de `Synth` y comprobaciones de llamadas.

**No tocar**: `src/sim/`, `src/scenes/`, `src/main.ts`, `src/app.ts`, `tests/helpers.ts`.

## Contrato

```ts
// src/audio/synth.ts
export interface Voice {
  stop(): void;
}

export interface SoundSink {
  now(): number;
  tone(freq: number, durationS: number, type?: OscillatorType, slideTo?: number, gain?: number): void;
  toneAt(
    freq: number,
    when: number,
    durationS: number,
    type: OscillatorType,
    gain?: number,
    slideTo?: number,
  ): Voice | null;
  noise(durationS: number, filterFreq: number, slideTo?: number, gain?: number): void;
}

// src/audio/sfx.ts
export type SfxName =
  | 'shotPlayer'
  | 'shotEnemy'
  | 'brickHit'
  | 'rockHit'
  | 'explosionSmall'
  | 'explosionBig'
  | 'powerUpSpawned'
  | 'powerUpTaken'
  | 'extraLife'
  | 'baseDestroyed'
  | 'tallyTick'
  | 'pause';

export const SFX: Record<SfxName, (synth: SoundSink) => void>;

// src/audio/audioBus.ts
export class AudioBus {
  constructor(synth: SoundSink);
  handle(events: readonly SimEvent[]): void;
  play(name: SfxName): void;
}
```

Reglas:
- `tone` y `noise` no hacen nada si el `AudioContext` no existe.
- `toneAt` programa en `when` (nunca antes de `currentTime`) y devuelve un `Voice` para poder pararlo.
- Envolvente con ataque corto y caída exponencial; sin `setTimeout`.
- Bus maestro → `DynamicsCompressor` → destino.
- Máximo 8 voces activas; si se supera, se para la más antigua.
- `shot` de jugador: cuadrada 880 → 220, 80 ms. `shot` enemigo: el mismo efecto a gain 0,3.
- `explosion` pequeña: ruido 800 → 100, 200 ms + golpe grave; grande: 450 ms.
- `powerUpSpawned` y `extraLife` son arpegios programados con `toneAt`.
- `baseDestroyed` añade una nota descendente a la explosión grande.
- `play('tallyTick')` y `play('pause')` quedan disponibles para las escenas.

## Pasos

1. Amplía `Synth` con `toneAt`, `noise`, compresor y límite de voces.
2. Crea `sfx.ts` con el catálogo.
3. Completa `AudioBus.handle` y añade `play`.
4. Escribe `tests/audio.test.ts` y ejecuta la verificación.

## Criterios de aceptación

- [x] Todos los eventos de la tabla de la fase llaman al efecto correcto.
- [x] Los disparos enemigos suenan al 30 % del volumen del jugador.
- [x] `toneAt` devuelve un `Voice` que se puede parar.
- [x] El límite de 8 voces descarta la más antigua.
- [x] `tests/audio.test.ts` usa un doble de `SoundSink` sin `AudioContext`.
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

`tests/audio.test.ts`:
- `shot` de jugador y de enemigo con ganancias distintas;
- `brickHit`, `rockHit`, explosión pequeña y grande;
- `powerUpSpawned`, `powerUpTaken`, `extraLife` y `baseDestroyed`;
- `play('tallyTick')` y `play('pause')`;
- `toneAt` del doble devuelve un `Voice` y `stop` lo registra.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-16 — Implementada y verificada.
