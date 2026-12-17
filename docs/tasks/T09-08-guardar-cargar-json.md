# T09-08 — Guardar, cargar, importar, exportar y aviso de cambios sin guardar

> **Estado**: ✅ Hecha · **Fase**: [09 — Editor de niveles](../phases/09-editor.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

Desde el editor se guarda el nivel en `localStorage`, se carga uno guardado, se importa y se exporta su JSON, y salir con cambios sin guardar avisa antes.

## Depende de

- `T09-06` y `T09-07` (fusionadas en `main`).

## Contexto mínimo

- [Fase 09](../phases/09-editor.md), sección «Escena»: atajos `S`, `L`, `N`, `Esc` y diálogos HTML.
- `src/levels/storage.ts`: `loadUserLevels()`, `saveUserLevel(level)`, `exportLevel(level)`, `importLevel(json)`.
- `src/levels/format.ts`: `LevelData`.
- `T09-02`: `toLevel`, `fromLevel`; `T09-01`: `resetModel`; `T09-07`: `promptText`, `promptChoice`, `copyToClipboard`.
- `T09-04`: `EditorScene` con `waveOpen`; `T09-06`: panel de oleada con `Escape`.

## Archivos

**Crear o modificar**:
- `src/editor/editor.ts`: atajos y estado de guardado.

**No tocar**: cualquier otro archivo.

## Contrato

No hay firmas nuevas: se amplía `EditorScene` (misma construcción `EditorScene(app, model?)`). Atajos nuevos, además de los de T09-04 y T09-06:

| Tecla | Acción |
| --- | --- |
| `KeyS` | Guardar: pide el nombre con `promptText` (valor inicial `model.name`), `toLevel` con ese nombre, `saveUserLevel`, marca limpio, muestra `GUARDADO` medio segundo. |
| `KeyL` | Cargar: `promptChoice('CARGAR NIVEL', nombres de loadUserLevels())`; si elige uno, `fromLevel` sustituye el modelo actual y marca limpio. |
| `KeyI` | Importar: `promptText` multilínea con título `IMPORTAR JSON`; `importLevel` + `fromLevel`; si el JSON no es válido muestra `JSON NO VALIDO` y no cambia nada. |
| `KeyE` | Exportar: `promptText` multilínea, `editable: false`, con `exportLevel(toLevel(model))`; además `copyToClipboard` del mismo texto y muestra `EXPORTADO`. |
| `KeyN` | Nuevo: si hay cambios sin guardar pide confirmación en dos pasos (`N` otra vez); después `resetModel(model)`. |
| `Escape` | Si `waveOpen`, cierra el panel (T09-06). Si hay cambios sin guardar, muestra `SALIR SIN GUARDAR?` con `S GUARDAR` / `ESC SALIR` (dos pasos: primer `Escape` muestra el aviso, segundo sale al título; `S` con el aviso visible guarda). Si no hay cambios, vuelve al título. |

Comportamiento exacto:

- **Cambios sin guardar** (`dirty`, campo privado de la escena):
  - pasa a `true` cuando `endStroke` devuelve `true`, cuando `undo`/`redo` devuelven `true`, tras `resetModel`, tras `setWaveCount` con resultado `true`, y tras cargar o importar (el modelo cargado aún no está guardado tal cual);
  - pasa a `false` tras guardar con éxito (`S`).
- **Diálogos**: mientras un `promptText`/`promptChoice` está abierto, la escena no lee teclado ni ratón (`dialogOpen`); las promesas se resuelven con `void`/`async` en `update` sin bloquear el bucle.
- **Mensajes**: texto en la parte inferior del panel durante 30 ticks (`GUARDADO`, `EXPORTADO`, `JSON NO VALIDO`); el resto de la interfaz no cambia.
- Cancelar cualquier diálogo no cambia el modelo ni `dirty`.
- `L` con `loadUserLevels()` vacío: no abre nada.
- Cargar o importar deja `model.name` con el nombre del nivel cargado y `undo`/`redo` vacíos (vienen de `fromLevel`).

## Pasos

1. Añade `dirty`, `dialogOpen` y el mensaje temporal a `EditorScene`.
2. Implementa `S`, `L`, `I`, `E` con `storage.ts`, `format.ts` y `dialogs.ts`.
3. Implementa `N` y el aviso de `Escape` con confirmaciones en dos pasos.
4. Marca `dirty` en los puntos indicados.

## Criterios de aceptación

- [x] `S` guarda con el nombre pedido y reemplaza el nivel del mismo nombre; `GUARDADO` aparece brevemente.
- [x] `L` lista los niveles guardados y carga el elegido con sus tiles y su oleada.
- [x] `E` muestra el JSON y lo copia al portapapeles; `I` acepta ese mismo JSON y reconstruye el nivel.
- [x] Un JSON inválido muestra `JSON NO VALIDO` y deja el modelo intacto.
- [x] `N` y `Esc` con cambios sin guardar piden confirmación; sin cambios no.
- [x] Mientras hay un diálogo abierto, pintar y los atajos no responden.
- [x] Recargar la página y volver a `L` sigue mostrando el nivel guardado.

## Tests obligatorios

No hay tests en Node (`localStorage` y `<dialog>` son DOM). Comprobación manual en el navegador: guardar, recargar, cargar, exportar, importar en otra pestaña, borrar e importar.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-17 — Implementado en `src/editor/editor.ts`: atajos S/L/I/E/N/Esc, diálogos HTML, estado `dirty` y mensajes temporales.
- 2026-12-17 — Revisión de UI: ayuda fija bajo el campo con los controles del editor, cómo probar y cómo guardar.
- 2026-12-17 — Corregido: no se guarda con el nombre vacío (muestra `NOMBRE OBLIGATORIO`) y los diálogos de texto no interceptan las teclas de control del juego.
- 2026-12-17 — Revisión de flujo: al aceptar el nombre, guardar vuelve directamente al título (`S GUARDAR Y SALIR`); los nombres de nivel se normalizan a mayúsculas.
