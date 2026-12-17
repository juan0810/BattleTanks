# T09-09 — Probar y volver: `GameScene` en modo prueba

> **Estado**: ✅ Hecha · **Fase**: [09 — Editor de niveles](../phases/09-editor.md) · **Tipo**: contrato · **Tamaño**: S · **Issue**: —

## Objetivo

Con `T` en el editor se juega el nivel en edición; al terminar o salir con `Esc` se vuelve al editor con el modelo intacto y sin repartir recuento ni tocar el récord.

## Depende de

- `T09-08` (fusionada en `main`).

## Contexto mínimo

- [Fase 09](../phases/09-editor.md), sección «Escena»: «Probar: abre `GameScene` con el nivel en edición; al terminar o con `Esc`, vuelve al editor con el modelo intacto».
- `src/scenes/gameScene.ts` actual: constructor `(app, campaign, level, seed = Date.now())`; `Esc` pide confirmación y al aceptar va a `TitleScene`; al ganar o perder guarda récord y abre `TallyScene` / `GameOverScene`.
- `src/campaign.ts`: `createCampaign(hiScore)`.
- `src/hiscore.ts`: `loadHiScore()`.
- `T09-02`: `toLevel`; `T09-04`: `EditorScene(app, model?)`.

## Archivos

**Crear o modificar**:
- `src/scenes/gameScene.ts`: opción `onExit` (tipo nuevo y constructor).
- `src/editor/editor.ts`: tecla `T`.

**No tocar**: `tallyScene.ts`, `gameOverScene.ts`, `stageIntroScene.ts`, `titleScene.ts`, `campaign.ts`, `hiscore.ts`, cualquier otro archivo.

## Contrato

```ts
// src/scenes/gameScene.ts
export interface GameSceneOptions {
  /**
   * Si existe, la partida es una prueba del editor: al salir con Esc o al terminar
   * se llama a `onExit` en lugar de ir al título, al recuento o a game over,
   * sin guardar récord.
   */
  onExit?: () => void;
}

export class GameScene implements Scene {
  constructor(
    app: App,
    campaign: Campaign,
    level: LevelData,
    seed?: number,
    options?: GameSceneOptions,
  );
}
```

Comportamiento exacto:

- El constructor sigue admitiendo las llamadas actuales de 3 o 4 argumentos; `options` por defecto `{}`.
- Salir con `Esc` y confirmar (`Enter`):
  - con `onExit`, llama a `onExit()` en lugar de `this.app.scenes.change(new TitleScene(this.app))`;
  - sin `onExit`, igual que hasta ahora.
- Al ganar o perder (`finishWon`/`finishLost`) con `onExit`:
  - marca `ended = true`, para el motor y la música (como `exit()`), llama a `onExit()` y **no** guarda récord, **no** abre `TallyScene` ni `GameOverScene` ni `StageIntroScene`.
- En el editor, `KeyT` (con cualquier panel cerrado y sin diálogo abierto):
  - `this.app.scenes.change(new GameScene(this.app, createCampaign(loadHiScore()), toLevel(this.model), Date.now(), { onExit: () => this.app.scenes.change(new EditorScene(this.app, this.model)) }))`;
  - el modelo es el mismo objeto: al volver tiene los mismos tiles, oleada, nombre y pincel;
  - no cambia el estado de guardado (`dirty` se conserva).
- `Esc` en el editor sigue yendo al título (con el aviso de T09-08 si hay cambios).

## Pasos

1. Añade `GameSceneOptions` y el quinto parámetro del constructor en `gameScene.ts`.
2. Usa `onExit` en la confirmación de salida y en `finishWon`/`finishLost`.
3. Añade `KeyT` en `editor.ts`.
4. Comprueba a mano: probar, salir con Esc, ganar y perder, y volver al editor en los tres casos.

## Criterios de aceptación

- [x] `T` inicia una partida con el nivel en edición.
- [x] `Esc` + `Enter` vuelve al editor con el mismo modelo y sin tocar `localStorage` ni el récord.
- [x] Ganar o perder en modo prueba vuelve al editor sin recuento, sin game over y sin guardar `hiScore`.
- [x] Los llamadores actuales de `GameScene` (título, intro, recuento) siguen funcionando igual.

## Tests obligatorios

No hay tests en Node (escenas con canvas). Comprobación manual en el navegador de los cuatro puntos anteriores.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-17 — Implementado: `GameSceneOptions.onExit` en `src/scenes/gameScene.ts` y tecla `T` en `src/editor/editor.ts`.
