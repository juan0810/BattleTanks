# T05-07 — Tests de integración: partida completa con IA

> **Estado**: ✅ Hecha · **Fase**: [05 — Enemigos e IA](../phases/05-enemigos.md) · **Tipo**: final · **Tamaño**: S · **Issue**: —

## Objetivo

Unos tests de integración comprueban que spawner, IA, disparo enemigo y vidas funcionan juntos y siguen siendo deterministas.

## Depende de

- `T05-02`, `T05-03` y `T05-04` (fusionadas).

## Contexto mínimo

- [Fase 05 → Tests](../phases/05-enemigos.md#tests) y [Criterios de aceptación](../phases/05-enemigos.md#criterios-de-aceptación).
- [ADR-0002](../decisions/0002-simulacion-determinista.md).

## Archivos

**Crear o modificar**:
- `tests/game.test.ts` (nuevo).

**No tocar**: nada de `src/`, y los demás tests.

Si un test destapa un fallo en `src/`, **no lo arregles aquí**. Para y comenta en el issue qué falla, con el test que lo reproduce.

## Contrato

Solo tests. Usa `BUILTIN_LEVELS[0]`, `createState`, `step`, `hashState` y las utilidades de `tests/helpers.ts`.

## Tests obligatorios

`tests/game.test.ts`:
- **Determinismo**: 3 600 ticks con el jugador quieto disparando cada 30 ticks. La misma semilla da el mismo `hashState` y otra semilla da uno distinto. Si la partida termina antes (`status !== 'playing'`), el hash final sigue siendo comparable;
- **Máximo en campo**: en esos 3 600 ticks, en ningún tick hay más de 4 enemigos contando `state.spawns`;
- **Orden de la oleada**: si en cada tick se quitan los enemigos del campo (simulando que mueren) y se apuntan los `kind` que nacen, al final han nacido los 20, en el orden de `level.wave`;
- **Posiciones enteras**: en todos los ticks del primer test, `x` e `y` de tanques y balas son enteros (`Number.isInteger`);
- **Los enemigos llegan a la base**: con la semilla 1 y el jugador sin moverse ni disparar, en 20 000 ticks la partida termina en `status === 'lost'`. Puede ser por la base o por las vidas.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Criterios de aceptación

- [x] Todos los tests de la ficha pasan sin tocar `src/`.

## Registro de cambios

- 2026-12-15 — Ficha creada.
- 2026-12-15 — Tests de integración añadidos; verificación completa en verde.
