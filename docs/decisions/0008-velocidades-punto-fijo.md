# ADR-0008: Velocidades en punto fijo (1/16 px)

- **Estado**: Aceptada (validada en la fase 05, 2026-12-16)
- **Fecha**: 2026-12-14
- **Fases afectadas**: 04, 05

## Contexto

Los enemigos necesitan velocidades distintas y fraccionarias respecto al jugador (p. ej. 0,5 o 1,5 px/tick). Guardar posiciones con decimales hace que la alineación a la rejilla y las colisiones sean frágiles, y abre la puerta a pequeñas diferencias de redondeo entre máquinas, lo que rompería el lockstep ([ADR-0002](0002-simulacion-determinista.md)).

## Decisión

- Las posiciones (`x`, `y`) siguen siendo **enteros en píxeles**.
- La velocidad se expresa en **dieciseisavos de píxel por tick** (`speed16`). Cada tanque acumula `moveAcc += speed16`; avanza `moveAcc >> 4` píxeles (uno a uno, con la colisión de [ADR-0006](0006-movimiento-alineacion.md)) y conserva `moveAcc & 15`.
- Al girar o chocar, `moveAcc` vuelve a 0.
- Las balas son rápidas y enteras: se mueven en px/tick, avanzando de 1 en 1 px para no atravesar nada.

Valores iniciales (se ajustarán jugando):

| Tanque | `speed16` | px/tick |
| --- | --- | --- |
| Jugador | 16 | 1 |
| Básico | 8 | 0,5 |
| Rápido | 24 | 1,5 |
| Disparo rápido | 12 | 0,75 |
| Blindado | 10 | 0,625 |

## Alternativas consideradas

- **Posiciones `number` con decimales**: más simple, pero la alineación y la comparación exacta se complican, y el determinismo entre motores de JS queda menos garantizado.
- **Mover cada N ticks**: produce saltos visibles y velocidades muy limitadas.

## Consecuencias

- Todo sigue siendo entero; el hash de estado es estable.
- Se añaden los campos `moveAcc` a `Tank` y una tabla de estadísticas por tipo (fase 05).
