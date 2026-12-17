# T10-09 — README final: 10 niveles, editor, controles y publicación

> **Estado**: ✅ Hecha · **Fase**: [10 — Contenido y pulido](../phases/10-contenido-pulido.md) · **Tipo**: final · **Tamaño**: S · **Issue**: —

## Objetivo

El [README principal](../../README.md) describe con exactitud el juego terminado: sus 10 niveles, el editor, los controles definitivos, la arquitectura real, los tests y la publicación; desaparecen todas las menciones a fases o funciones pendientes.

## Depende de

- `T10-05`, `T10-06`, `T10-07` y `T10-08` (fusionadas en `main`), que a su vez integran `T10-01`…`T10-04`.

## Contexto mínimo

- [Fase 10](../phases/10-contenido-pulido.md), sección «Calidad y publicación»: README final con los controles definitivos. La fase fija que no se añaden capturas ni GIF en esta tarea (no hay pipeline de capturas; el arte es procedural).
- [README actual](../../README.md): está desfasado (habla de fases 1–8, de 1 solo nivel, del editor pendiente y de un atajo `E` que no existe).
- Código de referencia para que el README no invente nada: `src/scenes/titleScene.ts`, `src/scenes/userLevelsScene.ts`, `src/scenes/gameScene.ts`, `src/editor/editor.ts`, `src/editor/model.ts`, `src/input/keyboard.ts`, `src/main.ts`, `src/sim/`, `src/render/`, `src/audio/`, `src/levels/`.
- `package.json`: scripts reales (`dev`, `build`, `preview`, `typecheck`, `lint`, `format`, `format:check`, `test`, `test:watch`).
- `.github/workflows/ci.yml` y `.github/workflows/deploy.yml`: CI y publicación ya existentes. URL pública: `https://juan0810.github.io/BattleTanks/`.

## Archivos

**Crear o modificar**:
- `README.md`: actualización completa.

**No tocar**: cualquier otro archivo (en particular `.github/`, `docs/`, `src/`, `tests/`). No añadir imágenes ni binarios.

## Contrato

`README.md` debe conservar el título `BattleTanks`, la descripción breve y la URL pública, y contener las secciones del índice con estos datos verificados:

1. **Estado**: sustituir «en desarrollo (fases 1–8 de 10)» y las frases «hoy hay 1 nivel» y «editor pendiente» por el estado final: versión 1.0, fases 1–10 completadas, 10 niveles, editor de niveles, audio sintetizado, publicación en GitHub Pages y CI. El índice debe enlazar todas las secciones existentes.
2. **Cómo empezar**: requisitos Node.js 20+; `npm install` y `npm run dev`; tabla de comandos con `dev`, `build`, `preview`, `typecheck`, `lint`, `format`, `format:check`, `test` y `test:watch`. Mencionar la URL de Online Test y que `deploy.yml` publica `dist/` en GitHub Pages desde `main`, mientras `ci.yml` ejecuta typecheck, lint, formato, tests y build en cada PR.
3. **Cómo se juega**: campo de 13×13 celdas, base abajo en el centro, 20 enemigos por nivel con máximo 4 a la vez, victoria al destruirlos todos y derrota si cae la base o se agotan las vidas. La campaña tiene 10 niveles seguidos; al superar el 10.º se vuelve al 1.º conservando vidas, puntos y arma, con `levelIndex` creciente y el intervalo de aparición acelerándose hasta el mínimo de 90 ticks.
4. **Controles**: tabla exacta:
   - Mover: flechas o `W` `A` `S` `D`; disparar: `Espacio` o `J`.
   - Título: `↑`/`W` y `↓`/`S` para elegir; `Enter`/`Espacio` para confirmar. Las opciones son `1 JUGADOR`, `NIVELES PROPIOS` y `EDITOR` (no hay atajo `E` en el título).
   - Partida: `P` pausa; `Esc` abre la confirmación de salida y `Enter` confirma / `Esc` cancela; `M` silencia o reactiva el sonido; `+`/`-` cambian el volumen.
   - Niveles propios: `↑`/`W` y `↓`/`S` para navegar, `Enter`/`Espacio` para jugar, `Supr` dos veces para borrar y `Esc` para volver.
   - Editor: clic izquierdo pinta y derecho borra; `1`–`6` eligen terreno; `Z`/`X` pincel de 8/16 px; `H` espejo horizontal; `Ctrl+Z`/`Ctrl+Y` deshacer/rehacer; `O` abre el panel de oleada (botones `-`/`+` con el ratón); `T` prueba el nivel; `N` nuevo; `S` guarda y sale (pide nombre); `L` carga; `I` importa JSON; `E` exporta JSON; `Esc` cierra el panel/confirma la salida (con cambios sin guardar: `S` guarda y sale, `Esc` otra vez descarta).
5. **El campo de batalla**: tabla de terrenos correcta (ladrillo por sub-bloques, roca solo con arma de nivel 3, agua bloquea tanques pero no balas, arbustos tapan tanques, hielo desliza, vacío); anillo de ladrillo de la base y bordes como roca; agua animada en 2 fotogramas.
6. **Tu tanque**: 3 vidas iniciales, escudo breve al aparecer, alineación a la rejilla de 8 px y tabla de niveles de arma 0–3 (bala lenta; rápida; dos balas; rompe roca).
7. **Enemigos**: los 4 tipos con puntos 100/200/300/400 y resistencia 1/1/1/4; máximo 4 a la vez; fases de la IA (deambular, perseguir al jugador más cercano y asaltar la base); algunos portadores parpadean y sueltan un power-up al recibir su primer impacto.
8. **Power-ups**: aparecen al golpear por primera vez a un portador (no en una posición aleatoria), uno a la vez, caducan a los 20 s y suman 500 puntos al recogerlos. Tabla de los 6 efectos: escudo 10 s, subir arma (máx. 3), congelar 10 s, fortificar el anillo como roca 20 s (parpadea como ladrillo en los últimos 3 s y al terminar se reconstruye como ladrillo), bomba (elimina a todos los enemigos del campo sin dar puntos por ellos) y vida +1.
9. **Puntuación y progresión**: puntos por tipo, vida extra cada 20 000 puntos, bonificación de +1000 al ganar si no se destruyó ningún ladrillo del anillo, pantalla de recuento por tipo, récord en `localStorage`. Tabla de la campaña con los 10 niveles en orden y su oleada:

   | Nivel | Nombre | Básico | Rápido | Disparo rápido | Blindado |
   | --- | --- | --- | --- | --- | --- |
   | 1 | Primer contacto | 14 | 3 | 2 | 1 |
   | 2 | Muralla | 12 | 4 | 2 | 2 |
   | 3 | Islas | 10 | 5 | 3 | 2 |
   | 4 | Bosque | 8 | 6 | 3 | 3 |
   | 5 | Fortaleza | 8 | 4 | 5 | 3 |
   | 6 | Lago helado | 6 | 6 | 4 | 4 |
   | 7 | Laberinto | 6 | 5 | 5 | 4 |
   | 8 | Puentes | 4 | 6 | 5 | 5 |
   | 9 | Acero | 4 | 4 | 6 | 6 |
   | 10 | Asedio final | 2 | 5 | 5 | 8 |

10. **Editor de niveles**: ya no está pendiente; se abre desde `EDITOR` en el título. Describir paleta de 6 terrenos, pintado/borrado con ratón, pincel de sub-bloque o celda, espejo horizontal, zonas protegidas (3 apariciones enemigas, 2 del jugador, base y anillo), contadores de oleada que suman 20, probar con `T` volviendo al editor al terminar o con `Esc`, guardar/cargar en `localStorage` con `S`/`L`, importar/exportar JSON con `I`/`E`, nivel nuevo con `N`, aviso de cambios sin guardar y lista `NIVELES PROPIOS` para jugar o borrar.
11. **Arquitectura**: actualizar el árbol para que refleje los archivos reales: `core/` (`loop`, `rng`, `scenes`), `sim/` (sin DOM), `render/` (incluidos `debris.ts`, `shake.ts`, `terrainCache.ts`, `visuals.ts`, `hud.ts`, `font.ts`, `sprites.ts`), `input/` (`keyboard.ts`, `mouse.ts`), `audio/` (`synth`, `sfx`, `audioBus`, `music`, `songs`, `settings`), `levels/` (`format`, `storage`, `builtin/`), `editor/` (`editor.ts`, `model.ts`, `layout.ts`, `dialogs.ts`), `scenes/` (incluida `userLevelsScene.ts`), `campaign.ts`, `hiscore.ts` y `tests/`. Mantener la explicación de que `sim/` es determinista y los efectos viven fuera de `sim/`; eliminar la frase sobre módulos pendientes con firmas provisionales.
12. **Formato de nivel**: mantener el ejemplo JSON, la tabla de caracteres, los tipos de enemigo y `levelFromCells` con 13 filas de 13 caracteres; indicar que los 10 niveles de la campaña están en `src/levels/builtin/level01.ts`…`level10.ts`.
13. **Tests**: describir la cobertura real: simulación (terreno, tanques, balas, enemigos, IA, power-ups, reglas, campaña), los 10 niveles incluidos (jugabilidad, oleada de 20 y camino BFS al anillo), determinismo con el nivel 10, editor, efectos, agua/parpadeo, escombros, temblor, transiciones de escena, caché de terreno y audio.
14. **Hoja de ruta**: fases 1–10 `✅ Hecho` y fila 11 «Online 2 jugadores» como futuro fuera de este alcance; enlazar `docs/`. No dejar ninguna fila «Pendiente» de las fases 1–10.

No se añaden capturas, GIF ni imágenes; tampoco se prometen funciones que no existan en el código (selector de dificultad, controles táctiles o Gamepad, multijugador online).

## Pasos

1. Reescribe `README.md` siguiendo los 14 puntos del contrato, verificando cada dato contra el código actual si hay duda.
2. Pasa la verificación completa (Prettier comprueba también el Markdown).

## Criterios de aceptación

- [x] No queda en `README.md` ninguna mención a que falten niveles, editor, CI, despliegue o fases 1–10 por hacer.
- [x] Los controles coinciden exactamente con el teclado y el ratón implementados.
- [x] Aparecen los 10 niveles con sus nombres y contadores de oleada exactos.
- [x] La descripción de power-ups, editor, arquitectura y tests coincide con el código.
- [x] La hoja de ruta marca 1–10 como hechos y la 11 como futuro.
- [x] No se añaden binarios ni se toca ningún archivo fuera de `README.md`.
- [x] La verificación completa pasa.

## Tests obligatorios

No hay tests nuevos: es una tarea de documentación. `npm run format:check` valida el formato del Markdown y el resto de la verificación debe seguir en verde.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-17 — Ficha creada.
- 2026-12-17 — README reescrito con estado, controles, 10 niveles, editor, arquitectura y hoja de ruta finales; verificación completa en verde.
