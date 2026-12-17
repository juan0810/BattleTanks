# T09-03 — Entrada: ratón escalado y atajos con Ctrl

> **Estado**: ✅ Hecha · **Fase**: [09 — Editor de niveles](../phases/09-editor.md) · **Tipo**: contrato · **Tamaño**: S · **Issue**: —

## Objetivo

Existen `input/mouse.ts` (posición lógica del puntero y botones) y `Keyboard.consumeShortcut` para combos con Ctrl/Cmd, y las escenas reciben el ratón por `App`.

## Depende de

- —

## Contexto mínimo

- [Fase 09](../phases/09-editor.md), sección «Escena (`src/editor/editor.ts`)»: «Ratón (`input/mouse.ts`, nuevo)».
- `src/main.ts` escala el canvas por enteros con `canvas.style.width/height` (`fitCanvas`).
- `src/input/keyboard.ts` trabaja con `e.code` y no mira modificadores; por eso `Ctrl+Z` hoy se confunde con `Z`.

## Archivos

**Crear o modificar**:
- `src/input/mouse.ts` (nuevo).
- `src/input/keyboard.ts`: `consumeShortcut`.
- `src/app.ts`: `mouse: Mouse`.
- `src/main.ts`: crear, conectar y pasar el ratón; `endTick`.
- `tests/mouse.test.ts` (nuevo).

**No tocar**: escenas, editor, simulación, render, audio.

## Contrato

```ts
// src/input/mouse.ts
export interface MouseRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface MouseState {
  /** Posición en píxeles lógicos del juego (0..SCREEN_W-1, 0..SCREEN_H-1). */
  x: number;
  y: number;
  /** Botón izquierdo pulsado. */
  left: boolean;
  /** Botón derecho pulsado. */
  right: boolean;
}

/** Convierte coordenadas de cliente (CSS) a píxeles lógicos teniendo en cuenta la escala del canvas. */
export function toLogical(
  clientX: number,
  clientY: number,
  rect: MouseRect,
  screenW?: number,
  screenH?: number,
): { x: number; y: number };

export class Mouse {
  /** Escucha mousedown, mouseup, mousemove, mouseleave, contextmenu y blur en el canvas. */
  attach(target: HTMLCanvasElement): void;
  /** Estado del ratón para el tick actual. */
  state(): MouseState;
  /** ¿Se pulsó ese botón desde la última consulta? */
  consumeDown(button: 'left' | 'right'): boolean;
  /** Descarta las pulsaciones no consumidas; llamar al final de cada tick. */
  endTick(): void;
}

// src/input/keyboard.ts (método nuevo)
/** ¿Se pulsó Ctrl/Cmd + `code` desde la última consulta? */
consumeShortcut(code: string): boolean;

// src/app.ts
export interface App {
  // …campos actuales…
  mouse: Mouse;
}
```

Comportamiento exacto:

- `toLogical`:
  - `x = Math.floor(((clientX - rect.left) * screenW) / rect.width)`, igual para `y`; `screenW`/`screenH` por defecto `SCREEN_W`/`SCREEN_H`;
  - recorta a `0..screenW-1` y `0..screenH-1`;
  - si `rect.width` o `rect.height` es 0 o negativo devuelve `{ x: 0, y: 0 }`.
- `Mouse`:
  - botón izquierdo = `button === 0`, derecho = `button === 2`;
  - `contextmenu` en el canvas hace `preventDefault()` para que el botón derecho no abra el menú;
  - `mousemove` guarda las coordenadas de cliente; `state()` las convierte con `target.getBoundingClientRect()` en cada llamada (así un redimensionado no la descoloca);
  - `mouseleave` y `blur` sueltan los dos botones;
  - `consumeDown` devuelve `true` una sola vez por pulsación; `endTick` vacía las pendientes.
- `Keyboard`:
  - en `keydown`, si `e.ctrlKey || e.metaKey`: apunta el `e.code` como atajo y no lo mete en `justPressed` ni lo trata como dirección/disparo;
  - `consumeShortcut(code)` devuelve `true` una sola vez; `endTick` lo vacía;
  - el resto del comportamiento no cambia y `consume(code)` sigue igual para teclas sin modificador.
- `main.ts`: crea `const mouse = new Mouse()`, llama a `mouse.attach(canvas)`, lo añade al objeto `app` y en el bucle llama a `mouse.endTick()` justo después de `keyboard.endTick()`.

## Pasos

1. Crea `src/input/mouse.ts` con `toLogical` y la clase `Mouse`.
2. Añade `consumeShortcut` y el manejo de Ctrl/Cmd en `keyboard.ts`.
3. Añade `mouse` a `App` y conéctalo en `main.ts`.
4. Escribe `tests/mouse.test.ts` para `toLogical`.

## Criterios de aceptación

- [x] `toLogical` acierta con escala entera y con offsets del canvas, y recorta a los bordes.
- [x] El botón derecho no abre el menú contextual sobre el canvas.
- [x] `Ctrl+Z`/`Ctrl+Y`/`Cmd+Z`/`Cmd+Y` llegan por `consumeShortcut` y no disparan `consume('KeyZ')`/`consume('KeyY')`.
- [x] El resto de la entrada (teclado, simulación, escenas) sigue igual.

## Tests obligatorios

`tests/mouse.test.ts`:
- `toLogical(100, 50, { left: 100, top: 50, width: 768, height: 672 })` es `{ x: 0, y: 0 }` (escala 3) y `(484, 386)` es `{ x: 128, y: 112 }`;
- `(100 + 767, 50 + 671)` da `{ x: 255, y: 223 }` y un cliente fuera por abajo/derecha se recorta a `(255, 223)`;
- un cliente a la izquierda o arriba del rect se recorta a `(0, 0)`;
- con `width` o `height` 0 devuelve `{ x: 0, y: 0 }`;
- la escala es la del rect: `toLogical(511, 447, { left: 0, top: 0, width: 512, height: 448 })` es `{ x: 255, y: 223 }`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-17 — Implementada: `src/input/mouse.ts`, `consumeShortcut` en `Keyboard`, ratón en `App`/`main.ts` y tests en `tests/mouse.test.ts`.
