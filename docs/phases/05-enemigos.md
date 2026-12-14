# Fase 05 — Enemigos e IA

> **Estado**: ⬜ Pendiente · **Depende de**: 04 · **Última revisión**: 2026-12-14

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
- `spawnInterval = max(90, 190 − 8 × índiceDeNivel)` ticks. El primer enemigo aparece en el tick 1, sin esperar.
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

## Tareas

- [ ] Punto fijo: `moveAcc` en `Tank` y `moveTank` con acumulador (sin romper los tests de la fase 03)
- [ ] `sim/enemies.ts` con `ENEMY_STATS` y `spawnEnemy`
- [ ] Spawner con apariciones en `state.spawns` y rotación de puntos
- [ ] IA: modos, cambio de dirección, disparo por probabilidad y por alineación
- [ ] Disparo enemigo reutilizando `tryFire` con las estadísticas del tipo
- [ ] Muerte, reaparición y derrota por vidas
- [ ] Portadores (números 4, 11 y 18) y su parpadeo
- [ ] Sprites por tipo, estrella de aparición, iconos en el HUD
- [ ] Tests
- [ ] Pasar [ADR-0008](../decisions/0008-velocidades-punto-fijo.md) a *Aceptada* (o ajustarlo)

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

- [ADR-0008](../decisions/0008-velocidades-punto-fijo.md) (validar aquí).
- La aparición de enemigos va en la simulación: excepción documentada en [ADR-0009](../decisions/0009-efectos-fuera-de-sim.md).

## Preguntas abiertas

- **Dificultad de la IA**: los porcentajes y los tiempos de modo son un punto de partida; se ajustan jugando y se apuntan aquí.
- **Choque entre enemigos**: ¿se bloquean entre ellos (así queda hoy con `canOccupy`) o se atraviesan? Propuesta: bloquearse; si se atascan a menudo, que la IA cambie de dirección.
- **Contador de vidas**: ¿el HUD muestra 3 al empezar (incluida la actual) o 2 (solo reserva)? Propuesta: reserva, que es lo habitual en el género.

## Registro de cambios

- 2026-12-14 — Documento creado.
