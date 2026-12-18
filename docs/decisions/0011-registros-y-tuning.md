# ADR-0011: Constantes de equilibrio en `config/` y registros por tipo

- **Estado**: Aceptada (2026-12-18)
- **Fecha**: 2026-12-18
- **Fases afectadas**: A5; mejoras M02, M04, M05, M06
- **Sustituye a**: —

## Contexto

Las constantes de equilibrio viven repartidas entre `sim/types.ts`, `sim/tank.ts`, `sim/ai.ts`, `sim/powerups.ts`, `sim/rules.ts` y `sim/spawner.ts`. Para ajustar la dificultad (M02) hay que buscarlas por varios módulos, y varias fórmulas están escritas a mano dentro del código.

Además, añadir contenido obliga a tocar decisiones por tipo repartidas en `switch`: los efectos de cada power-up en `sim/powerups.ts`, las propiedades de cada terreno en `sim/map.ts`, el sonido de cada `SimEvent` en `audio/audioBus.ts` y las opciones del menú del título en `scenes/titleScene.ts`. Dos tareas en paralelo sobre contenido distinto chocan en esos archivos.

`ENEMY_STATS` ya funciona como registro por tipo y sirve de modelo.

## Decisión

- Las constantes de equilibrio numéricas se reúnen en `src/config/tuning.ts`: velocidades, tiempos, probabilidades, puntuación y composición de la oleada. Es un módulo de datos sin estado ni imports de `sim/`, que `sim/` puede importar sin romper el determinismo.
- La fórmula del intervalo de aparición se expone como `spawnIntervalFor(levelIndex)` en `tuning.ts`, para no repetir números en `sim/spawner.ts`.
- Las decisiones por tipo se expresan como registros indexados por la unión correspondiente:
  - `TERRAIN_RULES: Record<Terrain, TerrainRule>` en `sim/map.ts`.
  - `POWER_UP_EFFECTS: Record<PowerUpKind, PowerUpEffect>` en `sim/powerups.ts`.
  - `EVENT_SFX: Record<SimEvent['type'], EventSfxHandler>` en `audio/audioBus.ts`.
  - `buildTitleMenu` en `scenes/titleMenu.ts`, que devuelve las opciones del título con etiqueta y acción.
- El refactor **no cambia ningún valor de equilibrio ni el comportamiento** del juego.

## Alternativas consideradas

- **Dejar las constantes en cada módulo**: menos archivos, pero la dificultad sigue repartida y el ajuste global (M02) no tiene un punto único.
- **Un registro por archivo para cada elemento de contenido**: permitiría añadir un power-up o terreno creando un archivo nuevo, pero multiplica los archivos para muy pocas entradas. Se puede adoptar más adelante si los registros crecen.
- **Configuración en JSON o almacenamiento del usuario**: abre la puerta a cambios en tiempo de ejecución y complica el determinismo y la validación. `tuning.ts` es código tipado.

## Consecuencias

- Añadir un power-up, un terreno, un sonido de evento o una opción de menú se hace en una entrada del registro y su función; el resto de módulos lee del registro.
- Las constantes de equilibrio tienen un único lugar para M02, M04 y M05.
- `sim/` sigue siendo determinista: `tuning.ts` solo contiene constantes y una función pura.
- Para revertir: devolver las constantes y los `switch` a sus módulos originales. No afecta al estado guardado.
