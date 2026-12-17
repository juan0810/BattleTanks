# Fase 10 — Contenido y pulido

> **Estado**: ✅ Hecho · **Depende de**: 06, 07, 08, 09 · **Última revisión**: 2026-12-17

## Objetivo

Pasar de «funciona» a «da gusto jugarlo»: una campaña de 10 niveles con buena curva de dificultad, detalles visuales, publicación en la web y calidad del código asegurada.

## Alcance

**Dentro**: niveles 2–10, ajuste de dificultad, partículas y detalles visuales, optimización del render, CI, despliegue y documentación final.

**Fuera**: modo online (11) y controles táctiles o de mando (posible fase futura).

## Diseño

### Campaña

Los niveles 2–10 quedan fijados en las fichas [T10-02](../tasks/T10-02-niveles-2-4.md), [T10-03](../tasks/T10-03-niveles-5-7.md) y [T10-04](../tasks/T10-04-niveles-8-10.md) con su rejilla de 13×13 celdas (`levelFromCells`) y su oleada exacta de 20 enemigos; [T10-05](../tasks/T10-05-campana-10-niveles.md) los enlaza en orden. Todos son de diseño propio ([ADR-0004](../decisions/0004-contenido-original-procedural.md)).

| Nivel | Idea | Oleada (básico / rápido / disparo rápido / blindado) |
| --- | --- | --- |
| 1 | Primer contacto: pasillos simples | 14 / 3 / 2 / 1 |
| 2 | Muralla: una línea de ladrillo que hay que abrir | 12 / 4 / 2 / 2 |
| 3 | Islas: agua que divide el campo | 10 / 5 / 3 / 2 |
| 4 | Bosque: muchos arbustos, emboscadas | 8 / 6 / 3 / 3 |
| 5 | Fortaleza: roca alrededor del centro | 8 / 4 / 5 / 3 |
| 6 | Lago helado: hielo y deslizamientos | 6 / 6 / 4 / 4 |
| 7 | Laberinto: pasillos estrechos | 6 / 5 / 5 / 4 |
| 8 | Puentes: cruces de agua estrechos | 4 / 6 / 5 / 5 |
| 9 | Acero: mucha roca, ideal para el arma de nivel 3 | 4 / 4 / 6 / 6 |
| 10 | Asedio final | 2 / 5 / 5 / 8 |

El nivel 1 actual ya cumple la composición de su fila. El test de «niveles jugables» se amplía con: que exista un camino terrestre (sin contar ladrillo) desde cada punto de aparición hasta el anillo de la base, comprobado con un BFS sobre la rejilla ([T10-01](../tasks/T10-01-camino-bfs.md)).

### Dificultad

- Palancas: composición de la oleada, `spawnInterval` (fase 05), porcentajes de la IA y número de portadores.
- La curva base ya es creciente: la tabla de oleadas pesa más hacia tipos duros, `spawnTicks = max(90, 190 − 8 × levelIndex)` (190 ticks en el nivel 1, 110 en el 10), la IA de la fase 05 (`HUNT_AFTER_TICKS = 480`, `ASSAULT_AFTER_TICKS = 1200`) y portadores en los enemigos 4, 11 y 18. Las fichas T10-01…T10-09 no cambian constantes de equilibrio.
- Sesiones de ajuste de dificultad: tarea manual del planificador tras integrar T10-05. Las notas (qué nivel resultó demasiado fácil o difícil y qué se cambió) van al *Registro de cambios* de esta fase; si se cambia un valor, se actualizan los tests que lo fijan.

### Pulido visual (render, [ADR-0009](../decisions/0009-efectos-fuera-de-sim.md))

- **Escombros y temblor** ([T10-06](../tasks/T10-06-escombros-temblor.md)): al romper ladrillo salen 4 partículas de 1 px, deterministas, con gravedad y 24 ticks de vida; la pantalla tiembla 2 px durante 20 ticks al caer la base o al recoger la bomba. Ambos viven en `src/render/` y se conectan en `GameScene`.
- **Transiciones entre escenas** ([T10-07](../tasks/T10-07-transiciones-escena.md)): cortinilla negra vertical de 18 ticks (9 de cierre y 9 de apertura, 0,3 s a 60 Hz) en `SceneManager`, congelando las escenas durante el cambio.
- **Terreno pintado en caché** ([T10-08](../tasks/T10-08-terreno-cache.md)): el terreno estático (ladrillo, roca e hielo) se dibuja en un canvas fuera de pantalla que solo se redibuja al recibir `brickHit` o `rockHit`, al cambiar el mapa o al cambiar el estado de fortificación. El agua animada, los arbustos por encima de los tanques y el parpadeo del anillo fortificado se mantienen igual.

### Calidad y publicación

- ESLint + Prettier: hecho en la fase 01 ([T01-01](../tasks/T01-01-lint-prettier.md)).
- **GitHub Actions**: hecho en la fase 01 ([T01-02](../tasks/T01-02-ci.md)); `.github/workflows/ci.yml` ejecuta typecheck, lint, formato, tests y build en cada PR.
- **Despliegue en GitHub Pages**: `.github/workflows/deploy.yml` ya publica `dist/` desde `main`; URL pública `https://juan0810.github.io/BattleTanks/`.
- **README final** ([T10-09](../tasks/T10-09-readme-final.md)): estado real, 10 niveles, editor, controles definitivos, arquitectura, tests y hoja de ruta. No se añaden capturas ni GIF en esta fase (no hay pipeline de capturas y el arte es procedural); quedan como mejora opcional.

## Tareas

### Tareas atómicas

| Ficha | Contenido | Tipo | Depende de | Estado |
| --- | --- | --- | --- | --- |
| [T10-01](../tasks/T10-01-camino-bfs.md) | Camino jugable (BFS) en los niveles | paralela | — | ✅ |
| [T10-02](../tasks/T10-02-niveles-2-4.md) | Niveles 2–4: Muralla, Islas, Bosque | paralela | — | ✅ |
| [T10-03](../tasks/T10-03-niveles-5-7.md) | Niveles 5–7: Fortaleza, Lago helado, Laberinto | paralela | — | ✅ |
| [T10-04](../tasks/T10-04-niveles-8-10.md) | Niveles 8–10: Puentes, Acero, Asedio final | paralela | — | ✅ |
| [T10-05](../tasks/T10-05-campana-10-niveles.md) | Campaña de 10 niveles y determinismo con el nivel 10 | secuencial | T10-01…04 | ✅ |
| [T10-06](../tasks/T10-06-escombros-temblor.md) | Escombros al romper ladrillo y temblor de pantalla | paralela | — | ✅ |
| [T10-07](../tasks/T10-07-transiciones-escena.md) | Transiciones entre escenas: cortinilla vertical | paralela | — | ✅ |
| [T10-08](../tasks/T10-08-terreno-cache.md) | Terreno estático en caché | secuencial | T10-06 | ✅ |
| [T10-09](../tasks/T10-09-readme-final.md) | README final: 10 niveles, editor, controles y publicación | final | T10-05…08 | ✅ |

### Lista original

- [x] Niveles 2–10 con el editor — T10-02…T10-05
- [x] Test de camino (BFS) en los niveles incluidos — T10-01
- [ ] Sesiones de ajuste de dificultad, con notas — manual del planificador tras T10-05 (no es una ficha de opencode); pendiente y opcional tras la 1.0
- [x] Escombros, temblor y transiciones — T10-06 y T10-07
- [x] Terreno en caché — T10-08
- [x] CI con GitHub Actions — hecho en T01-02
- [x] Despliegue en GitHub Pages — `deploy.yml` ya operativo
- [x] README final — T10-09

## Criterios de aceptación

- Se pueden jugar los 10 niveles seguidos; cada uno se siente distinto y algo más difícil que el anterior.
- El juego va a 60 FPS estables en un portátil normal.
- Cada push pasa la CI y el juego está publicado en una URL pública.

## Tests

- Camino con BFS para todos los niveles incluidos ([T10-01](../tasks/T10-01-camino-bfs.md)).
- Todas las oleadas tienen 20 enemigos y la composición de la tabla ([T10-05](../tasks/T10-05-campana-10-niveles.md)).
- El determinismo se comprueba también con el nivel 10 ([T10-05](../tasks/T10-05-campana-10-niveles.md)).
- Lógica pura de escombros, temblor, transiciones de escena y caché de terreno ([T10-06](../tasks/T10-06-escombros-temblor.md), [T10-07](../tasks/T10-07-transiciones-escena.md), [T10-08](../tasks/T10-08-terreno-cache.md)).

## Decisiones

Sin ADR nuevo: los niveles encajan en `LevelData`, las constantes de dificultad siguen en `sim/` y los efectos visuales se quedan en `render/` y `core/` según [ADR-0009](../decisions/0009-efectos-fuera-de-sim.md). No hay selector de dificultad ni controles táctiles/Gamepad en esta versión.

## Preguntas abiertas

Ninguna.

### Resueltas (2026-12-17)

- **Selector de dificultad (fácil / normal / difícil)**: no entra en la versión 1.0; queda en el backlog M02 para después de la 1.0.
- **Controles táctiles y Gamepad API**: no entran; quedan como fase futura (backlog M16/M17).
- **Capturas o GIF en el README**: no se añaden en esta fase; T10-09 actualiza el texto, los controles, la arquitectura y la hoja de ruta sin binarios.
- **Ajuste de dificultad**: se mantienen las palancas actuales (oleada, `spawnTicks`, IA y portadores); las sesiones manuales de ajuste fino se hacen tras T10-05 y se anotan en el registro de cambios de esta fase.

## Registro de cambios

- 2026-12-14 — Documento creado.
- 2026-12-17 — Preguntas abiertas resueltas, publicación y README concretados, y fase troceada en T10-01…T10-09.
- 2026-12-17 — Fase cerrada: T10-01…T10-09 fusionadas (PR #72…#85), verificación en verde y publicación en GitHub Pages correcta. Queda como tarea manual opcional el ajuste fino de dificultad tras la 1.0.
