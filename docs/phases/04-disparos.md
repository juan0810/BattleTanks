# Fase 04 — Disparos y destrucción

> **Estado**: ✅ Hecho · **Depende de**: 03 · **Última revisión**: 2026-12-15

## Objetivo

Que el jugador pueda disparar, romper ladrillo, rebotar contra la roca y, por error, destruir su propia base. Al terminar, el mapa ya es destructible y la partida se puede perder.

## Alcance

**Dentro**: creación de balas, movimiento, colisiones con terreno, bordes, base, tanques y otras balas; niveles de arma (velocidad y número de balas); explosiones y chispas como efectos de render; sprites de bala y explosión; derrota mínima al caer la base.

**Fuera**: disparo enemigo e IA (05); puntuación y pantallas de fin (06); el power-up que sube el arma (07; aquí el nivel se puede forzar en los tests).

## Diseño

### Disparo (`sim/tank.ts`)

- Se dispara si `cmd.fire`, `tank.cooldown === 0` y el tanque tiene menos balas vivas que su máximo.
- La bala nace centrada en el borde delantero del cañón. Como el centro del tanque cae siempre en una frontera de sub-bloque ([ADR-0006](../decisions/0006-movimiento-alineacion.md)), la bala viaja por el «carril» entre dos columnas (o filas) de sub-bloques.
- Tras disparar: `cooldown = 8` ticks (evita ráfagas al mantener pulsado con 2 balas). Emite `{ type: 'shot', side }`.

| Nivel de arma | Velocidad (px/tick) | Balas a la vez | Rompe roca |
| --- | --- | --- | --- |
| 0 | 2 | 1 | no |
| 1 | 4 | 1 | no |
| 2 | 4 | 2 | no |
| 3 | 4 | 2 | sí |

Una tabla `WEAPON_STATS` en `sim/bullet.ts` guarda estos valores; los enemigos usarán la suya en la fase 05.

### Bala (`sim/bullet.ts`)

- Caja de colisión de **4×4 px** centrada en el carril. Se mueve de 1 en 1 px hasta su velocidad, comprobando colisiones en cada píxel para no atravesar nada.
- **Terreno**: al tocar un sub-bloque que bloquea balas, se aplica `damageTile` a los **dos sub-bloques que flanquean el carril**, en la fila (o columna) tocada. La bala desaparece y emite `brickHit` o `rockHit` (`rockHit` aunque no rompa nada, para el sonido metálico).
  - Resultado: cada disparo arranca una franja de 16×8 px. Dos disparos atraviesan un muro de ladrillo de una celda.
- **Bordes**: la bala desaparece y emite `rockHit`.
- **Base**: si toca el rectángulo de la base estando viva → `baseAlive = false`, `explosion { big: true }` y `baseDestroyed`. En esta fase, además, `status = 'lost'` (la fase 06 moverá esto a `rules.ts` con el retardo de game over).
- **Tanques**: una bala solo daña al bando contrario.
  - Con escudo (`shieldTicks > 0`), la bala se destruye sin daño.
  - Si no, `hp--`; con `hp === 0` el tanque se elimina con `explosion { big: true }`, y si no, `explosion { big: false }`.
  - Las balas de un jugador no dañan a otro jugador (en el cooperativo futuro, pregunta abierta).
- **Bala contra bala**: si se solapan dos balas de bandos contrarios, desaparecen las dos (sin explosión). Se compara el rectángulo barrido en el tick (de la posición inicial a la final), para que dos balas rápidas no se crucen sin tocarse.
- Orden dentro del tick: primero se mueven todas las balas px a px y se resuelven las colisiones con terreno y tanques; después se resuelve bala contra bala. Así, el resultado no depende del orden del array.

### Efectos visuales ([ADR-0009](../decisions/0009-efectos-fuera-de-sim.md))

- Nuevo `src/render/effects.ts` con `EffectsLayer`: `handle(events)` añade animaciones y `draw(ctx)` las avanza y pinta.
  - Explosión pequeña: 3 fotogramas × 4 ticks, 16×16.
  - Explosión grande: 5 fotogramas × 4 ticks, 32×32.
  - Chispa (impacto contra terreno): 2 fotogramas.
- Para posicionarlos, `explosion`, `brickHit` y `rockHit` llevan ya `x, y` (en píxeles del campo).
- `GameScene` crea su propio `EffectsLayer` (los efectos pertenecen a una partida) y le reenvía los eventos además de a `audio`.
- Las animaciones avanzan con `update()` una vez por **tick** (no por fotograma de pantalla), para que duren lo mismo a cualquier tasa de refresco; `draw()` solo pinta.

### Sprites

- Bala: 4×4 px por dirección (la caja de colisión completa, con la punta redondeada).
- Explosiones: círculos concéntricos de blanco → amarillo → naranja → rojo, generados por código.

## Tareas atómicas

Cada tarea es una ficha para opencode (ver [docs/tasks/](../tasks/README.md)). La columna *Estado* se actualiza al fusionar el PR.

| Ficha | Contenido | Tipo | Depende de | Estado |
| --- | --- | --- | --- | --- |
| [T04-01](../tasks/T04-01-disparo.md) | `WEAPON_STATS`, `tryFire`, `Bullet.ownerPlayer` | contrato | T01-02, T01-03 | ✅ |
| [T04-02](../tasks/T04-02-balas-terreno.md) | `updateBullets`: movimiento, terreno y bordes | secuencial | T04-01 | ✅ |
| [T04-03](../tasks/T04-03-base-tanques.md) | Impacto en la base y en los tanques | secuencial | T04-02 | ✅ |
| [T04-04](../tasks/T04-04-bala-contra-bala.md) | Bala contra bala (rectángulo barrido) | secuencial | T04-03 | ✅ |
| [T04-05](../tasks/T04-05-render-balas.md) | Sprites de bala y dibujo en el renderer | paralela | T04-01 | ✅ |
| [T04-06](../tasks/T04-06-efectos.md) | `EffectsLayer` + conexión en `GameScene` | paralela | T01-02, T01-03 | ✅ |

**Cierre de la fase** (lo hacemos nosotros, no opencode): jugar en `npm run dev` y comprobar los criterios de aceptación, pasar [ADR-0009](../decisions/0009-efectos-fuera-de-sim.md) a *Aceptada*, y poner la fase en ✅ aquí, en el tablero de `docs/README.md` y en la hoja de ruta del README principal (que también describe que ya se puede disparar).

## Criterios de aceptación

- Con `Espacio`, el tanque dispara en la dirección en la que mira y no más balas de las permitidas.
- Dos disparos abren un hueco de una celda en un muro de ladrillo; la roca resiste con nivel 0–2 y cae con nivel 3.
- Las balas cruzan agua y arbustos.
- Disparar a la propia base la destruye y termina la partida.
- Se ven explosiones y chispas; el sonido de disparo e impactos ya suena con el `AudioBus` provisional.

## Tests

`tests/bullet.test.ts`:
- La bala nace en el cañón con la dirección del tanque.
- Límite de balas por nivel y `cooldown`.
- Un disparo elimina exactamente 2 sub-bloques de ladrillo; el segundo atraviesa la celda.
- La roca no se rompe con el nivel 0 y sí con el 3.
- Agua y arbustos no detienen la bala; el borde sí.
- Una bala rápida (4 px/tick) no atraviesa un muro de 8 px.
- La base destruida cambia `baseAlive` y `status`.
- Escudo; `hp` de un tanque de 4 impactos.
- Balas de bandos contrarios se anulan; las del mismo bando no.
- El test de determinismo sigue pasando con disparos en la secuencia de entradas.

## Decisiones

- [ADR-0009](../decisions/0009-efectos-fuera-de-sim.md) — efectos fuera de la simulación (aceptada al cerrar la fase).
- Patrón de daño de 2 sub-bloques: se deriva de [ADR-0003](../decisions/0003-rejilla-sub-bloques.md) y [ADR-0006](../decisions/0006-movimiento-alineacion.md). Si se cambia, escribir un ADR.

## Preguntas abiertas

- **Fuego amigo** en el cooperativo: ¿atraviesa, o paraliza al compañero 2 s? Se decide en la fase 11. En esta fase, las balas de un jugador atraviesan al otro sin efecto.

### Resueltas (2026-12-14)

- **Destrucción más fina**: se mantienen los 8 px por impacto ([ADR-0003](../decisions/0003-rejilla-sub-bloques.md) sin cambios). Si al jugar se queda corto, pasa al backlog.
- **¿Rompe arbustos el arma de nivel 3?** No. Los arbustos son solo cobertura visual.
- **¿Dónde vive `EffectsLayer`?** En `GameScene`.
- **Detalles de contrato fijados al trocear**:
  - `Bullet.ownerPlayer`, para puntuar aunque el tirador haya muerto;
  - posición exacta de nacimiento de la bala (dentro del borde delantero del tanque);
  - bala contra bala con **rectángulo barrido**, para que dos balas rápidas no se crucen sin chocar;
  - la base destruida sigue parando balas.

## Registro de cambios

- 2026-12-14 — Documento creado.
- 2026-12-14 — Preguntas abiertas cerradas y fase troceada en las tareas atómicas T04-01…06. El sprite de bala pasa a 4×4. Los efectos avanzan por tick con `update()`. Se añade el rectángulo barrido en bala contra bala.
- 2026-12-15 — Fase cerrada: T04-01…06 fusionadas (PR #9, #11, #14, #16, #18, #20). ADR-0009 pasa a *Aceptada*.
