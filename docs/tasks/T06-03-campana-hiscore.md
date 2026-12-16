# T06-03 — Campaña y récord

> **Estado**: ✅ Hecha · **Fase**: [06 — Reglas y flujo de partida](../phases/06-reglas-flujo.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Hay helpers puros para avanzar la campaña entre niveles y para guardar/cargar el récord en `localStorage`.

## Depende de

- T06-01

## Contexto mínimo

- [Fase 06 → Campaña](../phases/06-reglas-flujo.md#campaña-srccampaignts-nuevo-fuera-de-sim) y [Récord](../phases/06-reglas-flujo.md#récord-srchiscorets).
- [Fase 06 → Resueltas](../phases/06-reglas-flujo.md#resueltas-2026-12-15): sin continuar tras game over.

## Archivos

**Crear o modificar**:
- `src/campaign.ts` (nuevo).
- `src/hiscore.ts` (nuevo).
- `tests/campaign.test.ts` (nuevo).

**No tocar**: `src/sim/`, `src/scenes/`, `src/render/`.

## Contrato

```ts
// src/campaign.ts
import type { LevelData } from './levels/format';
import type { GameState, PlayerSeed } from './sim/types';

export interface Campaign {
  /** Índice de nivel en la campaña (crece sin volver a 0 al completar la lista). */
  levelIndex: number;
  /** Semillas de jugador para el siguiente nivel. */
  players: PlayerSeed[];
  hiScore: number;
}

/** Campaña inicial: nivel 0, 1 jugador con vidas/puntos/arma por defecto. */
export function createCampaign(hiScore: number, playerCount?: number): Campaign;

/** Nivel real a jugar (la lista se recorre en bucle). */
export function campaignLevel(campaign: Campaign, levels: readonly LevelData[]): LevelData;

/** Semillas para pasar a createState al iniciar/reintentar un nivel. */
export function campaignSeeds(campaign: Campaign): PlayerSeed[];

/** Avanza tras ganar el nivel: conserva vidas/puntos/arma y suma +1000 por jugador si baseBrickDamaged es false. */
export function campaignAfterWin(campaign: Campaign, state: GameState): Campaign;

/** Reinicia tras game over: vuelve al nivel 0 con jugadores nuevos y conserva hiScore. */
export function campaignAfterLoss(campaign: Campaign): Campaign;

/** Actualiza hiScore con la puntuación máxima de los jugadores del estado. */
export function campaignWithHiScore(campaign: Campaign, state: GameState): Campaign;
```

Detalles:
- `campaignAfterWin` incrementa `levelIndex` en 1, copia `lives/score/weaponLevel` de `state.players` (sin kills) y suma 1000 al score de cada jugador si `state.baseBrickDamaged === false`.
- `campaignAfterLoss` devuelve `createCampaign(campaign.hiScore, campaign.players.length)`.
- `campaignLevel` usa módulo: `levels[campaign.levelIndex % levels.length]`.
- No lee ni escribe `localStorage`.

```ts
// src/hiscore.ts
export const HISCORE_KEY = 'battletanks.hiScore';
export function loadHiScore(): number;
export function saveHiScore(score: number): void;
```

- `loadHiScore` devuelve 0 si no hay valor, si no es número o si `localStorage` falla.
- `saveHiScore` guarda solo si `score` es mayor que el récord actual; ignora errores de `localStorage`.

## Pasos

1. Implementa `campaign.ts` como funciones puras.
2. Implementa `hiscore.ts` con `try/catch`.
3. Añade tests.

## Criterios de aceptación

- [x] `campaignAfterWin` conserva vidas/puntos/arma, resetea implícitamente kills (no están en PlayerSeed), incrementa levelIndex y aplica la bonificación solo cuando `baseBrickDamaged` es false.
- [x] `campaignAfterLoss` vuelve a nivel 0 con valores iniciales y mantiene hiScore.
- [x] `campaignLevel` cicla la lista de niveles.
- [x] `loadHiScore/saveHiScore` toleran errores de storage.
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

`tests/campaign.test.ts`:
- campaña inicial (nivel 0, 1 jugador, valores por defecto).
- avanzar tras ganar conserva vidas/puntos/arma y aplica bonificación de 1000 si `baseBrickDamaged` es false; no la aplica si es true.
- tras perder vuelve a nivel 0 con estado limpio pero conserva hiScore.
- `campaignLevel` vuelve al primero al pasar el final (levelIndex creciente).
- `campaignWithHiScore` toma el máximo entre hiScore actual y score de jugadores.

(No hace falta testear `localStorage` real; las funciones de hiscore son pequeñas y con try/catch.)

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Notas

- La campaña vive fuera de `sim/` (decisión de la fase 06).

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- **No edites otros documentos** (fases, tableros, README).

## Registro de cambios

- 2026-12-15 — Ficha creada.
- 2026-12-16 — Implementados helpers de campaña/récord y tests; verificación completa en verde.
