# Backlog de mejoras y preparación para tareas atómicas

> **Estado**: Parte A aceptada y en marcha · Parte B, backlog para después de la 1.0 · **Creado**: 2026-12-14
>
> Dos partes: qué falta en el proyecto para trocear cualquier fase o mejora en **tareas atómicas** que se resuelvan en una sesión individual de opencode (Parte A), y el **listado de mejoras** para después de la versión 1.0 (Parte B).

## Decisiones tomadas (2026-12-14)

Tras la sesión de preguntas, la Parte A queda así. Estas decisiones prevalecen sobre el texto original de más abajo.

| Tema | Decisión |
| --- | --- |
| Dónde vive la ficha | En `docs/tasks/`. El issue es **corto**: solo `@opencode` y la ruta de la ficha. La ficha tiene que estar en `main` antes de abrir el issue. |
| Tamaño máximo | **Solo S** (< 150 líneas de producción, sin contar tests). Se revisará tras el piloto. |
| Primeras tareas | **Lint y CI primero**: [T01-01](../tasks/T01-01-lint-prettier.md), [T01-02](../tasks/T01-02-ci.md) y [T01-03](../tasks/T01-03-test-helpers.md). Después, la fase 04. |
| Merge | Siempre **revisión humana** y merge manual. |
| Ficha incompleta | opencode **para y comenta** en el issue; no inventa ni abre PR. |
| Qué documentos edita opencode | Solo su ficha (estado, criterios y registro). La fase, los tableros y el README los actualizamos nosotros al fusionar o al cerrar la fase. Así se evitan conflictos entre PR paralelos. |
| A2, A6 | Las hace opencode mediante fichas: A2 = T01-01 + T01-02; A6 = T01-03. |

Hechos: A1 ([`AGENTS.md`](../../AGENTS.md)), A2 (lint, Prettier y CI, T01-01 y T01-02), A3 ([plantilla](../tasks/_plantilla.md) y [convenciones](../tasks/README.md)), A4 en todas las fases, A6 (utilidades de test, T01-03) y A7 (plantillas de issue y PR en `.github/`). Pendiente: A5 (refactor a registros y `tuning.ts`, tras la 1.0).

## Contexto

BattleTanks tiene la documentación en `docs/`: `PLAN.md`, 11 planes de fase en `docs/phases/`, 10 ADRs en `docs/decisions/` y el tablero de seguimiento en `docs/README.md`. Las fases 01–03 están implementadas y el juego se publica en GitHub Pages con `.github/workflows/deploy.yml`.

El usuario quiere dos cosas:
1. Un **listado de mejoras** para cuando el juego esté terminado (fases 04–10).
2. Saber **qué falta** para que cualquier fase o mejora se pueda trocear en **tareas atómicas**, cada una resoluble en **una sesión individual de opencode**.

Este documento es el análisis y la propuesta; todavía no se ha implementado nada de él.

Datos del entorno relevantes:
- opencode se lanza desde GitHub (`.github/workflows/opencode.yml`): un issue cuyo cuerpo contiene `@opencode` se pasa entero como prompt.
- El modelo es `opencode/big-pickle`, un modelo gratuito y probablemente menos capaz que uno de pago. Por eso las tareas tienen que ser muy autocontenidas.
- **No hay `AGENTS.md`**, que es el archivo de instrucciones de proyecto que lee opencode, ni `CLAUDE.md`.
- No hay CI en los PR: `deploy.yml` solo se ejecuta al hacer push a `main`. Tampoco hay lint.

---

## Parte A — Qué hay que mejorar para trabajar con tareas atómicas

Hoy cada fase es una checklist grande con diseño. Eso sirve para una persona con contexto, pero no para un agente que empieza de cero en cada sesión. Faltan siete cosas, ordenadas por impacto.

### A1. `AGENTS.md` en la raíz (imprescindible)

opencode lo carga en todas las sesiones. Debe contener:
- **Comandos**: `npm ci`, `npm test`, `npm run typecheck`, `npm run build` y, cuando exista, `npm run lint`.
- **Reglas de arquitectura que no se negocian**: `src/sim/` es determinista ([ADR-0002]): nada de DOM, `Date` ni `Math.random`, solo aritmética entera y azar con `state.rng`. Los efectos visuales van fuera de `sim/` ([ADR-0009]). El contenido es original ([ADR-0004]).
- **Mapa del código**: qué va en cada carpeta, un resumen del árbol del README.
- **Definición de hecho**: tests nuevos, todo en verde, y actualizar el documento de la fase o la mejora (checkbox + registro de cambios), el tablero de `docs/README.md` y el README si cambia algo visible para el jugador.
- **Prohibiciones**: no cambiar un ADR aceptado sin una tarea que lo pida, no tocar archivos fuera de la lista de la tarea, no subir dependencias por iniciativa propia, no tocar `.github/`.
- **Idioma**: documentación y comentarios en español; identificadores en inglés.

### A2. Barreras automáticas: que la CI diga si la tarea está bien

Con un modelo modesto, la verificación tiene que ser automática:
- **ESLint + Prettier** (ya pendiente en la fase 01), incluida la regla que prohíbe `Math.random`, `Date` y `performance` en `src/sim/**`.
- **`ci.yml`** en cada PR: `typecheck`, `lint`, `test` y `build`. El PR que abra opencode llega ya validado.
- El **test de determinismo** existente pasa a ser una barrera obligatoria en la CI.
- Opcional, más adelante: un test de humo en navegador con Playwright que cargue la página y compruebe que no hay errores en consola y que el canvas se pinta. El agente no puede «ver» el juego; esto es lo más parecido.

### A3. Una «ficha de tarea» estándar

Nuevo `docs/tasks/_plantilla.md`. Cada tarea es un archivo `docs/tasks/TNN-MM-titulo.md`, donde NN es la fase (o `Mxx` si es una mejora) y MM el orden. Ese mismo texto se pega como cuerpo del issue de GitHub junto con `@opencode`.

Campos:
- **Objetivo**: 1 frase.
- **Contexto mínimo**: enlaces a la fase o mejora y a los ADRs. Nada más.
- **Depende de**: tareas que deben estar fusionadas antes.
- **Archivos a crear o modificar** y **archivos que NO se tocan**.
- **Contrato**: firmas y tipos exactos que tiene que exponer o consumir.
- **Pasos** concretos.
- **Criterios de aceptación** comprobables.
- **Tests obligatorios**, con el nombre del archivo y los casos.
- **Verificación**: `npm run typecheck && npm run lint && npm test && npm run build`.
- **Documentación que hay que actualizar**.
- **Tamaño**: S (< 150 líneas) o M (< 400). Si sale L, se parte.

Regla de oro: **una tarea = un PR = una sesión**, y la tarea no contiene ninguna pregunta abierta.

### A4. Resolver las preguntas abiertas antes de trocear

Cada fase tiene una sección de *Preguntas abiertas*. Un agente no debe decidir diseño: si una tarea lo deja abierto, lo decidirá al azar. Antes de generar las tareas de una fase, se cierran sus preguntas y la decisión se anota en la fase, o en un ADR si condiciona a otras fases.

### A5. Puntos de extensión para que las tareas no choquen

Hoy, añadir un enemigo, un power-up, un terreno o un sonido obliga a tocar los mismos archivos centrales: `sim/types.ts`, el `switch` de `audio/audioBus.ts` y `sim/world.ts`. Si dos sesiones de opencode los tocan en paralelo, habrá conflictos. Propuesta, como tarea de refactor una vez terminadas las fases y antes del backlog:
- **Tablas de datos o registros**: `ENEMY_STATS`, `POWER_UP_EFFECTS: Record<PowerUpKind, fn>`, `TERRAIN_RULES`, mapa de eventos a efectos de sonido, lista de escenas del menú. Así, añadir algo es crear un archivo nuevo y una línea en el registro.
- **`src/config/tuning.ts`** con todas las constantes de equilibrio (velocidades, tiempos, probabilidades). Las tareas de ajuste quedan aisladas de la lógica.
- **Tareas de contrato primero**: cualquier tarea que cambie `types.ts` o la firma de `createState` o `step` se marca como **secuencial**. Las que solo consumen ese contrato pueden ir en paralelo.

### A6. Utilidades de test compartidas

Mover `stateWith()` (hoy en `tests/tank.test.ts`) y otras utilidades parecidas a `tests/helpers.ts`, y añadir constructores de escenarios (mapa vacío, enemigo en una posición, tick N). Las tareas escriben tests mucho más rápido y de forma homogénea, y el modelo tiene menos sitio donde inventar.

### A7. Plantillas en GitHub

- `.github/ISSUE_TEMPLATE/tarea.md`, que reproduce la ficha de A3 e incluye `@opencode`.
- `.github/pull_request_template.md` con una checklist que exige el enlace a la tarea, los tests y los documentos actualizados.
- El estado se sigue en un sitio: la tarea en `docs/tasks/` enlaza su issue y el tablero de `docs/README.md` cuenta las tareas por fase.

### Flujo resultante

```
Fase o mejora (docs/phases | docs/backlog)
   └─ cerrar preguntas abiertas (+ ADR si hace falta)
       └─ trocear en tareas docs/tasks/T…md  (contrato primero, luego paralelas)
           └─ issue con @opencode  →  sesión de opencode  →  PR
               └─ CI (typecheck, lint, test, build)  →  revisión  →  merge
                   └─ actualizar tarea, fase y tablero
```

Ejemplo de troceo de la fase 04 (piloto recomendado):

| Tarea | Contenido | Tipo |
| --- | --- | --- |
| T04-01 | `WEAPON_STATS` + `tryFire` (crear la bala, límite y cooldown) | contrato |
| T04-02 | `updateBullets`: movimiento y colisión con terreno y bordes | paralela tras 01 |
| T04-03 | Colisión con la base y con tanques (escudo y hp) | tras 02 |
| T04-04 | Bala contra bala | tras 02 |
| T04-05 | `EffectsLayer` + sprites de bala y explosión + reenvío en `GameScene` | paralela tras 01 |
| T04-06 | Cerrar la fase: ADR-0009 a *Aceptada*, tablero y README | final |

---

## Parte B — Backlog de mejoras post-1.0

Cada mejora tendrá su documento `docs/backlog/Mxx-titulo.md`, con el mismo formato que un plan de fase (objetivo, alcance, diseño, tareas, criterios, tests, preguntas y registro de cambios), y se troceará en tareas con el flujo anterior.

Tamaño: S = 1 tarea · M = 2–4 tareas · L = 5 o más.

### Jugabilidad

| ID | Mejora | Tamaño | Depende de | Nota |
| --- | --- | --- | --- | --- |
| M01 | 2 jugadores local (mismo teclado) | M | 06 | La simulación ya lo admite; es el paso previo al online |
| M02 | Selector de dificultad | S | 05, A5 | Ajusta `tuning.ts` |
| M03 | Corrección de esquinas al girar | S | 03 | Pregunta abierta de la fase 03 |
| M04 | Nuevos enemigos (p. ej. artillero de largo alcance, minador) | M c/u | A5 | Una entrada en `ENEMY_STATS` + IA |
| M05 | Nuevos power-ups (barco para cruzar agua, minas, torreta temporal) | S–M c/u | 07, A5 | |
| M06 | Nuevos terrenos (ladrillo reforzado, teletransporte, puente destructible) | M c/u | A5 | Exige un carácter nuevo en el formato ([ADR-0005]) |
| M07 | Jefe al final de cada 5 niveles | L | M04 | |
| M08 | Modo supervivencia (oleadas infinitas y marcador) | M | 06 | |
| M09 | Versus local (jugador contra jugador) | M | M01 | |
| M10 | Logros o medallas | M | 06 | Escuchan los `SimEvent` |

### Contenido y editor

| ID | Mejora | Tamaño | Depende de |
| --- | --- | --- | --- |
| M11 | Generador procedural de niveles con semilla + validación con BFS | M | 10 |
| M12 | Nivel diario (semilla = fecha) | S | M11 |
| M13 | Compartir un nivel por URL (nivel codificado en el `#hash`) | S | 09 |
| M14 | Validación de camino en vivo dentro del editor | S | 09, 10 (BFS) |
| M15 | Packs de niveles importables | S | 09 |

### Plataforma y controles

| ID | Mejora | Tamaño | Depende de |
| --- | --- | --- | --- |
| M16 | Mando (Gamepad API) | S | 03 |
| M17 | Controles táctiles para móvil | M | 03, 06 |
| M18 | Reasignar teclas | S | M20 |
| M19 | PWA instalable y sin conexión | S | 10 |

### Experiencia y accesibilidad

| ID | Mejora | Tamaño | Depende de |
| --- | --- | --- | --- |
| M20 | Menú de opciones (volumen, escala, pantalla completa) | M | 06, 08 |
| M21 | Idiomas: español e inglés | M | 06 (fuente bitmap) |
| M22 | Accesibilidad: alto contraste, paleta para daltónicos, menos parpadeo | S | M20 |
| M23 | Tutorial interactivo | M | 06 |

### Visual y audio

| ID | Mejora | Tamaño | Depende de |
| --- | --- | --- | --- |
| M24 | Filtro CRT o scanlines opcional | S | M20 |
| M25 | Temas visuales (otra paleta o hoja de sprites) | M | 02 |
| M26 | Música opcional durante la partida | S | 08 |

### Técnica y calidad

| ID | Mejora | Tamaño | Depende de | Nota |
| --- | --- | --- | --- | --- |
| M27 | Grabar y reproducir partidas | M | 06 | Sirve también para reportar errores y preparar el online |
| M28 | Guardar y continuar una partida en curso | S | 06 | El estado ya es JSON |
| M29 | Tests e2e con Playwright y capturas | M | A2 | Verificación visual para los agentes |
| M30 | Indicador de FPS y modo depuración (`?debug&seed=&level=`) | S | — | Facilita reproducir errores |

### Online (después de la fase 11)

| ID | Mejora | Tamaño | Depende de |
| --- | --- | --- | --- |
| M31 | Rollback netcode | L | 11, M27 |
| M32 | Versus online y ranking | L | 11, M09 |
| M33 | Espectadores | M | 11 |

**Ganancias rápidas** (S, independientes, ideales para probar el flujo con opencode): M03, M13, M16, M28 y M30.

---

## Parte C — Archivos que hay que crear

| Archivo | Propósito |
| --- | --- |
| `AGENTS.md` | Instrucciones para opencode (A1) |
| `docs/tasks/_plantilla.md` y `docs/tasks/README.md` | Ficha de tarea y convenciones (A3) |
| `docs/backlog/README.md` | El listado de la Parte B con su estado |
| `docs/backlog/Mxx-*.md` | Un documento por mejora, creado cuando se vaya a abordar |
| `.github/workflows/ci.yml` | Barreras en los PR (A2) |
| `.github/ISSUE_TEMPLATE/tarea.md`, `.github/pull_request_template.md` | A7 |
| `eslint.config.js`, `.prettierrc` | A2; cierra la tarea pendiente de la fase 01 |
| `tests/helpers.ts` | A6 |
| Actualizar `docs/README.md` | Añadir el tablero del backlog y el flujo de tareas |
| Actualizar cada `docs/phases/0N-*.md` | Sección «Tareas atómicas» con enlaces a `docs/tasks/` |

Orden recomendado:
1. A1 (`AGENTS.md`) + A2 (lint y CI) + A3 (plantilla) + A7.
2. Pilotar con la fase 04: cerrar sus preguntas abiertas, trocearla en T04-01…06 y lanzar T04-01 con opencode.
3. Ajustar la plantilla con lo aprendido y repetir con las fases 05–10.
4. Tras la 1.0: A5 (refactor a registros y `tuning.ts`) + A6, y después el backlog.

## Verificación del enfoque

- **Piloto**: crear el issue de T04-01 con la ficha y `@opencode`, y comprobar que:
  - el PR que genera solo toca los archivos listados;
  - pasa `ci.yml`;
  - incluye los tests pedidos;
  - actualiza la tarea, la fase y el tablero.
- Si el modelo se sale del alcance o inventa diseño: reducir el tamaño de la tarea, hacer más explícito el contrato o mover más reglas a `AGENTS.md`.
- Medir después de 3–4 tareas: PR aceptados sin retoques frente a PR rehechos. Con esa cifra se decide el tamaño máximo de las tareas.

[ADR-0002]: ../decisions/0002-simulacion-determinista.md
[ADR-0004]: ../decisions/0004-contenido-original-procedural.md
[ADR-0005]: ../decisions/0005-formato-nivel-texto.md
[ADR-0009]: ../decisions/0009-efectos-fuera-de-sim.md


## Registro de cambios

- 2026-12-14 — Documento creado a partir del análisis de la sesión de planificación.
- 2026-12-14 — Sesión de preguntas: se cierran las decisiones de la Parte A (ver «Decisiones tomadas»). Se crean `AGENTS.md`, `docs/tasks/` con las fichas T01-01…03 y T04-01…06, y las plantillas de issue y PR.
