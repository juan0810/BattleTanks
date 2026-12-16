# Fase 05 — Enemigos e IA

> **Estado**: ✅ Hecho · **Depende de**: 04 · **Última revisión**: 2026-12-16

## Objetivo

Que aparezcan los 20 enemigos del nivel, se muevan, disparen y vayan a por el jugador y la base, y que el jugador pierda vidas y reaparezca.

## Alcance

**Dentro**: spawner con animación de aparición, los 4 tipos con sus estadísticas, velocidades en punto fijo, IA, disparo enemigo, muerte y reaparición del jugador, enemigos portadores de power-up (solo la marca y el parpadeo), sprites por tipo.

**Fuera**: puntuación, victoria y pantallas (06); el power-up que suelta el portador (07).

## Diseño

### Velocidades ([ADR-0008](../decisions/0008-velocidades-punto-fijo.md))

- Nuevos campos en `Tank`: `moveAcc` (resto en 1/16 px) y `aiTicks` (temporizador de la IA).
- `moveTank` avanza `(moveAcc += speed16) >> 4` píxeles y guarda el resto. El jugador pasa a `speed16 = 16` sin cambiar su comportamiento: los tests de la fase 03 deben seguir pasando igual.

### Estadísticas por tipo (`sim/enemies.ts`, nuevo)

| Tipo | `speed16` | Bala (px/tick) | Prob. de disparo por tick | `hp` | Sprite |
| --- | --- | --- | --- | --- | --- |
| `basic` | 8 | 2 | 1/64 | 1 | casco cuadrado, cañón corto |
| `fast` | 24 | 3 | 1/48 | 1 | casco estrecho, orugas finas |
| `rapid` | 12 | 4 | 1/24 | 1 | cañón largo |
| `armored` | 10 | 3 | 1/40 | 4 | casco ancho con placas |

- Un enemigo tiene como mucho 1 bala viva y respeta `cooldown`.
- Colores: plateado por defecto. El blindado cambia de tono según su `hp` (4 → verde oliva … 1 → plateado). El **portador** alterna rojo y su color cada 8 ticks.

### Spawner (`sim/spawner.ts`)

- Nueva lista `state.spawns: { x, y, ticks, kind }[]`: la animación de aparición está **en la simulación** porque reserva el punto y retrasa al tanque ([ADR-0009](../decisions/0009-efectos-fuera-de-sim.md), excepción).
- Cada `spawnInterval` ticks, si `spawnQueue` no está vacía y `enemigosVivos + spawns.length < MAX_ENEMIES_ON_FIELD` (4):
  - Se elige el siguiente punto en el orden centro → derecha → izquierda (índice rotatorio en `state.spawnPoint`).
  - Si el punto está ocupado por un tanque, se prueba el siguiente; si los tres lo están, se espera al próximo tick.
  - Se crea una aparición con `ticks = 60` (1 s de estrella parpadeante). Al llegar a 0, nace el tanque mirando hacia abajo.
- `spawnInterval = max(90, 190 − 8 × índiceDeNivel)` ticks. El primer enemigo aparece en el tick 1, sin esperar. **En esta fase el índice es siempre 0** (`SPAWN_INTERVAL = 190`): el estado no conoce todavía el número de nivel; la progresión llega con la campaña en la fase 06.
- **Portadores**: los enemigos número 4, 11 y 18 de la oleada (deterministas, sin azar). Configurable por nivel en el futuro.

### IA (`sim/ai.ts`)

`thinkEnemy` devuelve un `InputCmd`, igual que un jugador.

- **Objetivo según el tiempo** transcurrido desde que nació el enemigo:
  - 0–8 s: *deambular* (sin objetivo).
  - 8–20 s: *cazar*, con el jugador más cercano como objetivo.
  - +20 s: *asaltar*, con la base como objetivo.
- **Cambio de dirección** cuando: (a) en el tick anterior no pudo moverse (choque), o (b) `aiTicks` llega a 0 (cada 32–96 ticks, al azar) y está alineado a la rejilla de 8.
- **Elegir dirección**: con objetivo, 50 % hacia el objetivo por el eje de mayor distancia, 25 % por el otro eje y 25 % al azar. Sin objetivo: 50 % abajo, 50 % cualquiera de las otras tres.
- **Disparo**: cada tick, con la probabilidad de su tipo. Si el objetivo está alineado en su fila o columna y mira hacia él, dispara siempre (si puede).
- **Congelación**: con `freezeTicks > 0` devuelve `NO_INPUT` (la usará la fase 07).
- Todo el azar sale de `state.rng`.

### Jugador: muerte y reaparición (`sim/rules.ts`)

- Al morir: el tanque se elimina, `lives--`, `weaponLevel = 0`, `tankId = null` y `respawnTicks = 60`; emite `playerKilled`.
- Al llegar a 0 con `lives > 0`, reaparece en su punto con escudo. Si el punto está ocupado, espera.
- Con `lives === 0` y sin tanque: derrota (la escena de game over llega en la fase 06; aquí basta con `status = 'lost'`).
- **Vidas**: `START_LIVES` = 3 cuenta las vidas *de reserva + la actual*. Se decide aquí cómo mostrarlo en el HUD (pregunta abierta).

### Render

- Sprites distintos por tipo (función `tankUp` parametrizada por silueta) y paletas: blindado por `hp`, portador parpadeante.
- Estrella de aparición: 4 fotogramas que crecen y encogen.
- HUD: iconos de tanque pequeños en 2 columnas, uno por enemigo pendiente.

## Tareas atómicas

Cada tarea es una ficha para opencode (ver [docs/tasks/](../tasks/README.md)). La columna *Estado* se actualiza al fusionar el PR.

| Ficha | Contenido | Tipo | Depende de | Estado |
| --- | --- | --- | --- | --- |
| [T05-01](../tasks/T05-01-contrato-enemigos.md) | Campos nuevos, `ENEMY_STATS`, `spawnEnemy`, punto fijo, disparo enemigo | contrato | — | ✅ |
| [T05-02](../tasks/T05-02-spawner.md) | Spawner: intervalo, máximo 4, rotación, estrella, portadores | paralela | T05-01 | ✅ |
| [T05-03](../tasks/T05-03-ia.md) | IA: modos, cambio de dirección, disparo, congelación | paralela | T05-01 | ✅ |
| [T05-04](../tasks/T05-04-vidas.md) | Muerte, reaparición y derrota por vidas | paralela | T05-01 | ✅ |
| [T05-05](../tasks/T05-05-sprites-enemigos.md) | Sprites por tipo, blindado por `hp`, portador parpadeante | paralela | T05-01 | ✅ |
| [T05-06](../tasks/T05-06-estrella-hud.md) | Estrella de aparición y HUD (iconos y vidas de reserva) | secuencial | T05-05 | ✅ |
| [T05-07](../tasks/T05-07-partida-completa.md) | Tests de integración: partida completa y determinismo | final | T05-02, T05-03, T05-04 | ✅ |

**Cierre de la fase** (lo hacemos nosotros): jugar en `npm run dev` y comprobar los criterios de aceptación, pasar [ADR-0008](../decisions/0008-velocidades-punto-fijo.md) a *Aceptada* (o ajustarlo) y poner la fase en ✅ aquí, en el tablero de `docs/README.md` y en la hoja de ruta del README principal.

### Lista original

- [x] Punto fijo: `moveAcc` en `Tank` y `moveTank` con acumulador (sin romper los tests de la fase 03)
- [x] `sim/enemies.ts` con `ENEMY_STATS` y `spawnEnemy`
- [x] Spawner con apariciones en `state.spawns` y rotación de puntos
- [x] IA: modos, cambio de dirección, disparo por probabilidad y por alineación
- [x] Disparo enemigo reutilizando `tryFire` con las estadísticas del tipo
- [x] Muerte, reaparición y derrota por vidas
- [x] Portadores (números 4, 11 y 18) y su parpadeo
- [x] Sprites por tipo, estrella de aparición, iconos en el HUD
- [x] Tests
- [x] Pasar [ADR-0008](../decisions/0008-velocidades-punto-fijo.md) a *Aceptada* (o ajustarlo)

## Criterios de aceptación

- Nunca hay más de 4 enemigos (contando las apariciones) y salen los 20, en el orden de la oleada.
- Cada tipo se distingue a simple vista y se mueve a su velocidad.
- Los enemigos acaban yendo a por la base si no se les detiene.
- Al recibir un disparo, el jugador explota, pierde una vida y reaparece con escudo; sin vidas, la partida termina.

## Tests

`tests/enemies.test.ts`:
- El spawner respeta el máximo de 4, el intervalo y el orden centro → derecha → izquierda, y espera si los puntos están ocupados.
- La aparición dura 60 ticks y bloquea el punto.
- Velocidad media de cada tipo en 160 ticks (p. ej., el básico avanza 80 px en campo abierto).
- La IA cambia de dirección al chocar.
- Con `freezeTicks > 0` los enemigos no se mueven ni disparan.
- El blindado necesita 4 impactos.
- Muerte y reaparición del jugador; derrota con 0 vidas.
- Determinismo: partida completa de 3 600 ticks con IA ⇒ mismo hash con la misma semilla y distinto con otra.

## Decisiones

- [ADR-0008](../decisions/0008-velocidades-punto-fijo.md) (validada en la fase 05, 2026-12-16).
- La aparición de enemigos va en la simulación: excepción documentada en [ADR-0009](../decisions/0009-efectos-fuera-de-sim.md).

## Preguntas abiertas

Ninguna.

### Resueltas (2026-12-15)

- **Dificultad de la IA**: se usan los valores de este documento como constantes de `ai.ts`. El ajuste fino se hace jugando y se apunta aquí.
- **Choque entre enemigos**: se bloquean entre ellos (como hoy en `canOccupy`). Al chocar, la IA cambia de dirección.
- **Contador de vidas**: el HUD muestra solo la reserva, `max(lives − 1, 0)`. `lives` sigue contando la actual: empieza en 3 y se pierde con 0.
- **Detalles de contrato fijados al trocear**:
  - nuevos campos de `Tank`: `moveAcc`, `aiTicks`, `age` (ticks desde que nació, para los modos de la IA) y `blocked` (en el último tick intentó avanzar y chocó);
  - nuevos campos de `GameState`: `spawns`, `spawnPoint` y `enemiesSpawned` (para saber qué número de la oleada es portador);
  - `spawnTicks` (ya existía) es la cuenta atrás hasta la próxima aparición;
  - la muerte del jugador ya la detecta `bullet.ts` (emite `playerKilled` y pone `tankId = null`); `rules.ts` lee ese evento del tick para restar la vida;
  - al terminar la estrella, si hay un tanque encima del punto, la aparición espera;
  - los enemigos disparan con `tryFire`: 1 bala, sin romper roca y con la velocidad de bala de su tipo.

## Registro de cambios

- 2026-12-14 — Documento creado.
- 2026-12-15 — Preguntas abiertas cerradas y fase troceada en las tareas atómicas T05-01…07. Se fijan los campos nuevos de `Tank` y `GameState`, y `SPAWN_INTERVAL = 190` hasta la fase 06.
- 2026-12-16 — Fase cerrada: T05-01…07 fusionadas, criterios comprobados y ADR-0008 aceptada.
