# T04-04 — Bala contra bala

> **Estado**: ✅ Hecha · **Fase**: [04 — Disparos y destrucción](../phases/04-disparos.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

Dos balas de bandos contrarios que se encuentran se anulan, aunque sean rápidas y en el mismo tick se crucen sin llegar a solaparse.

## Depende de

- `T04-03` (fusionada).

## Contexto mínimo

- [Fase 04 → Bala](../phases/04-disparos.md#bala-simbulletts): puntos *Bala contra bala* y *Orden dentro del tick*.

## Archivos

**Crear o modificar**:
- `src/sim/bullet.ts`.
- `tests/bullet.test.ts`.

**No tocar**: el resto.

## Contrato

- Al principio de `updateBullets` se guarda la posición inicial (`x0`, `y0`) de cada bala. Va en una variable local y **no** en `GameState`.
- Cuando todas las balas han terminado de moverse y resolver terreno, base y tanques, se resuelve bala contra bala:
  - el **rectángulo barrido** de una bala es el menor rectángulo que contiene su caja de 4×4 en la posición inicial y en la final;
  - dos balas **vivas** de **bandos distintos** cuyos rectángulos barridos se solapan se eliminan las dos, sin eventos;
  - primero se calculan todas las parejas y después se eliminan. Así el resultado no depende del orden del array.
- Las balas del mismo bando nunca se anulan entre sí.

## Pasos

1. Implementar el contrato con una función privada `resolveBulletClashes`.
2. Actualizar el comentario de `updateBullets`. Debe quedar sin el texto `PENDIENTE`.

## Criterios de aceptación

- [x] Dos balas enfrentadas de nivel 1 (4 px/tick) se anulan con cualquier separación inicial entre 0 y 16 px.
- [x] El test de determinismo sigue pasando.

## Tests obligatorios

En `tests/bullet.test.ts`, colocando las balas directamente en `state.bullets`:
- bala del jugador y bala enemiga enfrentadas a 4 px de distancia, a 4 px/tick cada una (se cruzan en el tick): desaparecen las dos;
- las mismas balas a 9 px: desaparecen las dos (en el mismo tick o en el siguiente);
- dos balas del mismo bando enfrentadas: las dos siguen vivas;
- balas de bandos distintos en carriles paralelos que no se tocan: siguen vivas.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Registro de cambios

- 2026-12-14 — Ficha creada.
- 2026-12-15 — Implementado choque bala contra bala por rectángulo barrido en `updateBullets`, con tests.
