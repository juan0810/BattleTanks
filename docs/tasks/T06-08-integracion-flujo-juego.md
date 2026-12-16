# T06-08 — Integración del flujo de juego

> **Estado**: ✅ Hecha · **Fase**: [06 — Reglas y flujo de partida](../phases/06-reglas-flujo.md) · **Tipo**: secuencial · **Tamaño**: S · **Issue**: —

## Objetivo

El juego completo encadena título, intro, partida, recuento y game over usando la campaña y el récord.

## Depende de

- T06-02
- T06-03
- T06-05
- T06-06
- T06-07

## Contexto mínimo

- [Fase 06 → Escenas](../phases/06-reglas-flujo.md#escenas-srcscenes).
- [Fase 06 → Resueltas](../phases/06-reglas-flujo.md#resueltas-2026-12-15): sin continuar; tras game over vuelve al título y la siguiente partida empieza en nivel 0.
- [ADR-0007](../decisions/0007-escenas-servicios.md).

## Archivos

**Crear o modificar**:
- `src/scenes/gameScene.ts`
- `src/scenes/titleScene.ts` (solo ajuste de integración si hace falta)
- `src/scenes/stageIntroScene.ts` (solo ajuste de integración si hace falta)
- `src/scenes/gameOverScene.ts` (solo ajuste de integración si hace falta)
- `src/scenes/tallyScene.ts` (solo ajuste de integración si hace falta)
- `src/main.ts` (solo si hace falta para arrancar con el nuevo título)

**No tocar**: `src/sim/` (salvo que un bug bloquee y la ficha lo permita explícitamente; preferir no), `render/sprites.ts`.

## Contrato

Flujo:
```text
Title -> StageIntro -> Game -> (won) -> Tally -> StageIntro(siguiente nivel)
                         -> (lost) -> Tally -> GameOver -> Title
```

- `GameScene` recibe `app`, `campaign: Campaign`, `level: LevelData` y callbacks/estado necesario para volver al flujo (o una pequeña función `onWin/onLose`).
- Al crear estado usa `createState(level, seed, campaignSeeds(campaign), campaign.levelIndex)`.
- Durante la partida normal alimenta `step` con `keyboard.sample()`.
- Pausa: `P` alterna pausa (no llama a `step` ni avanza efectos). Muestra `PAUSA` parpadeante. `Esc` mientras está en pausa pide confirmación simple (`SALIR? ENTER/ESC`); `Enter` confirma salir al título, `Esc` cancela la confirmación. `Esc` fuera de pausa entra en confirmación de salida (o pausa+confirmación; define un comportamiento claro y consistente).
- Cuando `state.status === 'won'`: calcula `campaignAfterWin`, actualiza hiScore con `campaignWithHiScore` y guarda con `saveHiScore`; pasa a `TallyScene({won:true})` y luego a `StageIntro` del siguiente nivel.
- Cuando `state.status === 'lost'`: calcula `campaignWithHiScore`/guarda récord; pasa a `TallyScene({won:false})` y luego a `GameOverScene`; al terminar vuelve a `TitleScene` con campaña reiniciada por `campaignAfterLoss`.
- La bonificación de +1000 por anillo intacto ya la aplica `campaignAfterWin` (T06-03) solo al ganar.
- No hay continuar: tras game over siempre se reinicia desde nivel 0.

## Pasos

1. Adapta `GameScene` para usar campaña/semillas y detectar `won/lost`.
2. Implementa pausa y confirmación de salida en `GameScene`.
3. Conecta `TitleScene` para crear campaña inicial (`loadHiScore`) y lanzar `StageIntro -> GameScene`.
4. Conecta Tally/GameOver según el flujo.

## Criterios de aceptación

- [x] Se puede jugar: título → intro → nivel → recuento → siguiente nivel.
- [x] Al perder: recuento → game over → título; la siguiente partida empieza en nivel 0 con score/vidas/arma iniciales.
- [x] Los puntos, vidas y arma pasan de nivel al ganar.
- [x] `P` pausa de verdad (el tick no avanza); al reanudar el estado sigue igual.
- [x] El récord se guarda y se muestra en el título.
- [x] `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build` pasan.

## Tests obligatorios

No hay tests de escenas. No romper tests existentes de `sim/`.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Notas

- Mantén `GameScene` por debajo de 150 líneas si es posible; si no, extrae un helper pequeño de UI de pausa en el mismo archivo o un archivo de escena auxiliar (añadirlo a la lista de archivos de la ficha antes de tocarlo). Si ves que se va a pasar, para y comenta.
- No implementes selección real de niveles propios (fase 09); la opción del menú solo debe comportarse de forma segura.

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- **No edites otros documentos** (fases, tableros, README).

## Registro de cambios

- 2026-12-15 — Ficha creada.
- 2026-12-16 — Integrado flujo completo (título/intro/juego/recuento/game over), pausa con confirmación de salida y guardado de récord.
