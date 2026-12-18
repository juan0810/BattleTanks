# Backlog post-1.0

> **Estado**: backlog activo · **Base**: versión 1.0 (fases 01–10 cerradas) · **Actualizado**: 2026-12-18

Lista de mejoras para después de la 1.0. No es un plan de fase: cada mejora se convierte en un documento propio (`docs/backlog/Mxx-titulo.md`) y en fichas atómicas cuando se decide abordarla.

## Situación de partida

- La versión 1.0 está cerrada: fases 01–10 ✅, las 57 fichas de `docs/tasks/` en ✅ y sin issues abiertos.
- El prerrequisito **A5** (refactor a registros y `tuning.ts`) está terminado y fusionado (PR #87).
- **Ninguna de las 33 mejoras Mxx ha empezado** (0 de 33); M02, M04, M05 y M06 ya tienen A5 resuelto.
- La fase 11 (online) está fuera del alcance actual; sus mejoras quedan bloqueadas.

## Leyenda

| Símbolo | Significado |
| --- | --- |
| ⬜ | Pendiente, sin empezar |
| 🟡 | En curso: documento `Mxx` escrito o fichas lanzadas |
| ✅ | Hecha y fusionada |
| 💤 | Bloqueada o fuera del alcance actual |

**Tamaño** (número de tareas, no líneas): S = 1 tarea · M = 2–4 tareas · L = 5 o más.

## Cómo se aborda una mejora

1. Elegir una mejora del tablero.
2. Escribir `docs/backlog/Mxx-titulo.md` con el mismo formato que un plan de fase: objetivo, alcance, diseño, tareas, criterios de aceptación, tests, preguntas abiertas y registro de cambios.
3. Cerrar las preguntas abiertas. Si la decisión condiciona otras mejoras, escribir un ADR.
4. Trocear en fichas `docs/tasks/TMxx-MM-titulo.md` (contrato primero; después, paralelas).
5. Lanzar cada ficha como issue con `@opencode` → PR → CI → revisión → merge.
6. Actualizar el documento `Mxx`, este tablero y, si cambia algo visible, el README.

Reglas: una tarea = una ficha = un PR = una sesión. Tamaño máximo S (menos de 150 líneas de producción). Ninguna ficha se lanza con preguntas abiertas.

## Prerrequisito: A5

| ID | Trabajo | Estado | Por qué |
| --- | --- | --- | --- |
| A5 | [Refactor a registros y `src/config/tuning.ts`](A5-registros-tuning.md) | ✅ | Hoy el equilibrio está repartido por `sim/` y añadir contenido obliga a tocar archivos centrales. Sin esto, M02, M04, M05 y M06 chocan entre sí y con el código existente. |

Qué incluye:

- `src/config/tuning.ts` con las constantes de equilibrio (velocidades, tiempos, probabilidades).
- Registros de datos: `POWER_UP_EFFECTS` (hoy un `switch` en `powerups.ts`), `TERRAIN_RULES`, mapa de `SimEvent` a sonido y lista de escenas del menú.
- `ENEMY_STATS` ya es un registro; sirve de modelo.

A5 tocó `sim/types.ts`, `sim/ai.ts`, `sim/powerups.ts` y el audio. Tuvo sus propias fichas (`TA5-01`…`TA5-05`) y el [ADR-0011](../decisions/0011-registros-y-tuning.md). Fue el primer trabajo del backlog.

## Hoja de ruta

Orden sugerido. Las olas no son obligatorias: solo evitan dependencias rotas.

| Ola | Contenido | Objetivo |
| --- | --- | --- |
| 0 | A5 ✅ | Dejar el código preparado para añadir contenido sin conflictos |
| 1 | M13, M16, M19, M26, M28, M30 | Ganancias rápidas, independientes y de tamaño S |
| 2 | M01, M03, M08, M09, M10 | Jugabilidad local y modos |
| 3 | M02, M04, M05, M06, M07 | Contenido nuevo sobre A5 |
| 4 | M11, M12, M14, M15 | Generación, validación y packs de niveles |
| 5 | M17, M18, M20, M21, M22, M23, M24, M25 | Plataforma, opciones y accesibilidad |
| 6 | M27, M29 | Replays y verificación visual |
| 7 | M31, M32, M33 | Online, solo después de la fase 11 |

## Tablero del backlog

### Jugabilidad

| ID | Mejora | Tamaño | Depende de | Estado | Nota |
| --- | --- | --- | --- | --- | --- |
| M01 | 2 jugadores local (mismo teclado) | M | — | ⬜ | `GameState.players[]` y el segundo punto de aparición ya existen; falta la entrada del jugador 2 y las reglas |
| M02 | Selector de dificultad | S | A5 | ⬜ | Ajusta valores de `tuning.ts` |
| M03 | Corrección de esquinas al girar | S | Decisión de la fase 03 | ⬜ | La alineación a rejilla ya está hecha; falta el empuje de ≤ 3 px al rozar una esquina |
| M04 | Nuevos enemigos (artillero, minador…) | M | A5 | ⬜ | `ENEMY_STATS` ya es un registro; falta la IA de cada tipo |
| M05 | Nuevos power-ups (barco, minas, torreta) | S/M | A5 | ⬜ | Hoy los efectos son un `switch` en `powerups.ts` |
| M06 | Nuevos terrenos (ladrillo reforzado, teletransporte, puente) | M | A5, ADR-0005 | ⬜ | Exige un carácter nuevo en el formato de nivel |
| M07 | Jefe cada 5 niveles | L | M04 | ⬜ | — |
| M08 | Modo supervivencia (oleadas infinitas) | M | — | ⬜ | — |
| M09 | Versus local | M | M01 | ⬜ | — |
| M10 | Logros o medallas | M | — | ⬜ | Escuchan los `SimEvent` |

### Contenido y editor

| ID | Mejora | Tamaño | Depende de | Estado | Nota |
| --- | --- | --- | --- | --- | --- |
| M11 | Generador procedural de niveles con semilla | M | — | ⬜ | El validador BFS (`hasOpenPath`) ya existe en `src/sim/map.ts` |
| M12 | Nivel diario (semilla = fecha) | S | M11 | ⬜ | — |
| M13 | Compartir un nivel por URL | S | — | ⬜ | El nivel ya se exporta a JSON; falta codificarlo en el `#hash` |
| M14 | Validación de camino en vivo en el editor | S | — | ⬜ | Reutiliza `hasOpenPath` de `src/sim/map.ts` |
| M15 | Packs de niveles importables | S | — | ⬜ | Hoy se importa y exporta un nivel suelto |

### Plataforma y controles

| ID | Mejora | Tamaño | Depende de | Estado | Nota |
| --- | --- | --- | --- | --- | --- |
| M16 | Mando (Gamepad API) | S | — | ⬜ | — |
| M17 | Controles táctiles para móvil | M | — | ⬜ | — |
| M18 | Reasignar teclas | S | M20 | ⬜ | — |
| M19 | PWA instalable y sin conexión | S | — | ⬜ | — |

### Experiencia y accesibilidad

| ID | Mejora | Tamaño | Depende de | Estado | Nota |
| --- | --- | --- | --- | --- | --- |
| M20 | Menú de opciones (volumen, escala, pantalla completa) | M | — | ⬜ | El volumen y el silencio ya funcionan con `+`, `-` y `M`; falta el menú |
| M21 | Idiomas: español e inglés | M | — | ⬜ | La fuente bitmap ya existe |
| M22 | Accesibilidad: alto contraste, paleta para daltónicos, menos parpadeo | S | M20 | ⬜ | — |
| M23 | Tutorial interactivo | M | — | ⬜ | — |

### Visual y audio

| ID | Mejora | Tamaño | Depende de | Estado | Nota |
| --- | --- | --- | --- | --- | --- |
| M24 | Filtro CRT o scanlines opcional | S | M20 | ⬜ | — |
| M25 | Temas visuales (otra paleta u hoja de sprites) | M | — | ⬜ | — |
| M26 | Música durante la partida | S | — | ⬜ | El secuenciador ya existe; hoy la música solo suena en menús, recuento y game over |

### Técnica y calidad

| ID | Mejora | Tamaño | Depende de | Estado | Nota |
| --- | --- | --- | --- | --- | --- |
| M27 | Grabar y reproducir partidas | M | — | ⬜ | El estado es JSON y la simulación es determinista; falta grabar las entradas |
| M28 | Guardar y continuar una partida en curso | S | — | ⬜ | — |
| M29 | Tests e2e con Playwright y capturas | M | — | ⬜ | La CI ya existe |
| M30 | Indicador de FPS y modo depuración (`?debug&seed=&level=`) | S | — | ⬜ | — |

### Online (después de la fase 11)

| ID | Mejora | Tamaño | Depende de | Estado | Nota |
| --- | --- | --- | --- | --- | --- |
| M31 | Rollback netcode | L | Fase 11, M27 | 💤 | — |
| M32 | Versus online y ranking | L | Fase 11, M09 | 💤 | — |
| M33 | Espectadores | M | Fase 11 | 💤 | — |

## Pendientes fuera del backlog

- **Ajuste manual de dificultad** de la fase 10: opcional y sin ficha; las notas van al registro de cambios de la fase.
- **Fase 03**: decidir si se añade la corrección de esquinas (alimenta M03).
- **Fase 11**: cerrar sus preguntas abiertas (lockstep o servidor autoritativo, desconexiones y hosting) antes de M31–M33.
- **Fase 02**: sus dos preguntas ya quedaron resueltas por T07-03 y T10-08; falta anotarlo en la fase.

## Registro de cambios

- 2026-12-14 — Documento creado a partir del análisis de la sesión de planificación.
- 2026-12-14 — Sesión de preguntas: se cierran las decisiones del proceso (Parte A) y se crean `AGENTS.md`, `docs/tasks/` y las plantillas de issue y PR.
- 2026-12-17 — Reescritura como plan de backlog: se retira la Parte A ya completada y la Parte C de archivos ya creados, se actualiza el estado real tras la 1.0, se limpian dependencias muertas y se añaden hoja de ruta y tablero con estado por mejora.
- 2026-12-18 — A5 pasa a 🟡: creados [A5-registros-tuning.md](A5-registros-tuning.md), ADR-0011 y las fichas TA5-01…TA5-05. Se corrige la nota de M11/M14: `hasOpenPath` ya está en `src/sim/map.ts`.
- 2026-12-18 — A5 pasa a ✅ tras fusionar el PR #87 (0 de 33 Mxx empezadas). Las mejoras que dependían de A5 quedan desbloqueadas.
