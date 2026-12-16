# T06-07 — Escenas StageIntro, GameOver y menú de título

> **Estado**: ✅ Hecha · **Fase**: [06 — Reglas y flujo de partida](../phases/06-reglas-flujo.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Existen las escenas de intro de nivel y game over, y el título muestra el menú/record definido para la fase 06.

## Depende de

- T06-03 (`hiScore` en `localStorage`; ya hecha)
- T06-04 (fuente bitmap con `¡ Ó É`; ya hecha)

## Contexto mínimo

- [Fase 06 → Escenas](../phases/06-reglas-flujo.md#escenas-srcscenes).
- [Fase 06 → Resueltas](../phases/06-reglas-flujo.md#resueltas-2026-12-15): sin continuar.
- [ADR-0007](../decisions/0007-escenas-servicios.md).

## Archivos

**Crear o modificar**:
- `src/scenes/stageIntroScene.ts` (nuevo)
- `src/scenes/gameOverScene.ts` (nuevo)
- `src/scenes/titleScene.ts`

**No tocar**: `src/main.ts`, `src/editor/editor.ts`, `src/scenes/gameScene.ts` (los tres se adaptan en T06-08), `src/sim/`.

## Contrato

```ts
export interface TitleOptions {
  hiScore: number;
  onStart: () => void;
  onEditor: () => void;
  onUserLevels: () => void;
}

export class StageIntroScene implements Scene {
  constructor(app: App, levelIndex: number, onDone: () => void);
}

export class GameOverScene implements Scene {
  constructor(app: App, score: number, hiScore: number, isNewHiScore: boolean, onDone: () => void);
}

export class TitleScene implements Scene {
  constructor(app: App, opts?: TitleOptions);
}
```

`opts` es opcional a propósito: `main.ts`, `editor.ts` y `gameScene.ts` siguen construyendo `new TitleScene(app)` y esta ficha no los toca. El cableado real con la campaña y el récord llega en T06-08.

StageIntro:
- Fondo gris, texto `NIVEL {levelIndex + 1}` centrado.
- Dura 120 ticks (2 s) o se salta con `Enter`/`Space`; luego llama `onDone()` una vez.

GameOver:
- Muestra `FIN DE LA PARTIDA` (puede subir desde abajo de forma simple o mostrarse fijo; mantenerlo pequeño).
- Si `isNewHiScore`, muestra `¡NUEVO RÉCORD!`.
- Tras ~180 ticks o `Enter`/`Space` llama `onDone()`.

TitleScene:
- Menú con cursor (`ArrowUp/ArrowDown` o W/S) con opciones: `1 JUGADOR`, `NIVELES PROPIOS`, `EDITOR`.
- `1 JUGADOR` llama `opts.onStart()`; `EDITOR` llama `opts.onEditor()`.
- `NIVELES PROPIOS` llama `opts.onUserLevels()` (la selección real llega en fase 09); debe ser seleccionable sin crashear.
- Muestra récord: `HI-SCORE` y el valor de `opts.hiScore` (6 dígitos con ceros, p. ej. `001200`).
- Sin `opts`, estos son los valores por defecto (mantienen el comportamiento actual sin tocar los llamadores):
  - `hiScore: 0`;
  - `onStart`: abre `GameScene` con `BUILTIN_LEVELS[0]`;
  - `onEditor`: abre `EditorScene`;
  - `onUserLevels`: no hace nada.

## Pasos

1. Implementa `StageIntroScene` y `GameOverScene`.
2. Rehaz `TitleScene` para menú + récord usando callbacks, con `opts?` y los valores por defecto indicados.
3. Mantén el estilo visual simple con `drawText` y rectángulos.

## Criterios de aceptación

- [x] StageIntro muestra el nivel y termina por tiempo o Enter/Space.
- [x] GameOver muestra fin de partida y marca récord nuevo cuando corresponde.
- [x] TitleScene permite elegir opciones con teclado y muestra el récord.
- [x] `new TitleScene(app)` sin opciones sigue compilando y funcionando (nivel 0 y editor).
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

No hay tests de escenas/render. Verificación por typecheck/build.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Notas

- No metas lógica de campaña dentro de las escenas; reciben datos/callbacks.
- El acoplamiento de `titleScene.ts` con `GameScene`/`EditorScene` (solo en los valores por defecto) es temporal de compatibilidad: T06-08 pasa los callbacks reales y puede eliminarlo.
- `GameScene` se adaptará en T06-08 a este nuevo `TitleScene`.

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- **No edites otros documentos** (fases, tableros, README).

## Registro de cambios

- 2026-12-16 — Implementadas `StageIntroScene`, `GameOverScene` y menú de título con `TitleOptions` opcional y valores por defecto.
- 2026-12-16 — Contrato ajustado: `TitleOptions` opcional con valores por defecto, para no tocar `main.ts`, `editor.ts` ni `gameScene.ts` (el cableado real es T06-08). Se fijan en `No tocar` los tres archivos.
- 2026-12-15 — Ficha creada.
