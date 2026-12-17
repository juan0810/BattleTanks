# T09-10 — Lista de niveles propios en el título

> **Estado**: ✅ Hecha · **Fase**: [09 — Editor de niveles](../phases/09-editor.md) · **Tipo**: final · **Tamaño**: S · **Issue**: —

## Objetivo

La opción `NIVELES PROPIOS` del título abre una lista con los niveles guardados: se navega con flechas, `Enter` juega el elegido y `Supr` lo borra tras confirmar.

## Depende de

- `T09-08` (fusionada en `main`).

## Contexto mínimo

- [Fase 09](../phases/09-editor.md), sección «Título».
- `src/scenes/titleScene.ts`: `TitleOptions` ya tiene `onUserLevels`; en el camino por defecto (`new TitleScene(app)`) es `() => {}`. El cursor está en la opción 1 = `NIVELES PROPIOS`.
- `src/levels/storage.ts`: `loadUserLevels()`, `deleteUserLevel(name)`.
- `src/campaign.ts`: `createCampaign`; `src/hiscore.ts`: `loadHiScore()`.
- `src/scenes/gameScene.ts`: constructor `(app, campaign, level, seed?, options?)` (T09-09).

## Archivos

**Crear o modificar**:
- `src/scenes/userLevelsScene.ts` (nuevo).
- `src/scenes/titleScene.ts`: conectar `onUserLevels` en el camino por defecto.

**No tocar**: `src/levels/storage.ts`, `src/levels/format.ts`, `src/scenes/gameScene.ts`, cualquier otro archivo.

## Contrato

```ts
// src/scenes/userLevelsScene.ts
export class UserLevelsScene implements Scene {
  /** `levels` por defecto es `loadUserLevels()`. */
  constructor(app: App, levels?: readonly LevelData[]);
}

// src/scenes/titleScene.ts (camino por defecto del constructor)
onUserLevels: () => this.app.scenes.change(new UserLevelsScene(this.app));
```

Comportamiento exacto:

- Lista los niveles recibidos (por defecto `loadUserLevels()`), con su nombre; el cursor va resaltado en amarillo `#e8c020` y se mueve con `ArrowUp`/`ArrowDown`/`KeyW`/`KeyS` en bucle, como el título.
- Con la lista vacía muestra `SIN NIVELES PROPIOS` y `ESC VOLVER`; no responde a `Enter` ni a `Supr`.
- `Enter` (o `Space`) con un nivel seleccionado: `new GameScene(this.app, createCampaign(loadHiScore()), levels[cursor], Date.now())`.
- `Delete` (`Supr`):
  - primer `Supr` sobre un nivel entra en confirmación (`BORRAR? SUPR OTRA VEZ`);
  - segundo `Supr` llama a `deleteUserLevel(level.name)`, quita el nivel de la lista local y recoloca el cursor en el último si quedaba fuera;
  - cualquier otra tecla o mover el cursor cancela la confirmación.
- `Escape` vuelve al título (`new TitleScene(this.app)`).
- `enter`/`exit` no tocan audio (el título tampoco).
- El render usa `drawText` y `SCREEN_W`/`SCREEN_H` como el título; fondo negro y `NIVELES PROPIOS` arriba.

## Pasos

1. Crea `src/scenes/userLevelsScene.ts` con la lista, el cursor, la confirmación de borrado y la salida.
2. En `titleScene.ts`, sustituye el `onUserLevels` vacío del camino por defecto por `new UserLevelsScene(this.app)`.
3. Comprueba a mano: crear y guardar un nivel, ir al título → `NIVELES PROPIOS`, jugarlo, volver y borrarlo.

## Criterios de aceptación

- [x] `NIVELES PROPIOS` en el título abre la lista de `loadUserLevels()`.
- [x] Las flechas/W/S mueven el cursor en bucle y `Enter` juega el nivel seleccionado.
- [x] `Supr` pide confirmación con un segundo `Supr` y borra del `localStorage` y de la lista.
- [x] Lista vacía muestra el aviso y `Esc` vuelve al título.
- [x] Tras borrar el último nivel de la lista no queda cursor fuera de rango.

## Tests obligatorios

No hay tests en Node (`localStorage` es DOM). Comprobación manual en el navegador de los cinco criterios.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-17 — Implementado: `src/scenes/userLevelsScene.ts` y conexión de `onUserLevels` en `src/scenes/titleScene.ts`.
