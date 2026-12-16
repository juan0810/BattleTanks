# T08-04 — Integración del audio en las escenas

> **Estado**: ✅ Hecha · **Fase**: [08 — Audio](../phases/08-audio.md) · **Tipo**: final · **Tamaño**: S · **Issue**: —

## Objetivo

La intro, el recuento, el game over y el récord suenan con sus piezas, y la partida controla el motor del tanque sin tocar la simulación.

## Depende de

- `T08-01`, `T08-02` y `T08-03` (fusionadas en `main`).

## Contexto mínimo

- [Fase 08 → Música y Motor](../phases/08-audio.md#música-audiomusicts) y [Resueltas](../phases/08-audio.md#resueltas-2026-12-16).

## Archivos

**Crear o modificar**:
- `src/scenes/gameScene.ts`: motor según `moveTicks`, silencio en pausa/salida y parada al terminar.
- `src/scenes/stageIntroScene.ts`: música de intro.
- `src/scenes/tallyScene.ts`: música de recuento y «tic» al revelar cada fila.
- `src/scenes/gameOverScene.ts`: música de game over o de récord.

**No tocar**: `src/sim/`, `src/audio/`, `src/main.ts`, `tests/helpers.ts`.

## Contrato

- `StageIntroScene.enter()` reproduce `SONGS.intro` y `exit()` la para.
- `TallyScene.enter()` reproduce `SONGS.tally`; cada fila revelada llama a `audio.play('tallyTick')`; `exit()` para la música.
- `GameOverScene.enter()` reproduce `SONGS.hiScore` si hay récord y `SONGS.gameOver` si no; `exit()` para la música.
- `GameScene` compara el `moveTicks` del tanque del jugador con el del tick anterior y llama a `audio.setEngine(moving)`; en pausa, confirmación de salida o fin llama a `audio.stopEngine()`.
- `GameScene.enter()` para cualquier música que hubiera y `exit()` para motor y música.
- La simulación no cambia: no se añaden campos ni eventos.

## Pasos

1. Conecta la música de intro, recuento y game over.
2. Conecta el motor en `GameScene`.
3. Comprueba que las transiciones paran la música y el motor.
4. Ejecuta la verificación completa.

## Criterios de aceptación

- [x] La intro, el recuento y el game over tienen música y se para al cambiar de escena.
- [x] El récord usa su propia pieza.
- [x] El motor suena al moverse, cambia al parar y se silencia en pausa.
- [x] Al morir o terminar el nivel el motor se para.
- [x] La partida y el determinismo no cambian.
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

No hay tests nuevos de escenas (dependen de canvas y `App`). La lógica pura ya está cubierta en `tests/audio.test.ts`, `tests/music.test.ts` y `tests/audioSettings.test.ts`; los tests existentes deben seguir pasando.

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
