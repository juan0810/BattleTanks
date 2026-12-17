# T09-07 — Diálogos HTML: texto, elección y portapapeles

> **Estado**: ✅ Hecha · **Fase**: [09 — Editor de niveles](../phases/09-editor.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Existe `src/editor/dialogs.ts`, un panel HTML superpuesto para pedir texto o elegir entre opciones, y una función para copiar al portapapeles.

## Depende de

- —

## Contexto mínimo

- [Fase 09](../phases/09-editor.md), sección «Escena (`src/editor/editor.ts`)»: «Textos (nombre del nivel, importar y exportar): un pequeño panel HTML superpuesto al canvas».
- Decisión de la fase: los diálogos son HTML (`<dialog>` con `<input>`/`<textarea>`), no canvas. No se toca CSS del proyecto: estilos en línea o un `<style>` dentro del propio diálogo.

## Archivos

**Crear o modificar**:
- `src/editor/dialogs.ts` (nuevo).

**No tocar**: `src/editor/editor.ts`, `src/editor/model.ts`, `src/main.ts`, `index.html`, cualquier otro archivo. (El uso desde la escena es T09-08.)

## Contrato

```ts
// src/editor/dialogs.ts
export interface TextPromptOptions {
  title: string;
  /** Texto inicial del campo. */
  value?: string;
  /** `true` para `<textarea>`; `false` u omitido para `<input>`. */
  multiline?: boolean;
  /** Si es `false`, el campo es de solo lectura (para mostrar el JSON exportado). */
  editable?: boolean;
  confirmLabel?: string;
}

/**
 * Abre un `<dialog>` modal con un campo de texto.
 * Resuelve con el texto recortado (trim) al confirmar, o `null` si se cancela o se pulsa Esc.
 */
export function promptText(options: TextPromptOptions): Promise<string | null>;

/**
 * Abre un `<dialog>` modal con una lista de opciones (una por elemento).
 * Resuelve con el elemento elegido o `null` si se cancela o se pulsa Esc.
 * Con `items` vacío resuelve `null` sin abrir nada.
 */
export function promptChoice(title: string, items: readonly string[]): Promise<string | null>;

/** Copia `text` al portapapeles; devuelve `false` si el navegador lo deniega. Nunca lanza. */
export async function copyToClipboard(text: string): Promise<boolean>;
```

Comportamiento exacto:

- `promptText`:
  - crea un `<dialog>` en `document.body` con un `<form method="dialog">`, el título, el campo (con `value` inicial), y dos botones: cancelar (`Cancelar`) y confirmar (`confirmLabel ?? 'Aceptar'`);
  - el campo es `<textarea rows="10">` si `multiline` y `<input type="text">` si no;
  - si `editable === false`, el campo lleva `readOnly`;
  - `Aceptar` resuelve con `value.trim()`; `Cancelar` o `Escape` resuelven con `null`;
  - al cerrarse se elimina el `<dialog>` del DOM;
  - se puede confirmar con `Enter` dentro del `<input>` (no en `<textarea>`, donde `Enter` escribe salto de línea).
- `promptChoice`: `<dialog>` con el título y un botón por elemento (o un `<select>` con confirmar/cancelar; la elección se resuelve igual); al cerrarse se elimina del DOM. Con la lista vacía devuelve `Promise.resolve(null)`.
- `copyToClipboard`: `navigator.clipboard.writeText(text)` dentro de `try`/`catch`; `true` si escribe, `false` si falla o no existe el portapapeles.
- Todos los estilos van en el propio `<dialog>` (en línea o `<style>`), sin tocar `index.html` ni el canvas.
- El módulo no se importa desde `sim/`, `core/` ni `levels/`.

## Pasos

1. Crea `src/editor/dialogs.ts` con los tres exports.
2. Comprueba a mano con el servidor de desarrollo (`npm run dev`) que se abren, confirman y cancelan.

## Criterios de aceptación

- [x] `promptText` resuelve el texto recortado, `null` al cancelar o con Esc, y no deja el `<dialog>` en el DOM.
- [x] `multiline` cambia el campo a `<textarea>` y `editable: false` lo deja de solo lectura.
- [x] `promptChoice` con lista devuelve el elegido; con lista vacía, `null`.
- [x] `copyToClipboard` no lanza nunca y devuelve boolean.
- [x] El juego se sigue construyendo (`npm run build`) sin tocar ningún otro archivo.

## Tests obligatorios

No hay tests en Node (DOM). La comprobación es manual en el navegador.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-17 — Implementado: `src/editor/dialogs.ts` con `promptText`, `promptChoice` y `copyToClipboard`.
