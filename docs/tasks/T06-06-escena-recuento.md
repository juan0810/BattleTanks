# T06-06 — Escena de recuento

> **Estado**: ✅ Hecha · **Fase**: [06 — Reglas y flujo de partida](../phases/06-reglas-flujo.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Existe una escena de recuento que muestra las bajas por tipo de enemigo, el total y la bonificación, y luego cede el control mediante un callback.

## Depende de

- T06-01
- T06-03
- T06-04

## Contexto mínimo

- [Fase 06 → Escenas / Tally](../phases/06-reglas-flujo.md#escenas-srcscenes).
- [Fase 06 → Resueltas](../phases/06-reglas-flujo.md#resueltas-2026-12-15): bonificación +1000 si `baseBrickDamaged === false` y solo al ganar.
- [ADR-0007](../decisions/0007-escenas-servicios.md).

## Archivos

**Crear o modificar**:
- `src/scenes/tallyScene.ts` (nuevo)

**No tocar**: `gameScene.ts`, `titleScene.ts`, `sim/`.

## Contrato

```ts
import type { App } from '../app';
import type { Scene } from '../core/scenes';
import type { GameState } from '../sim/types';

export class TallyScene implements Scene {
  constructor(
    app: App,
    state: GameState,
    options: { won: boolean; onDone: () => void },
  );
  update(): void;
  render(ctx: CanvasRenderingContext2D): void;
}
```

Comportamiento:
- Muestra `NIVEL {state.levelIndex + 1}` y una tabla por tipo (`basic`, `fast`, `rapid`, `armored`) con `kills * SCORE_BY_KIND` del jugador 0.
- Revela filas de una en una (p. ej. cada ~20 ticks) con un sonido por fila usando `app.audio`/`synth` solo si ya hay una forma simple disponible; si no, basta la revelación visual sin sonido nuevo.
- Muestra total de puntos del nivel y, si `options.won` y `!state.baseBrickDamaged`, una línea de bonificación `BONUS 1000`.
- No modifica `state` ni la campaña; solo muestra.
- Al terminar de revelar (o al pulsar `Enter`/`Space`), llama `options.onDone()` una sola vez.
- `Escape` también permite saltar/continuar llamando `onDone()`.

## Pasos

1. Crea `TallyScene` con temporizador interno de revelación.
2. Dibuja con `drawText` y constantes de layout/puntos (`SCORE_BY_KIND`).
3. Llama `onDone()` al finalizar o saltar.

## Criterios de aceptación

- [x] Muestra kills por tipo y total del jugador 0.
- [x] Muestra la bonificación solo cuando `won` es true y `baseBrickDamaged` es false.
- [x] `Enter`/`Space`/`Escape` o el fin de la animación dispara `onDone()` una sola vez.
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

No hay tests de render/canvas. La lógica de cálculo mostrada usa `SCORE_BY_KIND` y `state.players[0].kills`; no duplicar lógica de reglas.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Notas

- Mantén la escena pequeña; evita introducir estado global.
- El sonido por fila es opcional en esta ficha; no añadas archivos de audio.

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- **No edites otros documentos** (fases, tableros, README).

## Registro de cambios

- 2026-12-16 — Implementada `TallyScene` (recuento por tipo, bonus condicional y salida por `onDone()` una sola vez).
- 2026-12-15 — Ficha creada.
