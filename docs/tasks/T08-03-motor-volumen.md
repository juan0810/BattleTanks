# T08-03 — Motor, volumen, silencio y persistencia

> **Estado**: ✅ Hecha · **Fase**: [08 — Audio](../phases/08-audio.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

El tanque del jugador tiene un zumbido de motor que cambia al moverse, y `M`, `+` y `-` controlan el sonido y se recuerdan al recargar.

## Depende de

- `T08-02` (fusionada en `main`).

## Contexto mínimo

- [Fase 08 → Motor y Control](../phases/08-audio.md#motor) y [Resueltas](../phases/08-audio.md#resueltas-2026-12-16).

## Archivos

**Crear o modificar**:
- `src/audio/synth.ts`: `setEngine`, `stopEngine`, `getVolume`, `isMuted`, `setMuted`.
- `src/audio/settings.ts` (nuevo): carga, guardado y cambios puros.
- `src/audio/audioBus.ts`: delegar `setEngine`/`stopEngine`.
- `src/main.ts`: cargar ajustes y atender `M`, `+` y `-`.
- `tests/audioSettings.test.ts` (nuevo) y `tests/audio.test.ts` (delegación del motor).

**No tocar**: `src/sim/`, `src/scenes/`, `tests/helpers.ts`.

## Contrato

```ts
// src/audio/synth.ts
setEngine(moving: boolean): void;
stopEngine(): void;
getVolume(): number;
isMuted(): boolean;
setMuted(muted: boolean): void;

// src/audio/settings.ts
export const AUDIO_SETTINGS_KEY = 'battletanks.audio';
export interface AudioSettings {
  volume: number;
  muted: boolean;
}
export const DEFAULT_AUDIO_SETTINGS: AudioSettings;
export function clampVolume(value: number): number;
export function loadAudioSettings(): AudioSettings;
export function saveAudioSettings(settings: AudioSettings): void;
export function withVolume(settings: AudioSettings, delta: number): AudioSettings;
export function withMuted(settings: AudioSettings, muted: boolean): AudioSettings;
```

Reglas:
- Motor: oscilador de diente de sierra grave con LFO; parado ~55 Hz y en marcha ~78 Hz, con ganancia baja.
- `stopEngine` para el oscilador y deja el motor apagado.
- Silencio: el gain maestro pasa a 0 sin perder el volumen elegido.
- Persistencia en `localStorage` con `try/catch`; JSON `{ volume, muted }`.
- `M` alterna el silencio; `+` y `-` cambian el volumen en pasos de 0,1 y lo limitan a `[0, 1]`.
- Los ajustes se aplican al `Synth` al arrancar.

## Pasos

1. Añade el motor y el control de silencio al `Synth`.
2. Crea `settings.ts` con funciones puras.
3. Conecta `AudioBus`, `main.ts` y el teclado.
4. Escribe `tests/audioSettings.test.ts` y ejecuta la verificación.

## Criterios de aceptación

- [x] El motor cambia de tono al moverse y se para con `stopEngine`.
- [x] `M` silencia al momento y el estado se guarda.
- [x] `+` y `-` cambian el volumen y lo limitan.
- [x] Al recargar se recuperan volumen y silencio.
- [x] Un fallo de `localStorage` no rompe el juego.
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

`tests/audioSettings.test.ts`:
- `clampVolume` con negativos, 0, 0,5 y mayores que 1;
- `withVolume` y `withMuted` no mutan la entrada;
- `saveAudioSettings` + `loadAudioSettings` con `localStorage` falso;
- JSON inválido y valores fuera de rango devuelven los valores por defecto/clamp;
- sin `localStorage` no lanza.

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
