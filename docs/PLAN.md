# Plan: BattleTanks — juego de tanques en rejilla (TypeScript + Canvas 2D)

> Visión general. El detalle de cada fase está en [phases/](phases/), las decisiones en [decisions/](decisions/), el seguimiento en el [tablero](README.md#tablero-de-seguimiento) y las mejoras posteriores a la 1.0 en [backlog/](backlog/README.md).

## Contexto

Se quiere un juego de tanques con vista cenital del mismo género que el clásico de Namco: defender una base en un mapa de rejilla destructible contra oleadas de tanques enemigos.

Decisiones ya tomadas:
- **Stack**: TypeScript + Canvas 2D, sin motor de juego (Vite + Vitest). Node 24 / npm 12 disponibles.
- **Modos**: 1 jugador local ahora; **2 jugadores online en el futuro** → la simulación debe nacer determinista y separada del render/input.
- **Extras en alcance**: power-ups, sonido y música, editor de niveles.
- **Estilo**: pixel art retro con muros de ladrillo y bloques de roca/acero.
- **Originalidad**: mecánicas del género sí; sprites, mapas, música, nombre y pantallas son propios (no se copian los niveles ni el arte del original). Todo el arte y el audio se generan por código, sin archivos de terceros.

## Diseño del juego

- **Campo**: 13×13 celdas de 16 px; cada celda se divide en 4 sub-bloques de 8 px (rejilla lógica 26×26) para que el ladrillo se destruya por trozos. Resolución lógica 256×224 aprox. (campo + HUD lateral), escalada por enteros con `imageSmoothingEnabled = false`.
- **Terreno**: ladrillo (destructible por cuartos), roca/acero (solo con disparo nivel máximo), agua (bloquea tanques, no balas), arbustos (se dibujan encima, ocultan), hielo (deslizamiento), vacío.
- **Base**: en el centro inferior, rodeada de ladrillo. Si recibe un impacto → derrota.
- **Jugador**: movimiento en 4 direcciones con alineación automática a la sub-rejilla al girar, 3 vidas, 4 niveles de arma (más velocidad de bala → 2 balas → rompe roca), escudo breve al aparecer.
- **Enemigos**: 20 por nivel, máx. 4 simultáneos, 3 puntos de aparición superiores. 4 tipos: básico, rápido, disparo rápido, blindado (4 impactos). Algunos parpadean y sueltan un power-up al ser alcanzados.
- **IA**: máquina de estados por fases del nivel (deambular → perseguir al jugador → ir a la base), con cambio de dirección al chocar y disparo aleatorio; todo con el RNG con semilla.
- **Power-ups** (6): escudo, mejora de arma, congelar enemigos, fortificar la base con roca temporal, destruir enemigos en pantalla, vida extra.
- **Progresión**: 10 niveles propios iniciales, dificultad creciente por composición de la oleada; puntuación, pantalla de recuento al terminar el nivel, récord en `localStorage`.

## Arquitectura

Principio clave (para el online futuro): **`sim/` es puro y determinista** — no toca DOM, `Date`, `Math.random` ni audio. Avanza con `step(state, inputs[])` a paso fijo de 60 Hz, recibe las entradas como comandos por jugador y por tick, y emite eventos (`shot`, `explosion`, `powerupTaken`…) que consumen render y audio. Así, más adelante se puede añadir lockstep/rollback o un servidor autoritativo reutilizando `sim/` sin reescribirlo.

```
index.html
src/
  main.ts                 arranque, canvas, escalado
  app.ts                  servicios compartidos por las escenas
  core/
    loop.ts               acumulador de paso fijo (60 Hz) + render interpolado
    rng.ts                PRNG con semilla (mulberry32)
    scenes.ts             interfaz Scene + gestor de escenas
  scenes/                 titleScene, gameScene (y más adelante stageIntro, tally, gameOver)
  sim/                    ← determinista, sin DOM
    types.ts              GameState, Tank, Bullet, PowerUp, InputCmd, SimEvent
    world.ts              createState(level, seed), step(state, inputs) → eventos
    map.ts                rejilla 26×26, daño a ladrillo/roca, consultas de colisión
    tank.ts               movimiento, alineación a rejilla, hielo, disparo
    bullet.ts             avance, colisión con terreno/tanques/balas/base
    spawner.ts            cola de enemigos, puntos de aparición, límite simultáneo
    ai.ts                 comportamiento enemigo
    powerups.ts           aparición y efectos
    rules.ts              vidas, puntuación, victoria/derrota
  render/
    layout.ts             resolución lógica y posición del campo/HUD
    sprites.ts            atlas generado por código en un canvas offscreen (tanques, ladrillo, roca, agua, arbusto, hielo, base, explosiones)
    renderer.ts           dibuja estado: terreno → tanques → balas → arbustos → efectos
    hud.ts                enemigos restantes, vidas, nivel, puntuación
    font.ts               fuente bitmap propia
  input/
    keyboard.ts           teclas → InputCmd (flechas/WASD + espacio, pausa)
  audio/
    synth.ts              efectos con Web Audio (osciladores + ruido)
    music.ts              secuenciador sencillo para jingles/melodías propias
    audioBus.ts           traduce SimEvent → sonidos; volumen y silencio
  levels/
    format.ts             esquema JSON del nivel (rejilla + oleada) + validación + codificación compacta
    builtin/              niveles propios de la campaña (objetivo: 10)
    storage.ts            niveles de usuario en localStorage, importar/exportar JSON
  editor/
    editor.ts             paleta de terreno, pintar con ratón, borrar, simetría, probar nivel, guardar/cargar
tests/                    Vitest sobre sim/ y levels/
```

## Fases de implementación

Estado: fases 1, 2 y 3 completadas. Siguiente: fase 4 (disparos y destrucción). Cada fase enlaza a su plan detallado.

1. **[Andamiaje](phases/01-andamiaje.md)** ✅: Vite + TypeScript estricto + Vitest; canvas escalado; bucle de paso fijo; gestor de escenas; RNG; esqueleto de todos los módulos. (Pendiente: ESLint/Prettier.)
2. **[Mapa y render](phases/02-mapa-render.md)** ✅: formato de nivel, atlas de sprites procedural (ladrillo y roca primero), dibujo del terreno de un nivel de prueba.
3. **[Tanque del jugador](phases/03-tanque-jugador.md)** ✅: entrada de teclado → `InputCmd`, movimiento con alineación a rejilla, colisión con terreno y límites.
4. **[Disparos y destrucción](phases/04-disparos.md)**: balas, daño por cuartos al ladrillo, roca indestructible, colisión bala-bala, base destruible, explosiones.
5. **[Enemigos](phases/05-enemigos.md)**: spawner, 4 tipos, IA, colisiones tanque-tanque, daño al jugador, vidas y reaparición.
6. **[Reglas y flujo](phases/06-reglas-flujo.md)**: victoria/derrota, HUD, escenas de título, intro de nivel, recuento, game over, pausa, récord.
7. **[Power-ups](phases/07-powerups.md)**: los 6 efectos + niveles de arma (incluido romper roca) + agua/arbustos/hielo completos.
8. **[Audio](phases/08-audio.md)**: efectos sintetizados y música propia, enlazados a los eventos de la simulación; control de volumen.
9. **[Editor de niveles](phases/09-editor.md)**: pintar, probar, guardar en `localStorage`, importar/exportar JSON; selección de niveles propios desde el título.
10. **[Contenido y pulido](phases/10-contenido-pulido.md)**: 10 niveles, ajuste de dificultad, partículas, README con controles.
11. **[(Futuro, fuera de este alcance) Online 2 jugadores](phases/11-online.md)**: segundo tanque ya soportado por `GameState.players[]`; añadir servidor WebSocket (Node) con lockstep determinista o servidor autoritativo que ejecute `sim/`. Preparado desde ahora mediante: entradas por tick, RNG con semilla, estado serializable y un test de determinismo.

## Verificación

- **Tests unitarios (Vitest)** sobre `sim/`: daño al ladrillo por cuartos, alineación al girar, colisiones de balas, límites del spawner, efectos de cada power-up, condiciones de victoria/derrota, validación del formato de nivel.
- **Test de determinismo**: misma semilla + misma secuencia de entradas durante N ticks ⇒ hash de estado idéntico (garantía para el online futuro).
- **Prueba manual** con `npm run dev`: completar un nivel, perder por destrucción de la base y por vidas, recoger cada power-up, crear un nivel en el editor, guardarlo, recargar la página y jugarlo.
- `npm run build` + `npm run preview` para comprobar el bundle estático; `tsc --noEmit` y lint sin errores.
