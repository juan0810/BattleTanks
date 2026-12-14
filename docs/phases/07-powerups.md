# Fase 07 — Power-ups y terreno completo

> **Estado**: ⬜ Pendiente · **Depende de**: 05 (y 06 para los puntos) · **Última revisión**: 2026-12-14

## Objetivo

Añadir los 6 power-ups, que dan variedad y momentos de giro a cada nivel, y cerrar los detalles pendientes del terreno.

## Alcance

**Dentro**: aparición al impactar un portador, caducidad, recogida, los 6 efectos, iconos animados, agua animada, parpadeo del anillo fortificado.

**Fuera**: sonidos definitivos de los power-ups (08).

## Diseño

### Aparición (`sim/powerups.ts`)

- Al **primer impacto** sobre un portador (aunque sea blindado y no muera), `carriesPowerUp = false` y se crea un power-up. El tipo y la posición salen de `state.rng`.
- **Posición**: celda aleatoria alineada a 8 px dentro del campo, que no se solape con la base ni con su anillo. El terreno de debajo no importa (puede caer sobre agua o ladrillo, y el jugador puede tener que abrirse paso).
- **Solo uno a la vez**: uno nuevo sustituye al anterior.
- **Caducidad**: `ttl = 1 200` ticks (20 s). Parpadea los últimos 180.
- Emite `powerUpSpawned`.

### Recogida

- Solo los **jugadores** recogen power-ups, cuando su tanque se solapa con el icono (16×16).
- +500 puntos (`POWER_UP_SCORE`) y emite `powerUpTaken`.

### Efectos

| Power-up | Efecto | Duración |
| --- | --- | --- |
| `shield` | `shieldTicks = 600` en el tanque que lo recoge | 10 s |
| `weapon` | `weaponLevel + 1` (máx. 3) en el tanque y en `PlayerState` | hasta morir |
| `freeze` | `freezeTicks = 600`: la IA devuelve `NO_INPUT` y el spawner sigue | 10 s |
| `fortify` | `fortifyBase(map, Rock)` y `fortifyTicks = 1 200` | 20 s |
| `bomb` | elimina todos los enemigos vivos (con explosión), sin puntos por ellos | instantáneo |
| `life` | `lives + 1` | — |

- **Fortificar**: los últimos 180 ticks, el anillo alterna entre ladrillo y roca cada 16 ticks; al terminar queda de **ladrillo nuevo** (se reconstruye aunque estuviera roto). Si un tanque ocupa algún sub-bloque del anillo, ese sub-bloque se deja vacío para no encerrarlo.
- **Bomba**: los enemigos que están apareciendo no se ven afectados.
- **Probabilidades** por defecto: todos iguales (1/6). Se pueden ajustar.

### Terreno pendiente

- **Agua**: 2 fotogramas que alternan cada 32 ticks (solo en el render).
- **Hielo**: hecho en la fase 03; aquí solo se revisa la sensación de juego.

### Render

Iconos de 16×16 dibujados por código, sobre fondo oscuro con borde: escudo (casco), arma (estrella), congelar (reloj de arena), fortificar (pala), bomba (granada) y vida (tanque pequeño). Parpadean con el `ttl`.

## Tareas

- [ ] Aparición al primer impacto del portador
- [ ] Caducidad y parpadeo
- [ ] Recogida por el jugador + puntos
- [ ] Los 6 efectos y sus temporizadores en `rules.ts`
- [ ] Parpadeo y fin de la fortificación
- [ ] Iconos y agua animada
- [ ] Tests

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

- ¿Los **enemigos** pueden recoger power-ups (con efectos invertidos, p. ej. quitar la fortificación)? Propuesta: no en esta versión.
- **Power-ups extra** para el futuro: barco (cruzar agua), arma que atraviesa arbustos…

## Registro de cambios

- 2026-12-14 — Documento creado.
