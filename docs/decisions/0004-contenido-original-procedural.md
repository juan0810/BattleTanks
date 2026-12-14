# ADR-0004: Arte y audio generados por código; contenido original

- **Estado**: Aceptada
- **Fecha**: 2026-12-11
- **Fases afectadas**: 02, 08, 10

## Contexto

El juego pertenece a un género clásico, pero los sprites, mapas, música y pantallas de los juegos comerciales del género tienen derechos de autor. Además, se quiere un repositorio sin binarios y un estilo retro de pixel art con muros de ladrillo y bloques de roca.

## Decisión

- **Mecánicas del género, sí; contenido ajeno, no.** Sprites, niveles, melodías, nombre, textos y pantallas son propios. No se copian ni se redibujan mapas ni sprites de otros juegos.
- **Sprites generados por código** en canvas fuera de pantalla al arrancar (`render/sprites.ts`): ladrillo con juntas alternadas, roca biselada, agua, arbustos, hielo, base con emblema en rombo y tanques con orugas animadas.
- **Audio sintetizado** con Web Audio (`audio/`): osciladores y ruido; melodías propias escritas como listas de notas.
- Paleta limitada y escalado por enteros con `imageSmoothingEnabled = false`.

## Alternativas consideradas

- **Packs CC0 (p. ej. Kenney)**: rápido, pero estética genérica y binarios en el repo.
- **Hoja de sprites PNG dibujada a mano**: más control artístico; se puede adoptar más adelante sin cambiar la interfaz `Sprites` del renderer.

## Consecuencias

- Cero archivos binarios; el bundle sigue siendo pequeño.
- Cambiar el aspecto es editar código, lo que es menos cómodo para un artista. Si se pasa a PNG, solo cambia `createSprites()`.
- Cada nivel nuevo debe ser de diseño propio (fase 10).
