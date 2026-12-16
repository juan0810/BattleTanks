# Fase 06 — Reglas y flujo de partida

> **Estado**: ✅ Hecho · **Depende de**: 05 · **Última revisión**: 2026-12-16

## Objetivo

Convertir la simulación en un juego completo: empezar desde el título, superar niveles, ver la puntuación, perder y volver a empezar, con récord guardado.

## Alcance

**Dentro**: puntuación y vida extra, condiciones de victoria y derrota con sus retardos, campaña que encadena niveles, escenas de intro de nivel, recuento y game over, pausa, menú del título, fuente bitmap propia, HUD definitivo, récord en `localStorage`.

**Fuera**: niveles 2–10 (10), música de cada pantalla (08), selección de niveles propios (09).

## Diseño

### Reglas (`sim/rules.ts`)

- **Puntos** por enemigo destruido: básico 100, rápido 200, disparo rápido 300, blindado 400 (`SCORE_BY_KIND`). Se suman al jugador que disparó (la bala guarda `ownerId` → `playerIndex`).
- **Estadística**: `PlayerState.kills: Record<EnemyKind, number>` para el recuento.
- **Vida extra** cada 20 000 puntos (`EXTRA_LIFE_EVERY`), emite `extraLife`.
- **Victoria**: con `spawnQueue` vacía, sin apariciones pendientes y sin enemigos vivos, empieza un retardo de 180 ticks (`state.endTicks`). Al terminar: `status = 'won'` y `stageClear`.
- **Derrota**: base destruida, o jugador sin vidas ni tanque. Se activa `state.gameOverTicks = 180`: la simulación sigue corriendo (los enemigos se mueven y el jugador ya no controla nada) mientras sube el rótulo «FIN DE LA PARTIDA». Al terminar: `status = 'lost'` y `gameOver`. Aquí se retira el `status = 'lost'` inmediato que pusieron las fases 04 y 05.

### Campaña (`src/campaign.ts`, nuevo, fuera de `sim/`)

- `Campaign { levelIndex, players: PlayerSeed[], hiScore }` guarda lo que pasa de un nivel al siguiente: vidas, puntos y nivel de arma.
- `createState(level, seed, seeds: PlayerSeed[])`: cambia la firma para recibir el estado de los jugadores (vidas, puntos, arma) en lugar de un número de jugadores. `levelIndex` también entra en el estado, porque lo usa el spawner (`spawnInterval`).
- Tras el último nivel, se vuelve al primero con `levelIndex` creciente (la dificultad sigue subiendo por el intervalo de aparición).

### Escenas (`src/scenes/`)

```
Title ──Enter──► StageIntro ──2 s──► Game ──won──► Tally ──► StageIntro (siguiente)
  ▲                                   │ lost
  └──────────── GameOver ◄────────────┘ (y Tally previo)
```

- **Title**: menú con cursor: `1 JUGADOR`, `NIVELES PROPIOS` (activo en la fase 09), `EDITOR`. Muestra el récord.
- **StageIntro**: fondo gris y «NIVEL N» durante 2 s (o `Enter` para saltar).
- **Game**: pausa con `P` (deja de llamar a `step`; rótulo «PAUSA» parpadeante). `Esc` abre una confirmación para salir al título.
- **Tally**: tabla por tipo (cantidad × puntos), contada de una fila en una fila con un pequeño sonido por unidad; total y bonificación. Siempre aparece tras ganar y también tras perder, antes del game over.
- **GameOver**: rótulo grande 3 s; si hay récord nuevo, «¡NUEVO RÉCORD!». Vuelve al título.

### Fuente bitmap (`render/font.ts`)

- Glifos propios de 8×8 definidos como mapas de bits en código: `A–Z`, `Ñ`, `0–9`, `Á É Í Ó Ú Ü`, `¡ ! ¿ ? . , : - × /` y espacio.
- Se pintan una vez en un atlas fuera de pantalla y se tiñen por color con caché.
- Misma firma `drawText(ctx, text, x, y, color, align)`, así que no cambian las llamadas existentes.

### HUD (`render/hud.ts`)

Iconos de enemigos pendientes (fase 05), «I-P» con las vidas de reserva, una bandera con el número de nivel y la puntuación en la intro y el recuento.

### Récord (`src/hiscore.ts`)

Clave `battletanks.hiScore` en `localStorage`, con `try/catch` (el modo privado puede lanzar excepciones).

## Tareas atómicas

Cada tarea es una ficha para opencode (ver [docs/tasks/](../tasks/README.md)). La columna *Estado* se actualiza al fusionar el PR.

| Ficha | Contenido | Tipo | Depende de | Estado |
| --- | --- | --- | --- | --- |
| [T06-01](../tasks/T06-01-contrato-estado-campana.md) | Contrato de estado y campaña | contrato | — | ✅ |
| [T06-02](../tasks/T06-02-reglas-puntuacion-retardos.md) | Reglas: puntuación y retardos | secuencial | T06-01 | ✅ |
| [T06-03](../tasks/T06-03-campana-hiscore.md) | Campaña y récord | paralela | T06-01 | ✅ |
| [T06-04](../tasks/T06-04-fuente-bitmap.md) | Fuente bitmap 8×8 | paralela | — | ✅ |
| [T06-05](../tasks/T06-05-hud-definitivo.md) | HUD definitivo | paralela | T06-01 | ✅ |
| [T06-06](../tasks/T06-06-escena-recuento.md) | Escena de recuento | paralela | T06-01, T06-03, T06-04 | ✅ |
| [T06-07](../tasks/T06-07-escenas-intro-gameover-titulo.md) | Intro, game over y título | paralela | T06-03, T06-04 | ✅ |
| [T06-08](../tasks/T06-08-integracion-flujo-juego.md) | Integración del flujo de juego | secuencial | T06-02, T06-03, T06-05, T06-06, T06-07 | ✅ |

### Lista original

- [x] Puntos, `kills` y vida extra en `rules.ts`
- [x] Victoria y derrota con retardos; retirar el `status = 'lost'` provisional
- [x] `PlayerSeed` y la nueva firma de `createState` (actualizar los tests existentes)
- [x] `Campaign` y el encadenado de niveles
- [x] Escenas `StageIntro`, `Tally` y `GameOver`; menú del título
- [x] Pausa y confirmación de salida
- [x] Fuente bitmap
- [x] HUD definitivo
- [x] Récord
- [x] Tests

## Criterios de aceptación

- Se puede jugar de principio a fin: título → nivel 1 → recuento → nivel 2 (de momento el mismo nivel 1) → … → game over → título.
- Los puntos, las vidas y el arma pasan de un nivel al siguiente.
- `P` pausa de verdad: al reanudar, el estado es idéntico.
- El récord sobrevive a recargar la página.

## Tests

`tests/rules.test.ts`: puntos por tipo y por jugador; vida extra al cruzar 20 000; victoria solo con la cola vacía, sin apariciones ni enemigos y tras 180 ticks; derrota por base y por vidas con su retardo; `createState` con `PlayerSeed` conserva vidas, puntos y arma.

`tests/campaign.test.ts`: encadenado de niveles y vuelta al primero.

## Decisiones

- La campaña vive fuera de `sim/`: la simulación conoce un nivel, no la partida completa. Escribir un ADR si se decide otra cosa.
- Pausa como estado de `GameScene`, no como escena apilada ([ADR-0007](../decisions/0007-escenas-servicios.md)).

## Preguntas abiertas

Ninguna.

### Resueltas (2026-12-15)

- **Bonificación del recuento**: +1000 puntos si ningún sub-bloque de ladrillo del anillo de la base fue destruido durante el nivel. Se representa con `state.baseBrickDamaged` (booleano, por defecto `false`), que pasa a `true` cuando una bala destruye un ladrillo en cualquiera de los 8 sub-bloques del anillo de la base. La bonificación se aplica solo al ganar el nivel.
- **Continuar tras game over**: no hay continuar. Tras el game over se vuelve al título y la siguiente partida empieza desde cero en el nivel 0, con puntuación, vidas y arma reiniciadas.

## Registro de cambios

- 2026-12-15 — Preguntas abiertas resueltas (bonificación por anillo de base intacto; sin continuar tras game over).
- 2026-12-14 — Documento creado.
- 2026-12-16 — Fase cerrada: T06-01…08 fusionadas y criterios comprobados.
