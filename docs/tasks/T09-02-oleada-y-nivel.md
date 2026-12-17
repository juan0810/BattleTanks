# T09-02 — Oleada determinista y conversión a `LevelData`

> **Estado**: ✅ Hecha · **Fase**: [09 — Editor de niveles](../phases/09-editor.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

El modelo del editor se convierte en un `LevelData` válido y viceversa, y los cuatro contadores de la oleada generan siempre el mismo orden de 20 enemigos.

## Depende de

- `T09-01` (fusionada en `main`).

## Contexto mínimo

- [Fase 09](../phases/09-editor.md), sección «Modelo (`src/editor/model.ts`, sin DOM)» y sus tests.
- `src/levels/format.ts`: `validateLevel`, `levelToTiles`, `tilesToRows`, `LevelData`.
- `T09-01` ya dejó `EditorModel`, `createModel`, `WAVE_TOTAL` y `isProtected`.

## Archivos

**Crear o modificar**:
- `src/editor/model.ts`: funciones nuevas.
- `tests/editor.test.ts`: casos nuevos.

**No tocar**: cualquier otro archivo.

## Contrato

```ts
// src/editor/model.ts
/** Suma de los cuatro contadores de la oleada. */
export function waveTotal(counts: Record<EnemyKind, number>): number;

/**
 * Orden de aparición determinista a partir de los contadores.
 * Devuelve exactamente `waveTotal(counts)` elementos.
 */
export function buildWave(counts: Record<EnemyKind, number>): EnemyKind[];

/**
 * Suma `delta` al contador de `kind` manteniendo constante la suma total.
 * Devuelve `false` sin tocar nada si el contador saldría de `0..total`.
 */
export function setWaveCount(model: EditorModel, kind: EnemyKind, delta: number): boolean;

/** Nivel listo para jugar o guardar. */
export function toLevel(model: EditorModel): LevelData;

/** Modelo del editor a partir de un nivel guardado o importado. */
export function fromLevel(level: LevelData): EditorModel;
```

Comportamiento exacto:

- `waveTotal` suma los cuatro contadores (`basic`, `fast`, `rapid`, `armored`).
- `buildWave`:
  - tipos en orden `['basic', 'fast', 'rapid', 'armored']`;
  - recorre las `waveTotal(counts)` posiciones de una en una; en cada una elige el tipo con hueco (`usados < counts[kind]`) de menor cociente `(usados + 1) / counts[kind]`;
  - en empate gana el más débil (el primero del orden);
  - con total 0 devuelve `[]`.
  - Ejemplos exactos: `{ basic: 12, fast: 4, rapid: 3, armored: 1 }` →
    `basic,basic,basic,fast,basic,rapid,basic,basic,fast,basic,basic,rapid,basic,fast,basic,basic,basic,fast,rapid,armored`;
    `{ basic: 5, fast: 5, rapid: 5, armored: 5 }` →
    `basic,fast,rapid,armored` repetido 5 veces.
- `setWaveCount`:
  - `nuevo = model.wave[kind] + delta`; si `nuevo < 0` o `nuevo > waveTotal(model.wave)` devuelve `false` sin cambios;
  - si `delta === 0` devuelve `true` sin cambios;
  - si `delta > 0`, resta la diferencia (`delta`) a los demás tipos en el orden `basic → fast → rapid → armored`, saltando `kind`, agotando cada uno antes de pasar al siguiente;
  - si `delta < 0`, suma la diferencia (`-delta`) al primer tipo del mismo orden que no sea `kind`;
  - devuelve `true`. La suma de los contadores nunca cambia.
- `toLevel`: `validateLevel({ name: model.name.trim() || 'SIN NOMBRE', rows: tilesToRows(model.tiles), wave: buildWave(model.wave) })`.
- `fromLevel`: `createModel(level.name)`, copia `levelToTiles(level)` en `tiles` y cuenta apariciones de `level.wave` en `wave`. La suma de contadores es la del nivel (puede no ser 20 si viene importado).

## Pasos

1. Implementa `waveTotal` y `buildWave` con el algoritmo exacto.
2. Implementa `setWaveCount` con el reparto indicado.
3. Implementa `toLevel` y `fromLevel` con `format.ts`.
4. Añade los tests a `tests/editor.test.ts`.

## Criterios de aceptación

- [x] `buildWave` es determinista: mismas entradas, mismo array, sin `Math.random` ni `Date`.
- [x] `buildWave` devuelve exactamente la suma de los contadores y respeta sus proporciones.
- [x] `setWaveCount` nunca deja la suma distinta de la inicial ni un contador negativo.
- [x] `toLevel(model)` pasa siempre `validateLevel`.
- [x] `toLevel(fromLevel(level01))` conserva nombre, filas y contadores de `level01`.

## Tests obligatorios

`tests/editor.test.ts`:
- `buildWave({ basic: 12, fast: 4, rapid: 3, armored: 1 })` es exactamente la secuencia del contrato; dos llamadas seguidas son iguales;
- `buildWave({ basic: 5, fast: 5, rapid: 5, armored: 5 })` repite `basic, fast, rapid, armored` 5 veces;
- `buildWave({ basic: 20, fast: 0, rapid: 0, armored: 0 })` son 20 `basic`; `buildWave` con todo a 0 devuelve `[]`;
- `waveTotal` suma los cuatro contadores;
- `setWaveCount(model, 'armored', 1)` con `{ 12, 4, 3, 1 }` deja `{ 11, 4, 3, 2 }` y `true`;
- `setWaveCount(model, 'basic', -1)` con `{ 20, 0, 0, 0 }` deja `{ 19, 1, 0, 0 }`;
- `setWaveCount(model, 'fast', -1)` con `fast` a 0 devuelve `false` y no cambia nada; `setWaveCount(model, 'basic', 1)` con `basic` a 20 devuelve `false`;
- tras cualquier secuencia de `setWaveCount` válidos la suma sigue siendo 20;
- `toLevel` de un modelo con nombre `''` o `'   '` produce `name: 'SIN NOMBRE'` y no lanza en `validateLevel`; las filas son 26 de 26 caracteres y `wave.length === 20`;
- `fromLevel` de un nivel con oleada `['basic', 'fast', 'rapid']` deja `{ basic: 1, fast: 1, rapid: 1, armored: 0 }` y los mismos `tiles`;
- ida y vuelta: `toLevel(fromLevel(level01))` tiene el mismo `name`, las mismas `rows` y los mismos contadores de oleada que `level01`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-16 — Ficha creada.
- 2026-12-17 — Implementada: `waveTotal`, `buildWave`, `setWaveCount`, `toLevel` y `fromLevel` en `src/editor/model.ts`, con tests en `tests/editor.test.ts`.
