# ADR-0001: TypeScript + Canvas 2D, sin motor de juego

- **Estado**: Aceptada
- **Fecha**: 2026-12-11
- **Fases afectadas**: 01 (y todas las demás)

## Contexto

El juego es 2D, en rejilla, con pocos elementos en pantalla (≤ 4 enemigos, unas pocas balas). Se quiere jugar en el navegador, publicar como sitio estático y, en el futuro, tener un modo online en el que la lógica corra igual en cliente y servidor.

## Decisión

TypeScript estricto + Canvas 2D, empaquetado con **Vite** y probado con **Vitest**. Sin motor de juego: bucle, escenas, entrada, sprites y audio son código propio y pequeño.

## Alternativas consideradas

- **Phaser 3**: resuelve escenas, tilemaps y audio, pero su física y su bucle no son deterministas por diseño y mezclan lógica con render, lo que choca con [ADR-0002](0002-simulacion-determinista.md). Para un juego tan acotado, el framework aporta más peso que ahorro.
- **Godot 4**: editor potente y exportación multiplataforma, pero exige otra herramienta y otro lenguaje, y la lógica no se reutiliza directamente en un servidor Node.
- **Python + Pygame**: rápido de prototipar, difícil de distribuir y sin camino natural a la web.

## Consecuencias

- Control total de la lógica en rejilla y fácil de testear en Node, sin navegador.
- La misma simulación podrá ejecutarse en un servidor Node (fase 11).
- Hay que escribir a mano lo que un motor da hecho: escalado por enteros, sprites, audio y UI del editor. Está previsto en las fases 02, 08 y 09.
- Revertir supondría reescribir render e input, pero `src/sim/` se conservaría.
