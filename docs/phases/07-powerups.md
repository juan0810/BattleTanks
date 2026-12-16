# Fase 07 — Power-ups y terreno completo

> **Estado**: ✅ Hecho · **Depende de**: 05 (y 06 para los puntos) · **Última revisión**: 2026-12-16

## Objetivo

Añadir los 6 power-ups, que dan variedad y momentos de giro a cada nivel, y cerrar los detalles pendientes del terreno.

## Alcance

**Dentro**: aparición al impactar un portador, caducidad, recogida, los 6 efectos, iconos animados, agua animada, parpadeo del anillo fortificado.

**Fuera**: sonidos definitivos de los power-ups (08).

## Diseño

### Aparición (`sim/powerups.ts`)

- Al **primer impacto** sobre un portador (aunque sea blindado y no muera), `carriesPowerUp = false` y se crea un power-up. El tipo y la posición salen de `state.rng`: primero el tipo (`rngInt` sobre `POWER_UP_KINDS`), luego el índice de la posición en una lista fija ordenada por filas (y ascendente, luego x ascendente).
- **Posición**: esquina superior izquierda del icono en múltiplos de 8 px, con el icono de 16×16 dentro del campo. Se descartan las posiciones en las que el icono se solape con el rectángulo de la base y su anillo (32×24 px en `x 88..120`, `y 184..208`); el resto vale, aunque haya un tanque, un punto de aparición o cualquier terreno debajo.
- **Solo uno a la vez**: uno nuevo sustituye al anterior (`state.powerUps = [nuevo]`; se conserva el array del tipo).
- **Caducidad**: `ttl = 1 200` ticks (20 s). Parpadea los últimos 180 (solo en el render). Al llegar a 0 desaparece sin evento.
- Emite `powerUpSpawned` al crearse. `id` sale de `state.nextId++`.

### Recogida

- Solo los **jugadores** recogen power-ups, cuando su tanque (16×16) se solapa con el icono (16×16). Los enemigos los ignoran.
- La recogida se comprueba antes de bajar `ttl`: un power-up con `ttl = 1` aún se puede recoger en ese tick.
- +500 puntos (`POWER_UP_SCORE`) al jugador que lo recoge y emite `powerUpTaken`.

### Efectos

| Power-up | Efecto | Duración |
| --- | --- | --- |
| `shield` | `shieldTicks = 600` en el tanque que lo recoge | 10 s |
| `weapon` | `weaponLevel + 1` (máx. 3) en el tanque y en `PlayerState` | hasta morir |
| `freeze` | `freezeTicks = 600`: la IA devuelve `NO_INPUT` y el spawner sigue | 10 s |
| `fortify` | anillo a roca y `fortifyTicks = 1 200` | 20 s |
| `bomb` | elimina todos los enemigos vivos (con explosión), sin puntos por ellos | instantáneo |
| `life` | `lives + 1` | — |

- **Fortificar**: el mapa sigue siendo roca de verdad toda la fortificación; en los últimos 180 ticks el render alterna el sprite de ladrillo y el de roca cada 16 ticks (solo visual). Al llegar `fortifyTicks` a 0, el anillo se reconstruye como **ladrillo nuevo** (se rellena aunque estuviera roto). Al escribir el anillo (al fortificar y al reconstruir), si un tanque (de cualquier bando) ocupa algún sub-bloque, ese sub-bloque se deja **vacío** para no encerrarlo. No toca `baseBrickDamaged`.
- **Bomba**: elimina todos los enemigos vivos de `state.tanks`, con explosión grande, **sin** emitir `enemyKilled` (ni puntos ni `kills` para el recuento). No afecta a `state.spawns`.
- **Vida**: `lives + 1`; emite solo `powerUpTaken` (no `extraLife`, que es el de puntuación).
- **Temporizadores**: `fortifyTicks` baja 1 por tick igual que `freezeTicks`; el tick de recogida ya descuenta (tras el `step` queda en 599 / 1 199).
- **Probabilidades** por defecto: todos iguales (1/6). Se pueden ajustar.

### Terreno pendiente

- **Agua**: 2 fotogramas que alternan cada 32 ticks (solo en el render).
- **Hielo**: hecho en la fase 03; aquí solo se revisa la sensación de juego.

### Render

Iconos de 16×16 dibujados por código, sobre fondo oscuro con borde: escudo (casco), arma (estrella), congelar (reloj de arena), fortificar (pala), bomba (granada) y vida (tanque pequeño). Parpadean en los últimos 180 ticks de `ttl`. Se dibujan por encima de los arbustos (antes del HUD). El agua tiene 2 fotogramas que alternan cada 32 ticks. La lógica de estas animaciones (fotograma de agua, parpadeo, alternancia de fortificación) se separa en funciones puras para poder probarla sin canvas.

## Tareas atómicas

Cada tarea es una ficha para opencode (ver [docs/tasks/](../tasks/README.md)). La columna *Estado* se actualiza al fusionar el PR.

| Ficha | Contenido | Tipo | Depende de | Estado |
| --- | --- | --- | --- | --- |
| [T07-01](../tasks/T07-01-aparicion-portador.md) | Aparición al primer impacto, sustitución y caducidad | secuencial | — | ✅ |
| [T07-02](../tasks/T07-02-recogida-efectos.md) | Recogida, puntos y los 6 efectos | secuencial | T07-01 | ✅ |
| [T07-03](../tasks/T07-03-iconos-agua-parpadeo.md) | Iconos, agua animada y parpadeo de fortificación | paralela | — | ✅ |

### Lista original

- [x] Aparición al primer impacto del portador
- [x] Caducidad y parpadeo
- [x] Recogida por el jugador + puntos
- [x] Los 6 efectos y sus temporizadores
- [x] Parpadeo y fin de la fortificación
- [x] Iconos y agua animada
- [x] Tests

## Criterios de aceptación

- Los enemigos 4, 11 y 18 parpadean y, al recibir el primer impacto, sueltan un power-up.
- Cada power-up hace exactamente lo que dice la tabla y caduca a los 20 s.
- Con el arma al nivel 3, la roca se rompe.
- Con la fortificación, la base aguanta disparos a la roca; al acabar, vuelve a ser ladrillo.

## Tests

`tests/powerups.test.ts`: aparición al primer impacto (también sobre blindado); uno solo a la vez; caducidad; los enemigos no lo recogen; cada efecto y su duración; el anillo no encierra a un tanque; la bomba no da puntos ni afecta a las apariciones; el arma no pasa de 3 y se pierde al morir.

## Decisiones

Sin ADR nuevo, salvo que se cambie quién puede recoger power-ups o el modelo de «uno a la vez».

## Preguntas abiertas

Ninguna.

### Resueltas (2026-12-16)

- **Enemigos y power-ups**: los enemigos no recogen power-ups; solo los tanques del jugador.
- **Parpadeo de la fortificación**: solo visual en el render; el mapa sigue siendo roca de verdad hasta que `fortifyTicks` llega a 0 y se reconstruye como ladrillo. Nunca marca `baseBrickDamaged`.
- **Posición**: esquina en múltiplos de 8 px, icono de 16×16 dentro del campo, sin solapar el rectángulo de la base y su anillo. Se permite debajo de tanques y puntos de aparición.
- **Capa**: los power-ups se dibujan por encima de los arbustos, antes del HUD.
- **Contrato fijado al trocear**:
  - `spawnPowerUp(state, events)` se exporta desde `sim/powerups.ts`; `bullet.ts` la llama al primer impacto que daña a un portador (tras comprobar escudo, antes de restar `hp`, también si el portador muere) y pone `carriesPowerUp = false`.
  - Azar: primero tipo con `rngInt(state.rng, POWER_UP_KINDS.length)`, luego índice de posición con `rngInt` en una lista fija de posiciones válidas ordenada por y y luego x; `id = state.nextId++`.
  - `updatePowerUps(state, events)`: primero recogida (si hay solape con un tanque `player`), luego `ttl--` y eliminación al llegar a 0 sin evento, luego `fortifyTicks--` con reconstrucción del anillo al llegar a 0.
  - Sin cambios en `sim/types.ts`: `PowerUp`, `POWER_UP_KINDS`, `MAX_WEAPON_LEVEL`, `fortifyTicks`, `freezeTicks` y los eventos ya existen.
  - `bomb` no emite `enemyKilled` (no suma puntos ni `kills`); `life` no emite `extraLife`.
  - Lógica pura de animaciones en `src/render/visuals.ts` (`waterFrame`, `powerUpVisible`, `fortifyShowsBrick`) para testearla sin canvas.
  - Los power-ups extra (barco, arma que atraviesa arbustos…) quedan fuera de esta versión.

## Registro de cambios

- 2026-12-16 — Preguntas abiertas cerradas, diseño actualizado y fase troceada en T07-01…03.
- 2026-12-14 — Documento creado.
- 2026-12-16 — Fase cerrada: T07-01…03 fusionadas y criterios comprobados.
