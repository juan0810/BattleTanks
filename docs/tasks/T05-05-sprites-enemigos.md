# T05-05 — Sprites por tipo de enemigo y paletas

> **Estado**: ✅ Hecha · **Fase**: [05 — Enemigos e IA](../phases/05-enemigos.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Cada tipo de enemigo se distingue a simple vista. El blindado cambia de color según su `hp` y el portador parpadea en rojo.

## Depende de

- `T05-01` (fusionada).

## Contexto mínimo

- [Fase 05 → Estadísticas por tipo](../phases/05-enemigos.md#estadísticas-por-tipo-simenemiests-nuevo): columna *Sprite*, y el punto *Colores*.
- [ADR-0004](../decisions/0004-contenido-original-procedural.md): sprites generados por código y con diseño propio.
- `tankUp`, `tankSet` y `rotated` en `src/render/sprites.ts`.

## Archivos

**Crear o modificar**:
- `src/render/tankLook.ts` (nuevo): elección de paleta, lógica pura sin canvas.
- `src/render/sprites.ts`: siluetas por tipo y sprites de enemigo por tipo y paleta.
- `src/render/renderer.ts`: dibujar cada enemigo con su sprite.
- `tests/tankLook.test.ts` (nuevo).

**No tocar**: `sim/`, `hud.ts`, `effects.ts`, `scenes/`.

## Contrato

```ts
// render/tankLook.ts — sin imports de canvas ni DOM
export type EnemyPaletteKey = 'silver' | 'red' | 'armor4' | 'armor3' | 'armor2';

/**
 * Paleta de un enemigo en el tick `tick`:
 *  - portador (`carriesPowerUp`): 'red' durante 8 ticks y su paleta normal los 8 siguientes, (tick >> 3) % 2 === 0 → 'red';
 *  - blindado: hp 4 → 'armor4', 3 → 'armor3', 2 → 'armor2', 1 → 'silver';
 *  - resto: 'silver'.
 */
export function enemyPaletteKey(tank: Tank, tick: number): EnemyPaletteKey;

// render/sprites.ts
export interface Sprites {
  // …campos actuales; `tanks` pasa a ser solo del jugador:
  /** tanks[dirección][fotograma de oruga 0|1] del jugador */
  tanks: Canvas[][];
  /** enemies[tipo][paleta][dirección][fotograma] */
  enemies: Record<EnemyKind, Record<EnemyPaletteKey, Canvas[][]>>;
}
```

Paletas (`dark`, `body`, `light`):

| Clave | dark | body | light |
| --- | --- | --- | --- |
| `silver` | `#505860` | `#b8c0c8` | `#ffffff` |
| `red` | `#701010` | `#d83030` | `#ff9090` |
| `armor4` | `#344010` | `#6b7d2a` | `#b8c870` |
| `armor3` | `#4a5020` | `#8a9450` | `#d0d8a0` |
| `armor2` | `#585c48` | `#a0a890` | `#e8ece0` |

Siluetas (16×16, mirando hacia arriba, con las orugas animadas como en `tankUp`). Los píxeles exactos los decides tú, siempre que se cumplan estos rasgos:
- `basic`: casco cuadrado y cañón corto, que no pasa de 4 px por delante del casco;
- `fast`: casco estrecho (6 px de ancho como mucho) y orugas finas (3 px);
- `rapid`: cañón largo, que llega al borde superior (y = 0) y es más largo que el de `basic`;
- `armored`: casco ancho (10 px o más) con al menos 2 líneas de placas en el color `light`.

## Pasos

1. Crear `tankLook.ts` con el contrato.
2. En `sprites.ts`, generalizar `tankUp` para que reciba la silueta (`EnemyKind | 'player'`). El sprite del jugador no cambia. Genera `enemies` para todas las combinaciones (4 tipos × 5 paletas). Quita la entrada `enemy` de `TANK_PALETTES` y actualiza el comentario `PENDIENTE` de `createSprites`.
3. En `renderer.ts`, el jugador usa `sprites.tanks` y el enemigo usa `sprites.enemies[kind][enemyPaletteKey(tank, state.tick)]`. El escudo se dibuja igual que ahora.

## Criterios de aceptación

- [x] El sprite del jugador se ve igual que antes.
- [x] `tankLook.ts` no importa nada de canvas ni DOM.

## Tests obligatorios

`tests/tankLook.test.ts`. Usa `stateWith` y `addTank`:
- un `basic` normal es `'silver'` en cualquier tick;
- un `armored` con `hp` 4, 3, 2 y 1 devuelve `'armor4'`, `'armor3'`, `'armor2'` y `'silver'`;
- un portador es `'red'` en los ticks 0–7, vuelve a su paleta en los ticks 8–15 y es `'red'` en el tick 16;
- un `armored` portador con `hp` 3 alterna entre `'red'` y `'armor3'`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

Comprueba además a ojo, en `npm run dev`, que el jugador se ve igual. Si T05-02 ya está fusionada, mira también los 4 tipos.

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Registro de cambios

- 2026-12-15 — Ficha creada.
- 2026-12-15 — Implementado: `tankLook.ts`, siluetas por tipo/paleta en `sprites.ts`, selección en `renderer.ts` y tests de paleta.
