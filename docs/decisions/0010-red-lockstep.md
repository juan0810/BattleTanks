# ADR-0010: Online con lockstep de entradas y servidor de relevo

- **Estado**: Propuesta (decidir al empezar la fase 11)
- **Fecha**: 2026-12-14
- **Fases afectadas**: 11

## Contexto

Se quiere un modo cooperativo de 2 jugadores online contra la IA. La simulación ya es determinista ([ADR-0002](0002-simulacion-determinista.md)) y `createState(level, seed, 2)` admite dos jugadores.

## Decisión propuesta

**Lockstep determinista con retardo de entrada y un servidor Node que solo hace de relevo.**

- Ambos clientes ejecutan la misma simulación con la misma semilla.
- Cada cliente envía su `InputCmd` para el tick `t + D` (retardo `D` ≈ 3–4 ticks, unos 50–66 ms) y solo avanza el tick `t` cuando tiene las entradas de los dos jugadores.
- El servidor (WebSocket) gestiona las salas con un código, reparte semilla y nivel, y reenvía las entradas; no ejecuta la simulación.
- Cada 60 ticks se intercambia `hashState()`. Si no coincide (desincronización), el anfitrión envía el estado completo y el otro cliente lo adopta.
- Solo viajan entradas: unos pocos bytes por tick y jugador.

## Alternativas consideradas

- **Servidor autoritativo** que ejecuta `sim/` y envía estados: más robusto frente a trampas y desincronizaciones, pero cuesta más servidor y ancho de banda, y necesita predicción en el cliente. Es la evolución natural si el juego pasa a ser competitivo.
- **Rollback (estilo GGPO)**: la mejor sensación con latencias altas, pero exige guardar y restaurar estados y volver a simular varios ticks. Se puede añadir encima del lockstep más adelante, porque el estado ya es serializable.
- **P2P con WebRTC**: sin servidor de juego, pero sigue necesitando señalización y tiene problemas con NAT.

## Consecuencias

- El servidor es mínimo y barato.
- Con mucha latencia, el juego espera: hay que mostrar un indicador de espera.
- Exige mantener el determinismo estrictamente (test de determinismo en CI y aritmética entera, [ADR-0008](0008-velocidades-punto-fijo.md)).
