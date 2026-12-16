# T06-04 — Fuente bitmap 8×8

> **Estado**: ✅ Hecha · **Fase**: [06 — Reglas y flujo de partida](../phases/06-reglas-flujo.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

El texto del juego se dibuja con una fuente bitmap propia 8×8 generada por código, manteniendo la misma API `drawText`.

## Depende de

- —

## Contexto mínimo

- [Fase 06 → Fuente bitmap](../phases/06-reglas-flujo.md#fuente-bitmap-renderfontts).
- [AGENTS.md](../../AGENTS.md): sin assets binarios; código original.

## Archivos

**Crear o modificar**:
- `src/render/font.ts`

**No tocar**: el resto de archivos (no cambiar llamadas existentes).

## Contrato

```ts
export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color?: string,
  align?: CanvasTextAlign,
): void;
```

- Misma firma y semántica que hoy (`align` left/center/right, `y` es la coordenada superior del texto).
- Glifos 8×8 para: `A-Z`, `Ñ`, `0-9`, `Á É Í Ó Ú Ü`, `¡ ! ¿ ? . , : - × /` y espacio. Cualquier otro carácter se dibuja como espacio (no lanzar error).
- Los glifos se definen como datos en código (mapas de bits). Se pintan en un atlas fuera de pantalla y se tiñen por color con caché (p. ej. `Map<string, HTMLCanvasElement>` por color).
- El escalado debe verse nítido (el atlas es 1:1; el canvas del juego ya escala por enteros).

## Pasos

1. Define los bitmaps 8×8 (arrays/constantes) para el conjunto de caracteres pedido.
2. Construye un atlas fuera de pantalla y una función que devuelva/reutilice una versión teñida por color.
3. Implementa `drawText` dibujando glifo a glifo, respetando `align`.
4. Verifica manualmente que compila; no hay tests de canvas en Node.

## Criterios de aceptación

- [x] `drawText` conserva la firma y el comportamiento de alineación.
- [x] Renderiza los caracteres usados por el juego (`BATTLE TANKS`, `ENTER JUGAR`, `E EDITOR DE NIVELES`, `PAUSA`, `NIVEL`, `FIN DE LA PARTIDA`, `¡NUEVO RÉCORD!`, `1 JUGADOR`, `NIVELES PROPIOS`, `EDITOR`, `VIDAS`, `PTS`, números).
- [x] No usa fuentes del navegador ni assets externos.
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

No aplica lógica testeable en Node (render/canvas). La verificación es `typecheck/lint/build` y comprobación visual al integrar.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Notas

- Mantén el archivo pequeño (<150 líneas). Los datos de glifos cuentan como código de producción; si hace falta, usa una codificación compacta (números/hex por fila) en vez de strings largos.
- No cambies `font.ts` de ruta ni nombre.

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- **No edites otros documentos** (fases, tableros, README).

## Registro de cambios

- 2026-12-16 — Implementada fuente bitmap 8×8 con atlas teñido por color y caché.
- 2026-12-15 — Ficha creada.
