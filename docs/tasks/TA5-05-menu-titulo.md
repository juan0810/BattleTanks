# TA5-05 — Menú del título desde `buildTitleMenu()`

> **Estado**: ✅ Hecha · **Mejora**: [A5 — Registros y tuning](../backlog/A5-registros-tuning.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Separar las opciones del título en una lista de etiqueta y acción construida por `buildTitleMenu()`, sin cambiar las etiquetas, el orden ni lo que hace cada opción.

## Depende de

- —.

## Contexto mínimo

- [A5 — Menú del título](../backlog/A5-registros-tuning.md#menú-del-título-srcscenestitlemenuts) y [ADR-0011](../decisions/0011-registros-y-tuning.md).
- Hoy `TitleScene` guarda las etiquetas en `items` y decide la acción en `activate()` con `if/else` sobre `cursor`.

## Archivos

**Crear**:

- `src/scenes/titleMenu.ts`: `TitleMenuActions`, `TitleMenuItem` y `buildTitleMenu()`.
- `tests/titleMenu.test.ts`: tests nuevos.

**Modificar**:

- `src/scenes/titleScene.ts`: usar `buildTitleMenu()` para navegar, dibujar y activar opciones; `TitleOptions` puede extenderse de `TitleMenuActions`.

**No tocar**: cualquier otro archivo. En particular, no cambiar los textos de las opciones, el orden, los colores ni la animación del título.

## Contrato

`src/scenes/titleMenu.ts`:

```ts
export interface TitleMenuActions {
  onStart: () => void;
  onEditor: () => void;
  onUserLevels: () => void;
}

export interface TitleMenuItem {
  label: string;
  action: () => void;
}

export function buildTitleMenu(actions: TitleMenuActions): readonly TitleMenuItem[];
```

Devuelve, en este orden:

1. `{ label: '1 JUGADOR', action: actions.onStart }`
2. `{ label: 'NIVELES PROPIOS', action: actions.onUserLevels }`
3. `{ label: 'EDITOR', action: actions.onEditor }`

`TitleScene` dibuja `item.label` y al confirmar ejecuta `item.action()`; la navegación circular usa la longitud de la lista.

## Pasos

1. Crear `src/scenes/titleMenu.ts` con el contrato.
2. En `src/scenes/titleScene.ts`, construir la lista con `buildTitleMenu(...)` y eliminar el `if/else` de `activate()`.
3. Escribir `tests/titleMenu.test.ts`.

## Criterios de aceptación

- [x] `buildTitleMenu` devuelve las tres opciones en el orden y con las etiquetas indicadas.
- [x] Cada `action` llama exactamente al callback correspondiente.
- [x] `TitleScene` no contiene etiquetas de opciones ni el `if/else` de activación; navega y dibuja desde la lista.
- [x] El aspecto y el comportamiento del título no cambian.

## Tests obligatorios

`tests/titleMenu.test.ts`:

- `buildTitleMenu` devuelve las etiquetas `['1 JUGADOR', 'NIVELES PROPIOS', 'EDITOR']` en ese orden;
- ejecutar la acción de `1 JUGADOR` llama solo a `onStart`;
- ejecutar la acción de `NIVELES PROPIOS` llama solo a `onUserLevels`;
- ejecutar la acción de `EDITOR` llama solo a `onEditor`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-18 — Ficha creada.
- 2026-12-18 — `buildTitleMenu()` creado y `TitleScene` usa la lista para navegar, dibujar y activar; tests añadidos.
