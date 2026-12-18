# TA5-02 — Reglas de terreno en `TERRAIN_RULES`

> **Estado**: ✅ Hecha · **Mejora**: [A5 — Registros y tuning](../backlog/A5-registros-tuning.md) · **Tipo**: paralela · **Tamaño**: S · **Issue**: —

## Objetivo

Expresar qué bloquea y cómo se destruye cada terreno con un registro `TERRAIN_RULES`, manteniendo igual el comportamiento de colisiones y daño.

## Depende de

- —.

## Contexto mínimo

- [A5 — Terreno](../backlog/A5-registros-tuning.md#terreno-srcsimmapts) y [ADR-0011](../decisions/0011-registros-y-tuning.md).
- Hoy `src/sim/map.ts` decide con comparaciones directas en `blocksTank()`, `blocksBullet()` y `damageTile()`.

## Archivos

**Crear**:

- `tests/terrain.test.ts`: tests nuevos.

**Modificar**:

- `src/sim/map.ts`: añadir `TerrainRule`, `TERRAIN_RULES` y usarlos en `blocksTank()`, `blocksBullet()` y `damageTile()`.

**No tocar**: cualquier otro archivo. En particular, no cambiar la firma de `blocksTank`, `blocksBullet`, `damageTile` ni `HitResult`.

## Contrato

`src/sim/map.ts`:

```ts
export interface TerrainRule {
  blocksTank: boolean;
  blocksBullet: boolean;
  /** 'bullet': cualquier bala lo destruye; 'strongBullet': solo si breaksRock; 'none': no se destruye. */
  destroyedBy: 'none' | 'bullet' | 'strongBullet';
}

export const TERRAIN_RULES: Record<Terrain, TerrainRule>;

export function blocksTank(terrain: Terrain): boolean;
export function blocksBullet(terrain: Terrain): boolean;
export function damageTile(map: TileMap, sx: number, sy: number, breaksRock: boolean): HitResult;
```

Valores:

| Terreno | `blocksTank` | `blocksBullet` | `destroyedBy` |
| --- | --- | --- | --- |
| `Empty` | false | false | `'none'` |
| `Brick` | true | true | `'bullet'` |
| `Rock` | true | true | `'strongBullet'` |
| `Water` | true | false | `'none'` |
| `Bush` | false | false | `'none'` |
| `Ice` | false | false | `'none'` |

Resultados de `damageTile`:

- Ladrillo: pasa a `Empty` y devuelve `'brick'`.
- Roca: si `breaksRock` pasa a `Empty`; siempre devuelve `'rock'`.
- Cualquier otro: no cambia el mapa y devuelve `'none'`.

## Pasos

1. Añadir `TerrainRule` y `TERRAIN_RULES` en `src/sim/map.ts`.
2. Hacer que `blocksTank()`, `blocksBullet()` y `damageTile()` consulten el registro.
3. Escribir `tests/terrain.test.ts`.

## Criterios de aceptación

- [x] `TERRAIN_RULES` tiene una entrada para los seis valores de `Terrain`.
- [x] `blocksTank()`, `blocksBullet()` y `damageTile()` no comparan terrenos con `===` para decidir bloqueo o destrucción.
- [x] El comportamiento es idéntico al actual y todos los tests existentes pasan.

## Tests obligatorios

`tests/terrain.test.ts`:

- el registro contiene los seis terrenos con los valores de la tabla;
- `blocksTank()` y `blocksBullet()` coinciden con `TERRAIN_RULES` para cada terreno;
- `damageTile()` con ladrillo devuelve `'brick'` y deja `Empty`;
- `damageTile()` con roca sin `breaksRock` devuelve `'rock'` y no la cambia;
- `damageTile()` con roca y `breaksRock` devuelve `'rock'` y la deja `Empty`;
- `damageTile()` con vacío, agua, arbustos o hielo devuelve `'none'` y no cambia el mapa.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos.

## Registro de cambios

- 2026-12-18 — Ficha creada.
- 2026-12-18 — `TERRAIN_RULES` añadido en `src/sim/map.ts` y cubierto con `tests/terrain.test.ts`.
