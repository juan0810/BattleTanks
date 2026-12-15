# T04-05 — Dibujar las balas

> **Estado**: ✅ Hecha · **Fase**: [04 — Disparos y destrucción](../phases/04-disparos.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Las balas de `state.bullets` se ven en pantalla, orientadas según su dirección y por debajo de los arbustos.

## Depende de

- `T04-01` (fusionada): necesita `BULLET_SIZE`. Puede ir en paralelo con T04-02, T04-03, T04-04 y T04-06, porque no comparte archivos con ellas.

## Contexto mínimo

- [Fase 04 → Sprites](../phases/04-disparos.md#sprites).
- `src/render/sprites.ts`: `make()` y `rotated()` ya existen. Fíjate en cómo se generan los tanques.
- `src/render/renderer.ts`: orden de capas en el comentario de la clase.

## Archivos

**Crear o modificar**:
- `src/render/sprites.ts`: añadir `bullets` a `Sprites` y generarlos.
- `src/render/renderer.ts`: dibujar las balas.

**No tocar**: `sim/`, `scenes/`, `render/effects.ts`.

## Contrato

```ts
// render/sprites.ts
export interface Sprites {
  // …campos actuales…
  /** Sprite de BULLET_SIZE×BULLET_SIZE por dirección (índice = Dir). */
  bullets: Canvas[];
}
```

Sprite hacia arriba (4×4 px, color `#e8e8e8`; el resto, transparente):

```
.##.
####
####
####
```

Las otras 3 direcciones se obtienen con `rotated(up, dir)`.

## Pasos

1. Generar `bullets` en `createSprites()`.
2. En `Renderer.draw`, sustituir el comentario `PENDIENTE (fase 4): balas y explosiones` por un bucle que dibuja cada bala en `(FIELD_X + b.x, FIELD_Y + b.y)` con `sprites.bullets[b.dir]`. Va **después** de los tanques y **antes** de la pasada de arbustos. Deja `// PENDIENTE (fase 7): power-ups.`.
3. Las explosiones no van aquí: las pinta `EffectsLayer` (T04-06).

## Criterios de aceptación

- [x] Con `npm run dev`, al disparar se ve la bala (la comprobación visual la hace quien revisa).
- [x] Una bala bajo un arbusto queda oculta.
- [x] No hay ningún cambio en `sim/`.

## Tests obligatorios

No hay: el render no se puede probar en Node. La verificación cubre que compila y que no rompe nada.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Registro de cambios

- 2026-12-14 — Ficha creada.
- 2026-12-15 — Sprites de bala por dirección y dibujo en el renderer, por debajo de los arbustos.
