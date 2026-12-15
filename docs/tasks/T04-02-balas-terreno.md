# T04-02 — `updateBullets`: movimiento, terreno y bordes

> **Estado**: ✅ Hecha · **Fase**: [04 — Disparos y destrucción](../phases/04-disparos.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

Las balas avanzan píxel a píxel, rompen ladrillo (2 sub-bloques por impacto), chocan con la roca (que solo se rompe con `breaksRock`), cruzan agua, arbustos y hielo, y desaparecen en los bordes.

## Depende de

- `T04-01` (fusionada).

## Contexto mínimo

- [Fase 04 → Bala](../phases/04-disparos.md#bala-simbulletts): reglas de terreno y bordes.
- `src/sim/map.ts`: `getTile`, `blocksBullet` y `damageTile` ya existen. Úsalas y no las cambies.

## Archivos

**Crear o modificar**:
- `src/sim/bullet.ts`: implementar `updateBullets` (solo movimiento, terreno y bordes).
- `tests/bullet.test.ts`: añadir casos.

**No tocar**: `map.ts`, `types.ts`, `tank.ts`, `world.ts`, `render/`.

## Contrato

```ts
export function updateBullets(state: GameState, events: SimEvent[]): void; // firma sin cambios
```

Cada bala avanza `bullet.speed` pasos de 1 px en `DIR_DX[dir]` y `DIR_DY[dir]`. **Después de cada píxel** se comprueba, en este orden:
1. **Borde**: si la caja de 4×4 se sale del campo (`x < 0`, `y < 0`, `x + 4 > FIELD_PX` o `y + 4 > FIELD_PX`), la bala se elimina y se emite `{ type: 'rockHit', x: cx, y: cy }`.
2. **Terreno**: se miran los **dos sub-bloques que flanquean el carril** en la fila o columna del borde delantero:

   | `dir` | Fila o columna delantera | Los dos sub-bloques |
   | --- | --- | --- |
   | Up | `sy = floor(y / 8)` | `sx = floor((x + 2) / 8) - 1` y `floor((x + 2) / 8)` |
   | Down | `sy = floor((y + 3) / 8)` | ídem |
   | Left | `sx = floor(x / 8)` | `sy = floor((y + 2) / 8) - 1` y `floor((y + 2) / 8)` |
   | Right | `sx = floor((x + 3) / 8)` | ídem |

   Si **alguno** de los dos cumple `blocksBullet(getTile(...))`, se aplica `damageTile(map, sx, sy, bullet.breaksRock)` **a los dos**, la bala se elimina y se emite `brickHit` si algún resultado fue `'brick'`, o `rockHit` en caso contrario. Ambos eventos llevan `{ x: cx, y: cy }`.

`cx` y `cy` son el centro de la bala en píxeles del campo: `x + 2`, `y + 2`.

Las balas eliminadas se quitan de `state.bullets` conservando el orden de las demás. No se elimina nada mientras se recorre el array: se marca y se filtra al final.

## Pasos

1. Implementar el contrato. Puedes usar funciones auxiliares privadas dentro de `bullet.ts`.
2. Dejar un hueco claro (un comentario `// T04-03: base y tanques`) justo después de la comprobación de terreno, dentro del bucle de píxeles.
3. Actualizar el comentario de `updateBullets` para describir lo que ya hace y lo que falta.

## Criterios de aceptación

- [x] Dos disparos seguidos contra un muro de ladrillo de una celda abren un hueco de 16 px de ancho.
- [x] Una bala de 4 px/tick nunca atraviesa un muro de 8 px.
- [x] El test de determinismo sigue pasando.

## Tests obligatorios

En `tests/bullet.test.ts`, colocando al jugador con `addTank` o moviendo el tanque de `stateWith`, con `shieldTicks = 0`:
- la bala avanza `speed` px por tick en las 4 direcciones;
- un impacto contra ladrillo elimina **exactamente** 2 sub-bloques (los del carril) y emite `brickHit`;
- un segundo disparo atraviesa la celda: tras él, los 4 sub-bloques de la celda están vacíos;
- roca con nivel 0: no se rompe y emite `rockHit`. Con nivel 3 (`breaksRock`), se rompe;
- agua, arbustos y hielo no detienen la bala;
- salir por el borde elimina la bala y emite `rockHit`;
- una bala de nivel 1 (4 px/tick), disparada a 1 px de distancia de un muro de un sub-bloque de grosor, se detiene en él y no aparece al otro lado.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Registro de cambios

- 2026-12-14 — Ficha creada.
- 2026-12-15 — Implementado movimiento de balas píxel a píxel, colisión con bordes y terreno en `src/sim/bullet.ts`, con tests en `tests/bullet.test.ts`.
