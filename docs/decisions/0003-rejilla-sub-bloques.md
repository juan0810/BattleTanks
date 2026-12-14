# ADR-0003: Campo de 13×13 celdas con rejilla lógica de 26×26 sub-bloques

- **Estado**: Aceptada
- **Fecha**: 2026-12-11
- **Fases afectadas**: 02, 03, 04, 09

## Contexto

Los tanques miden una celda (16 px), pero los muros tienen que destruirse por partes para que se puedan abrir huecos estrechos y el mapa evolucione.

## Decisión

- Campo de **13×13 celdas de 16 px** (208×208 px).
- El terreno se guarda por **sub-bloques de 8 px**: rejilla de **26×26**, un valor `Terrain` por sub-bloque (`TileMap.tiles`, por filas).
- Fuera del campo se considera roca (`getTile` devuelve `Rock`), así no hacen falta casos especiales para los bordes.
- Posiciones fijas: base en la celda (6, 12); jugadores en (4, 12) y (8, 12); aparición de enemigos en (0, 0), (6, 0) y (12, 0).
- Resolución lógica de pantalla: 256×224, con el campo en (8, 8) y el HUD a la derecha; escalado por enteros.

## Alternativas consideradas

- **Terreno por celda (13×13)**: más simple, pero los muros desaparecen enteros y se pierde el interés táctico.
- **Sub-bloques de 4 px (52×52)**: destrucción más fina, más datos y más casos en las colisiones. Queda como posible mejora (pregunta abierta en la fase 04).
- **Destrucción por máscara de píxeles**: muy vistosa, pero rompe la lógica en rejilla y complica las colisiones.

## Consecuencias

- Un impacto de bala elimina una franja de 2 sub-bloques (16×8 px); ver fase 04.
- El editor pinta por sub-bloque o por celda (fase 09).
- Cambiar el tamaño del sub-bloque afectaría a `map.ts`, al formato de nivel ([ADR-0005](0005-formato-nivel-texto.md)) y a los niveles existentes.
