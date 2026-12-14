# ADR-0007: Escenas con un objeto `App` de servicios compartidos

- **Estado**: Aceptada
- **Fecha**: 2026-12-11
- **Fases afectadas**: 01, 06, 09

## Contexto

El juego tiene varias pantallas (título, intro de nivel, partida, recuento, game over, editor) que comparten teclado, renderer y audio.

## Decisión

- Interfaz `Scene` con `update()` (60 Hz) y `render(ctx, alpha)`, más `enter`/`exit` opcionales. `SceneManager.change()` cambia de escena (`core/scenes.ts`).
- Un objeto `App` (`src/app.ts`) agrupa los servicios compartidos (escenas, teclado, renderer y audio) y se pasa al constructor de cada escena. No hay singletons globales.
- Las escenas viven en `src/scenes/` (y el editor en `src/editor/`).
- El teclado expone dos usos: `sample()`, que da el `InputCmd` de juego, y `consume(code)`, que da las pulsaciones sueltas para los menús. `endTick()` las limpia al final de cada tick.

## Alternativas consideradas

- **Pila de escenas** (push/pop, para la pausa por encima de la partida): útil, pero de momento la pausa será un estado dentro de `GameScene`. Si aparecen más superposiciones, se cambiará a pila.
- **Máquina de estados global**: más rígida y peor para añadir pantallas.

## Consecuencias

- Añadir una pantalla es crear una clase y hacer `change()`.
- Las dependencias de cada escena son explícitas y fáciles de sustituir en tests.
- Las importaciones circulares entre escenas (título ↔ partida) funcionan porque solo se resuelven al ejecutarse; si molestan, se puede pasar una fábrica de escenas en `App`.
