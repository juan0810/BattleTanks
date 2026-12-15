# T04-03 — Impacto de bala en la base y en los tanques

> **Estado**: ✅ Hecha · **Fase**: [04 — Disparos y destrucción](../phases/04-disparos.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

Una bala que alcanza la base la destruye y pierde la partida. Una bala que alcanza un tanque del bando contrario respeta el escudo, resta `hp` y, si llega a 0, elimina el tanque.

## Depende de

- `T04-02` (fusionada).

## Contexto mínimo

- [Fase 04 → Bala](../phases/04-disparos.md#bala-simbulletts): puntos *Base* y *Tanques*.
- El hueco `// T04-03: base y tanques` de `updateBullets`.

## Archivos

**Crear o modificar**:
- `src/sim/bullet.ts`.
- `tests/bullet.test.ts`.

**No tocar**: `types.ts`, `tank.ts`, `world.ts`, `rules.ts`, `render/`.

## Contrato

Dentro del bucle de píxeles de `updateBullets`, después de la comprobación de terreno y en este orden:

1. **Base**: el rectángulo de la base es `x = BASE_CELL.x * CELL`, `y = BASE_CELL.y * CELL`, de 16×16. Si la caja de la bala se solapa con él:
   - si `state.baseAlive`: `baseAlive = false`, se emite `{ type: 'explosion', x: centro de la base, y: centro de la base, big: true }`, después `{ type: 'baseDestroyed' }`, y se hace `state.status = 'lost'` (provisional, la fase 06 lo moverá a `rules.ts`);
   - en ambos casos la bala se elimina: la base destruida sigue parando balas.
2. **Tanques**: se recorre `state.tanks` en orden. El primer tanque **del bando contrario** (`tank.side !== bullet.side`) cuya caja de 16×16 se solape con la bala recibe el impacto, y la bala se elimina:
   - si `tank.shieldTicks > 0`: sin daño y sin eventos;
   - si no, `tank.hp--`:
     - `hp > 0`: se emite `explosion` con `big: false` en el centro del tanque;
     - `hp === 0`: el tanque se quita de `state.tanks` y se emite `explosion` con `big: true` en su centro, y después:
       - si es enemigo: `{ type: 'enemyKilled', kind: tank.kind!, byPlayer: bullet.ownerPlayer }`;
       - si es jugador: `{ type: 'playerKilled', playerIndex: tank.playerIndex }`, y `state.players[tank.playerIndex].tankId = null`.
3. Las balas del mismo bando atraviesan los tanques de su bando sin efecto.

Solapamiento de rectángulos: `a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h`. Defínelo como función privada en `bullet.ts`.

**Fuera de alcance**: la reaparición del jugador y la resta de vidas (fase 05), los power-ups de enemigos con `carriesPowerUp` (fase 07) y la puntuación (fase 06).

## Pasos

1. Implementar el contrato sustituyendo el comentario-hueco.
2. Si un tanque se elimina durante el tick, las balas que vengan después en el mismo tick ya no lo ven.
3. Actualizar el comentario de `updateBullets`.

## Criterios de aceptación

- [x] Disparar a la propia base la destruye y deja `status === 'lost'`. Tras eso, `step` no hace nada.
- [x] Un tanque con escudo no recibe daño.
- [x] Un enemigo de 4 `hp` necesita 4 impactos.

## Tests obligatorios

En `tests/bullet.test.ts`:
- una bala del jugador contra la base: `baseAlive === false`, `status === 'lost'`, y se emiten `explosion` (big) y `baseDestroyed`. Abre antes el anillo de ladrillo o coloca al tanque dentro del anillo;
- una bala contra un enemigo con escudo: la bala desaparece y el `hp` no cambia;
- enemigo con `hp: 4`: tras 3 impactos sigue vivo con `hp === 1` y `explosion` pequeña; al 4.º desaparece y se emiten `explosion` (big) y `enemyKilled` con `byPlayer: 0` y su `kind`;
- una bala del jugador no daña a otro tanque `player`;
- una bala enemiga mata al jugador sin escudo: `playerKilled` y `players[0].tankId === null`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Registro de cambios

- 2026-12-14 — Ficha creada.
- 2026-12-15 — Implementado impacto de bala en base y tanques (T04-03).
