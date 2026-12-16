# T08-02 — Secuenciador y las cuatro piezas

> **Estado**: ✅ Hecha · **Fase**: [08 — Audio](../phases/08-audio.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

Existe un secuenciador que programa notas con `AudioContext.currentTime` y cuatro piezas originales: intro, recuento/victoria, game over y récord.

## Depende de

- `T08-01` (fusionada en `main`).

## Contexto mínimo

- [Fase 08 → Música](../phases/08-audio.md#música-audiomusicts) y [Resueltas](../phases/08-audio.md#resueltas-2026-12-16).
- [ADR-0004](../decisions/0004-contenido-original-procedural.md): composiciones propias.

## Archivos

**Crear o modificar**:
- `src/audio/music.ts`: `Note`, `Song`, `secondsPerStep`, `scheduleNotes`, `scheduleSong`, `Music`.
- `src/audio/songs.ts` (nuevo): `SONGS`.
- `src/audio/synth.ts`: `ready()`.
- `src/audio/audioBus.ts`: `playMusic` y `stopMusic`.
- `src/main.ts`: construir `Music` y pasarlo a `AudioBus`.
- `tests/music.test.ts` (nuevo): tiempos puros y programación.

**No tocar**: `src/sim/`, `src/scenes/`, `tests/helpers.ts`.

## Contrato

```ts
// src/audio/music.ts
export type Note = [freq: number, steps: number];
export interface Song {
  lead: Note[];
  bass?: Note[];
}
export interface ScheduledNote {
  freq: number;
  start: number;
  duration: number;
  voice: 'lead' | 'bass';
}
export function secondsPerStep(bpm: number): number;
export function scheduleNotes(notes: readonly Note[], bpm: number, start: number): ScheduledNote[];
export function scheduleSong(song: Song, bpm: number, start: number): ScheduledNote[];

export class Music {
  constructor(synth: SoundSink & { ready(): boolean });
  play(song: Song, bpm: number): void;
  stop(): void;
}

// src/audio/songs.ts
export const SONGS: Record<'intro' | 'tally' | 'gameOver' | 'hiScore', Song>;
```

Reglas:
- Un **paso** es una semicorchea: `secondsPerStep(bpm) = 60 / bpm / 4`.
- `scheduleNotes` avanza el tiempo con las notas de silencio (`freq = 0`) y no las devuelve.
- `scheduleSong` devuelve primero la melodía y luego el bajo; la melodía usa cuadrada y el bajo triangular.
- `Music.play` para lo anterior, comprueba `ready()` y programa desde `now() + 0,05 s`; si no está listo, no programa nada.
- `Music.stop` para todas las voces programadas.
- Las cuatro piezas son originales y duran aproximadamente 4 s (intro), 3 s (recuento), 4 s (game over) y 3 s (récord).

## Pasos

1. Implementa las funciones puras de tiempo y el secuenciador.
2. Compón `SONGS`.
3. Añade `playMusic`/`stopMusic` a `AudioBus` y actualiza `main.ts`.
4. Escribe `tests/music.test.ts` y ejecuta la verificación.

## Criterios de aceptación

- [x] `secondsPerStep(120) === 0.125`.
- [x] Los silencios avanzan el tiempo pero no generan notas.
- [x] `Music.play` no programa si `ready()` es false.
- [x] `Music.stop` para todas las voces.
- [x] Hay cuatro piezas originales y ninguna usa archivos externos.
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

`tests/music.test.ts`:
- `secondsPerStep` a 120 y 150 bpm;
- `scheduleNotes` con nota, silencio y nota: posiciones y duraciones;
- `scheduleSong` incluye melodía y bajo;
- `Music.play` con doble listo y no listo;
- `Music.stop` llama a `stop` de cada `Voice`.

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
