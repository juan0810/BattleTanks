# Fase 02 — Mapa y render

> **Estado**: ✅ Hecho · **Depende de**: 01 · **Última revisión**: 2026-12-14

## Objetivo

Cargar un nivel desde su definición y dibujar el campo de batalla completo con el estilo retro de ladrillo y roca.

## Alcance

**Dentro**: formato de nivel y validación, mapa de 26×26 sub-bloques, consultas de colisión y de daño, sprites de terreno y base, renderer por capas, HUD básico, nivel 1, guardado de niveles de usuario.

**Fuera**: sprites de tanques (fase 03), balas y explosiones (04), iconos de power-ups (07), fuente bitmap (06).

## Diseño

- **Rejilla** ([ADR-0003](../decisions/0003-rejilla-sub-bloques.md)): `TileMap.tiles` con 676 valores `Terrain`. `getTile` devuelve roca fuera de los límites.
- **Reglas del terreno** (`sim/map.ts`):

| Terreno | `blocksTank` | `blocksBullet` | `damageTile` |
| --- | --- | --- | --- |
| Ladrillo | sí | sí | se destruye → `'brick'` |
| Roca | sí | sí | se destruye solo con `breaksRock` → `'rock'` |
| Agua | sí | no | `'none'` |
| Arbustos / hielo / vacío | no | no | `'none'` |

- **Base**: `fortifyBase(map, terrain)` dibuja un anillo de 8 sub-bloques (izquierda, arriba y derecha de la base). `createState` lo crea de ladrillo; el power-up lo pondrá de roca (fase 07).
- **Formato de nivel** ([ADR-0005](../decisions/0005-formato-nivel-texto.md)): `levels/format.ts`; niveles de usuario en `levels/storage.ts` (clave `battletanks.userLevels`).
- **Sprites** ([ADR-0004](../decisions/0004-contenido-original-procedural.md)): `render/sprites.ts` genera cada tile de 8×8 en un canvas fuera de pantalla.
- **Capas** (`render/renderer.ts`): fondo gris → campo negro → terreno (sin arbustos) → base → tanques → *(balas, efectos)* → arbustos → HUD.
- **Layout** (`render/layout.ts`): pantalla de 256×224, campo en (8, 8), HUD en x = 220.

## Tareas

- [x] `map.ts`: `getTile`, `setTile`, `rectBlockedForTank`, `damageTile`, `fortifyBase`, `baseSubs`
- [x] `format.ts`: `validateLevel`, `levelFromCells`, `levelToTiles`, `tilesToRows`
- [x] `storage.ts`: cargar, guardar, borrar, importar y exportar
- [x] Sprites de ladrillo, roca, agua, arbustos, hielo, base y base destruida
- [x] Renderer por capas con los arbustos encima de los tanques
- [x] HUD provisional (enemigos, vidas, puntos)
- [x] Nivel 1, «Primer contacto»

## Criterios de aceptación

- Al pulsar `Enter` en el título se ve el nivel 1 completo con todos los tipos de terreno.
- Un nivel mal formado se rechaza con un mensaje claro.

## Tests

`tests/sim.test.ts`: expansión de celdas, ida y vuelta filas ↔ tiles, rechazo de niveles inválidos, que cada nivel incluido deje libres los puntos de aparición y la base, daño al ladrillo y a la roca, agua y arbustos, anillo de la base.

## Decisiones

[ADR-0003](../decisions/0003-rejilla-sub-bloques.md), [ADR-0004](../decisions/0004-contenido-original-procedural.md), [ADR-0005](../decisions/0005-formato-nivel-texto.md)

## Preguntas abiertas

- **Rendimiento**: hoy se redibujan los 676 tiles en cada fotograma. Sobra rendimiento, pero en la fase 10 se puede pintar el terreno en un canvas fuera de pantalla y redibujarlo solo cuando cambie el mapa.
- **Agua animada** (2 fotogramas): se deja para la fase 07.

## Registro de cambios

- 2026-12-11 — Fase implementada (commit `841abde`).
- 2026-12-14 — Documento creado.
