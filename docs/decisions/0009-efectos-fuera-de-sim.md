# ADR-0009: Efectos visuales fuera de la simulación

- **Estado**: Aceptada (validada en la fase 04, 2026-12-15)
- **Fecha**: 2026-12-14
- **Fases afectadas**: 04, 10

## Contexto

Explosiones, chispas, escombros de ladrillo o temblor de pantalla no cambian el resultado de la partida. Si vivieran en `GameState`, engordarían el estado que se compara y se envía por red, y cualquier ajuste estético cambiaría el hash.

## Decisión

- Los efectos son **del render**: un `EffectsLayer` en `src/render/effects.ts` escucha los `SimEvent` (`explosion`, `brickHit`, `rockHit`…) y mantiene su propia lista de animaciones con su contador de fotogramas.
- Pueden usar `Math.random` y decimales: no afectan a la partida.
- **Excepción**: lo que *sí* tiene efecto en el juego va en la simulación. Por ejemplo, la animación de aparición de un enemigo, porque bloquea el punto de aparición y retrasa al tanque (fase 05).

## Alternativas consideradas

- **Efectos dentro de `GameState`**: más fácil de dibujar, pero mezcla lo visual con lo jugable.

## Consecuencias

- Se pueden añadir o cambiar efectos sin tocar la simulación ni romper el determinismo.
- En el online, cada cliente pinta sus efectos a partir de los mismos eventos, así que se ven igual en ambos.
- `GameScene` reenvía los eventos de cada `step` al audio y a los efectos.
