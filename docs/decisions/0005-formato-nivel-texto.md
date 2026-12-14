# ADR-0005: Formato de nivel en texto (26 filas) con atajo por celdas

- **Estado**: Aceptada
- **Fecha**: 2026-12-11
- **Fases afectadas**: 02, 09, 10

## Contexto

Los niveles se escriben a mano (campaña), se crean con el editor, se guardan en `localStorage` y se comparten como JSON. Tienen que poder leerse y revisarse en un diff.

## Decisión

```json
{ "name": "…", "rows": ["26 caracteres", "… 26 filas"], "wave": ["basic", "fast", "…"] }
```

- Un carácter por sub-bloque: `.` vacío · `B` ladrillo · `R` roca · `W` agua · `G` arbustos · `I` hielo.
- `wave`: tipos de enemigo en orden de aparición (`basic`, `fast`, `rapid`, `armored`).
- `validateLevel()` comprueba cualquier dato externo (importado o leído de `localStorage`).
- `levelFromCells()` acepta 13 filas de 13 caracteres y duplica cada carácter a 2×2: así se escriben los niveles de la campaña.
- El anillo de ladrillo de la base **no** forma parte del nivel: lo añade `createState()`.

## Alternativas consideradas

- **Array de números**: ilegible en un diff.
- **Codificación compacta (base64/RLE)**: ocupa menos, pero se pierde la legibilidad; los niveles caben de sobra en `localStorage`.
- **Formato de Tiled**: potente, pero exige una herramienta externa y un parser para algo que el editor propio ya cubre.

## Consecuencias

- Los niveles se revisan visualmente en el propio código.
- Si se añade un terreno nuevo, basta con un carácter más en `CHAR_TO_TERRAIN`.
- Si en el futuro hiciera falta versionar el formato, se añadiría un campo `version` opcional (ausente = 1).
