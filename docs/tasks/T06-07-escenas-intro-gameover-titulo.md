# T06-07 — Escenas StageIntro, GameOver y menú de título

> **Estado**: ⬜ Pendiente · **Fase**: [06 — Reglas y flujo de partida](../phases/06-reglas-flujo.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Existen las escenas de intro de nivel y game over, y el título muestra el menú/record definido para la fase 06.

## Depende de

- T06-03
- T06-04

## Contexto mínimo

- [Fase 06 → Escenas](../phases/06-reglas-flujo.md#escenas-srcscenes).
- [Fase 06 → Resueltas](../phases/06-reglas-flujo.md#resueltas-2026-12-15): sin continuar.
- [ADR-0007](../decisions/0007-escenas-servicios.md).

## Archivos

**Crear o modificar**:
- `src/scenes/stageIntroScene.ts` (nuevo)
- `src/scenes/gameOverScene.ts` (nuevo)
- `src/scenes/titleScene.ts`

**No tocar**: `gameScene.ts` (se integra en T06-08), `sim/`.

## Contrato

```ts
export class StageIntroScene implements Scene {
  constructor(app: App, levelIndex: number, onDone: () => void);
}

export class GameOverScene implements Scene {
  constructor(app: App, score: number, hiScore: number, isNewHiScore: boolean, onDone: () => void);
}
```

StageIntro:
- Fondo gris, texto `NIVEL {levelIndex + 1}` centrado.
- Dura 120 ticks (2 s) o se salta con `Enter`/`Space`; luego llama `onDone()` una vez.

GameOver:
- Muestra `FIN DE LA PARTIDA` (puede subir desde abajo de forma simple o mostrarse fijo; mantenerlo pequeño).
- Si `isNewHiScore`, muestra `¡NUEVO RÉCORD!`.
- Tras ~180 ticks o `Enter`/`Space` llama `onDone()`.

TitleScene:
- Menú con cursor (`ArrowUp/ArrowDown` o W/S) con opciones: `1 JUGADOR`, `NIVELES PROPIOS`, `EDITOR`.
- `1 JUGADOR` llama a `onStartCampaign()` pasado por constructor o inicia la campaña mediante callback proporcionado; para no acoplar a GameScene aquí, cambia el constructor a `constructor(app: App, opts: { hiScore: number; onStart: () => void; onEditor: () => void; onUserLevels: () => void })`.
- `EDITOR` llama `onEditor()`.
- `NIVELES PROPIOS` puede mostrar mensaje breve o llamar `onUserLevels()` (la selección real llega en fase 09); debe ser seleccionable sin crashear.
- Muestra récord (`HI-SCORE` / valor).

## Pasos

1. Implementa `StageIntroScene` y `GameOverScene`.
2. Rehaz `TitleScene` para menú + récord usando callbacks.
3. Mantén el estilo visual simple con `drawText` y rectángulos.

## Criterios de aceptación

- [ ] StageIntro muestra el nivel y termina por tiempo o Enter/Space.
- [ ] GameOver muestra fin de partida y marca récord nuevo cuando corresponde.
- [ ] TitleScene permite elegir opciones con teclado y muestra el récord.
- [ ] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

No hay tests de escenas/render. Verificación por typecheck/build.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Notas

- No metas lógica de campaña dentro de las escenas; reciben datos/callbacks.
- `GameScene` se adaptará en T06-08 a este nuevo `TitleScene`.

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- **No edites otros documentos** (fases, tableros, README).

## Registro de cambios

- 2026-12-15 — Ficha creada.
