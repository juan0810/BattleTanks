# Fase 09 — Editor de niveles

> **Estado**: ⬜ Pendiente · **Depende de**: 06 · **Última revisión**: 2026-12-14

## Objetivo

Que cualquiera pueda dibujar sus propios niveles, probarlos al momento, guardarlos y compartirlos como JSON, y jugarlos desde el título.

## Alcance

**Dentro**: modelo del editor (puro y testeable), entrada de ratón, paleta, pincel de sub-bloque o de celda, simetría, deshacer y rehacer, zonas protegidas, editor de la oleada, probar el nivel, guardar, cargar, borrar, importar y exportar, lista de niveles propios en el título.

**Fuera**: compartir niveles online, edición táctil.

## Diseño

### Modelo (`src/editor/model.ts`, sin DOM)

```ts
interface EditorModel {
  name: string;
  tiles: number[];          // 26×26
  wave: Record<EnemyKind, number>; // suma 20
  brush: Terrain;
  brushSize: 1 | 2;         // sub-bloque (8 px) o celda (16 px)
  mirror: boolean;          // simetría horizontal
  undo: number[][];         // instantáneas de tiles (máx. 50)
  redo: number[][];
}
```

- `paint(model, sx, sy)`: pinta con el pincel; con `mirror`, también en `25 − sx` (o en la celda espejo). Una pincelada completa (desde que se pulsa hasta que se suelta el botón) es **un solo** paso de deshacer.
- **Zonas protegidas**, que no se pueden pintar: las 3 celdas de aparición enemiga, las 2 del jugador, la base y su anillo (lo pone el juego). Se dibujan con un sombreado.
- `toLevel(model)` → `LevelData` válido; `fromLevel(level)`.
- **Oleada**: 4 contadores (uno por tipo) que suman 20. El orden se genera intercalando de forma determinista (los tipos más duros hacia el final) con `buildWave(counts)`.

### Escena (`src/editor/editor.ts`)

Disposición en la pantalla de 256×224:

```
┌──────────────────────────┬─────────┐
│                          │ paleta  │
│   campo 208×208          │ . B R W │
│   (rejilla 8 px tenue)   │ G I     │
│                          │ pincel  │
│                          │ espejo  │
│                          │ oleada  │
└──────────────────────────┴─────────┘
```

- **Ratón** (`input/mouse.ts`, nuevo): convierte las coordenadas del canvas a la resolución lógica teniendo en cuenta la escala CSS. Botón izquierdo pinta; botón derecho borra (pinta vacío).
- **Atajos**: `1`–`6` terreno · `Z`/`X` pincel 8/16 · `H` espejo · `Ctrl+Z` / `Ctrl+Y` deshacer y rehacer · `T` probar · `S` guardar · `L` cargar · `N` nuevo · `Esc` salir (avisa si hay cambios sin guardar).
- **Probar**: abre `GameScene` con el nivel en edición; al terminar o con `Esc`, vuelve al editor con el modelo intacto.
- **Textos** (nombre del nivel, importar y exportar): un pequeño panel HTML superpuesto al canvas (`<dialog>` con `<input>` o `<textarea>`), porque escribir texto en un canvas es mucho trabajo para poco beneficio. Exportar copia el JSON al portapapeles y también lo muestra en el `<textarea>`.

### Título

`NIVELES PROPIOS` lista los niveles de `loadUserLevels()`; se navega con flechas, `Enter` juega y `Supr` borra (con confirmación).

## Tareas

- [ ] `editor/model.ts`: pintar, espejo, zonas protegidas, deshacer y rehacer, `toLevel`, `fromLevel`, `buildWave`
- [ ] `input/mouse.ts`
- [ ] Escena del editor: rejilla, paleta, cursor y atajos
- [ ] Editor de la oleada
- [ ] Probar y volver
- [ ] Diálogos HTML de nombre, importar y exportar
- [ ] Guardar, cargar y borrar con `levels/storage.ts`
- [ ] Lista de niveles propios en el título
- [ ] Tests del modelo

## Criterios de aceptación

- Se puede crear un nivel desde cero, probarlo, guardarlo, recargar la página y jugarlo desde el título.
- Un JSON exportado se importa en otro navegador y produce el mismo nivel.
- No se pueden tapar la base ni los puntos de aparición.
- Deshacer y rehacer funcionan por pinceladas completas.

## Tests

`tests/editor.test.ts`: pintar con pincel de 1 y 2; espejo; zonas protegidas; deshacer y rehacer (incluido el límite de 50); `toLevel` → `validateLevel` sin errores; `buildWave` siempre suma 20 y es determinista; ida y vuelta `fromLevel` → `toLevel`.

## Decisiones

- Diálogos HTML para la entrada de texto. Si se quisiera todo en canvas (p. ej. para una versión de mando), escribir un ADR.

## Preguntas abiertas

- ¿Simetría también vertical? Propuesta: solo horizontal (la base rompe la simetría vertical).
- ¿Orden de la oleada editable uno a uno? Propuesta: no; los contadores bastan para empezar.

## Registro de cambios

- 2026-12-14 — Documento creado.
