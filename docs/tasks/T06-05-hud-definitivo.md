# T06-05 — HUD definitivo

> **Estado**: ✅ Hecha · **Fase**: [06 — Reglas y flujo de partida](../phases/06-reglas-flujo.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

El HUD muestra los enemigos pendientes, las vidas de reserva, la puntuación y una bandera con el número de nivel.

## Depende de

- T06-01 (usa `state.levelIndex`)

## Contexto mínimo

- [Fase 06 → HUD](../phases/06-reglas-flujo.md#hud-renderhudts).
- [HUD actual](../../src/render/hud.ts).

## Archivos

**Crear o modificar**:
- `src/render/hud.ts`
- `tests/hud.test.ts` (solo si se añaden helpers puros; mantener los existentes)

**No tocar**: `renderer.ts`, `scenes/`, `sim/`.

## Contrato

Mantener exports existentes (`starFrame`, `pendingEnemyIcons`, `reserveLives`, `drawHud`).

```ts
export function drawHud(ctx: CanvasRenderingContext2D, state: GameState, enemyIcon?: CanvasImageSource): void;
```

Comportamiento de `drawHud`:
- Iconos de enemigos pendientes como hoy (2 columnas × 8 px, desde arriba).
- Debajo, etiqueta `I-P` y el número de vidas de reserva del jugador 0 (`reserveLives(state,0)`).
- Una bandera/indicador de nivel con el número `state.levelIndex + 1` (nivel humano).
- Etiqueta `PTS` y `state.players[0].score`.
- Usa `drawText` para el texto; no hardcodear coordenadas que pisen los iconos.

La posición exacta puede ajustarse, pero debe caber en el panel lateral (`HUD_X`..`SCREEN_W`).

## Pasos

1. Añade el dibujo del número de nivel (bandera simple dibujada por código + número, o texto `NIV`/bandera mínima).
2. Cambia `VIDAS` por `I-P` según la fase.
3. Mantén compatibilidad con los tests existentes.

## Criterios de aceptación

- [x] Muestra iconos pendientes, `I-P` con reserva, nivel (`levelIndex+1`) y puntos.
- [x] No rompe `starFrame`/`pendingEnemyIcons`/`reserveLives`.
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

Mantener `tests/hud.test.ts` existente. Añadir solo si se extrae un helper puro (por ejemplo formateo/valor de nivel mostrado). No testear canvas.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Notas

- La bandera puede ser un rectángulo simple con un mástil en canvas; evita assets.

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- **No edites otros documentos** (fases, tableros, README).

## Registro de cambios

- 2026-12-15 — Ficha creada.
- 2026-12-16 — HUD actualizado: `I-P`, indicador de nivel (`levelIndex+1`) y puntos; verificación completa en verde.
