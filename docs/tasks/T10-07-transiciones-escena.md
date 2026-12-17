# T10-07 — Transiciones entre escenas: cortinilla vertical de 0,3 s

> **Estado**: ✅ Hecha · **Fase**: [10 — Contenido y pulido](../phases/10-contenido-pulido.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

`SceneManager` centraliza el cambio de escena con una cortinilla negra vertical de 18 ticks (0,3 s a 60 Hz): cierra sobre la escena vieja, hace `exit()`/`enter()`, y abre sobre la nueva, congelando las actualizaciones durante la transición.

## Depende de

- —

## Contexto mínimo

- [Fase 10](../phases/10-contenido-pulido.md), sección «Pulido visual»: «Transiciones entre escenas: cortinilla vertical de 0,3 s».
- `src/core/scenes.ts`: `Scene` (`enter?`, `exit?`, `update`, `render`) y `SceneManager` con `change(scene)` inmediato, `update()` y `render(ctx, alpha)`.
- `src/main.ts` llama a `app.scenes.update()` una vez por tick de 60 Hz y a `app.scenes.render(ctx, alpha)` por fotograma; también llama a `app.scenes.change(new TitleScene(app))` al arrancar, cuando todavía no hay escena.
- `src/render/layout.ts`: `SCREEN_W = 256`, `SCREEN_H = 224`.
- `tests/core.test.ts` cubre `rng` y `FixedLoop`; los tests de escenas pueden usar objetos `Scene` falsos sin DOM.

## Archivos

**Crear o modificar**:
- `src/core/scenes.ts`: transición en `SceneManager`.
- `tests/core.test.ts`: tests nuevos de `SceneManager`.

**No tocar**: escenas concretas, `src/main.ts`, `src/render/layout.ts`, cualquier otro archivo.

## Contrato

```ts
// src/core/scenes.ts
export const TRANSITION_HALF_TICKS = 9;

export class SceneManager {
  /** Escena actual (expuesta en solo lectura). */
  get current(): Scene | null;
  change(scene: Scene): void;
  update(): void;
  render(ctx: CanvasRenderingContext2D, alpha: number): void;
}
```

Comportamiento exacto:

- **Arranque**: si `change(scene)` se llama sin escena actual (`current === null`), no hay transición: asigna `current = scene` y llama a `scene.enter()` en el acto (la siguiente llamada a `update()` ya actualiza la escena).
- **`change(scene)` con escena actual y sin transición en curso**: guarda `scene` como pendiente y empieza la fase de cierre (`tick = 0`). La escena actual sigue siendo la visible.
  - Si ya hay una transición en curso (en cierre o en apertura), sustituye la escena pendiente por `scene` y reinicia la fase de cierre con `tick = 0` (la escena actual no recibe `exit()` hasta que termine el cierre).
  - No llama a `exit()` ni a `enter()` en el momento de `change`.
- **`update()`**:
  - Sin transición: llama a `current?.update()`.
  - En transición: **no** llama a `update()` de ninguna escena; avanza `tick`.
    - Fase de cierre: al llegar a `TRANSITION_HALF_TICKS` (9), llama a `current?.exit()`, asigna `current = pending`, `pending = null`, llama a `current.enter()`, pasa a fase de apertura con `tick = 0`.
    - Fase de apertura: al llegar a `TRANSITION_HALF_TICKS` (9), termina la transición (estado normal). La escena nueva no se actualiza en ese mismo tick; su primer `update()` es en la siguiente llamada a `SceneManager.update()`.
  - Duración total: 9 + 9 = 18 ticks = 0,3 s a 60 Hz.
- **`render(ctx, alpha)`**:
  - Dibuja `current?.render(ctx, alpha)`.
  - Si hay transición activa, pinta encima una cortinilla negra vertical anclada arriba: `ctx.fillStyle = '#000000'` y `ctx.fillRect(0, 0, SCREEN_W, Math.ceil(SCREEN_H * p))`, con `p = tick / TRANSITION_HALF_TICKS` en cierre y `p = 1 - tick / TRANSITION_HALF_TICKS` en apertura (si `p <= 0`, no pinta rectángulo). En la fase de apertura se ve la escena nueva debajo según baja la cortinilla.
  - `src/core/scenes.ts` importa `SCREEN_W` y `SCREEN_H` de `../render/layout`.
- El resto de la API (`Scene`, `change`, `update`, `render`) y todas las llamadas existentes `this.app.scenes.change(new ...)` siguen funcionando sin cambios en las escenas.

## Pasos

1. Implementa la máquina de estados de transición (normal → cierre → apertura → normal) en `SceneManager`.
2. Añade el dibujo de la cortinilla en `render`.
3. Añade los tests con escenas falsas en `tests/core.test.ts`.

## Criterios de aceptación

- [x] El primer `change` sin escena actual entra sin transición.
- [x] Un `change` posterior congela a la escena vieja 9 ticks, llama a su `exit()`, entra la nueva con `enter()` y la congela 9 ticks más antes de actualizarla.
- [x] `change` durante una transición sustituye el destino y reinicia el cierre.
- [x] La cortinilla tapa toda la pantalla en el punto de cambio y se abre en la fase de apertura.
- [x] La API y los tests existentes siguen pasando.
- [x] La verificación completa pasa.

## Tests obligatorios

`tests/core.test.ts` (escena falsa con contadores de `enter`, `exit`, `update`, `render`):
- `change(A)` con el gestor vacío llama a `A.enter()` al instante; cada `update()` llama una vez a `A.update()`;
- `change(A)` y luego `change(B)`: en los primeros 9 `update()` ni A ni B se actualizan (A.update = 0, B.update = 0); en el 9.º `update()` se llama a `A.exit()` y a `B.enter()` (en ese orden); `current` es B desde ese momento;
- tras 18 `update()` desde `change(B)` la transición ha terminado y `B.update` sigue a 0; el 19.º `update()` llama a `B.update()` una vez; `A.update` sigue a 0 durante todo el proceso;
- `change(B)` seguido de `change(C)` en la misma transición: el destino final es C, `B.enter()` no se llama y `A.exit()`/`C.enter()` se llaman una sola vez;
- `current` es `null` antes del primer `change` y la escena actual después;
- el orden de eventos es `A.exit` antes de `B.enter`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-17 — Ficha creada.
- 2026-12-17 — Implementada transición de cortinilla en `SceneManager` y tests asociados.
