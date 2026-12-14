# ADR-0002: Simulación determinista separada de render, entrada y audio

- **Estado**: Aceptada
- **Fecha**: 2026-12-11
- **Fases afectadas**: todas

## Contexto

Ahora el juego es para 1 jugador local, pero se quiere un modo de 2 jugadores online. Añadir red a un juego cuya lógica depende del reloj, de `Math.random` o del render obliga a reescribirlo.

## Decisión

Todo lo que decide el resultado de la partida vive en `src/sim/` y cumple:

1. **Paso fijo**: `step(state, inputs)` avanza exactamente 1/60 s. El bucle (`core/loop.ts`) acumula tiempo real y llama a `step` las veces necesarias.
2. **Entradas explícitas**: lo único que entra desde fuera es un `InputCmd` por jugador y tick. Los enemigos producen su `InputCmd` desde la IA, dentro de la simulación.
3. **Sin fuentes de no determinismo**: nada de DOM, `Date`, `performance.now`, `Math.random` ni audio. El azar sale de `state.rng` (mulberry32 con semilla).
4. **Estado JSON plano**: `GameState` se puede serializar, copiar y comparar con `hashState()`.
5. **Salida por eventos**: `step` devuelve `SimEvent[]` (`shot`, `explosion`…), que consumen el render y el audio. La simulación nunca llama a esos sistemas.
6. **Aritmética segura**: solo enteros y operaciones exactas (`+ - *`, `Math.floor/round/imul`). Nada de `Math.sin`, `Math.sqrt` ni divisiones cuyo resultado se guarde con decimales (ver [ADR-0008](0008-velocidades-punto-fijo.md)).

Lo vigila el test de determinismo de `tests/sim.test.ts`: misma semilla y mismas entradas ⇒ mismo hash.

## Alternativas consideradas

- **Lógica con delta de tiempo variable**: más simple al principio, pero los resultados dependen de los FPS y no se puede sincronizar por red enviando entradas.
- **Lógica dentro de las escenas/render**: rápida de escribir, imposible de reutilizar en un servidor.

## Consecuencias

- El online se puede construir encima sin reescribir la lógica ([ADR-0010](0010-red-lockstep.md)).
- Repeticiones, tests reproducibles y depuración por semilla salen gratis.
- Disciplina obligatoria: cualquier efecto puramente visual (partículas, temblor de pantalla) va fuera de `sim/` ([ADR-0009](0009-efectos-fuera-de-sim.md)).
- El render dibuja el último estado sin interpolar; `alpha` queda disponible por si hiciera falta suavizar.
