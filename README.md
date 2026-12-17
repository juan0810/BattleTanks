# BattleTanks

Juego de tanques con vista cenital para el navegador: defiende tu base en un campo de batalla de ladrillo y roca frente a oleadas de tanques enemigos. Hecho con **TypeScript + Canvas 2D**, sin motor de juego y sin archivos de imagen ni de sonido: todo el arte y el audio se generan por código.

Es un juego original dentro del género clásico de «tanques en rejilla con muros destructibles». Las mecánicas son las del género; los sprites, los niveles, la música y las pantallas son propios.

Online Test: https://juan0810.github.io/BattleTanks/

> **Estado: versión 1.0 (fases 1–10 completadas).** Campaña de 10 niveles, editor de niveles, audio sintetizado, publicación en GitHub Pages y CI.

## Índice

- [Cómo empezar](#cómo-empezar)
- [Cómo se juega](#cómo-se-juega)
- [Controles](#controles)
- [El campo de batalla](#el-campo-de-batalla)
- [Tu tanque](#tu-tanque)
- [Enemigos](#enemigos)
- [Power-ups](#power-ups)
- [Puntuación y progresión](#puntuación-y-progresión)
- [Editor de niveles](#editor-de-niveles)
- [Arquitectura](#arquitectura)
- [Formato de nivel](#formato-de-nivel)
- [Tests](#tests)
- [Hoja de ruta](#hoja-de-ruta)

## Cómo empezar

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev        # servidor de desarrollo (Vite)
```

| Comando                 | Qué hace                                                    |
| ----------------------- | ----------------------------------------------------------- |
| `npm run dev`           | Servidor de desarrollo con recarga en caliente              |
| `npm run build`         | Comprueba tipos y genera el sitio estático en `dist/`       |
| `npm run preview`       | Sirve el contenido de `dist/`                               |
| `npm run typecheck`     | Solo comprobación de tipos (`tsc --noEmit`)                 |
| `npm run lint`          | Lint con ESLint                                             |
| `npm run format`        | Formatea con Prettier                                       |
| `npm run format:check`  | Comprueba el formato con Prettier                           |
| `npm test`              | Ejecuta los tests una vez (Vitest)                          |
| `npm run test:watch`    | Tests en modo observación                                   |

Online Test: https://juan0810.github.io/BattleTanks/ (`deploy.yml` publica `dist/` en GitHub Pages desde `main`; `ci.yml` ejecuta typecheck, lint, formato, tests y build en cada PR).

## Cómo se juega

Cada nivel es un campo cerrado de 13×13 celdas. Abajo, en el centro, está **tu base**. Por la parte superior van entrando **20 tanques enemigos**, como mucho 4 a la vez.

- **Ganas el nivel** cuando destruyes los 20 enemigos.
- **Pierdes la partida** si un disparo alcanza la base (también vale el tuyo) o si te quedas sin vidas.

La campaña tiene 10 niveles seguidos; al superar el 10.º se vuelve al 1.º conservando vidas, puntos y arma, con `levelIndex` creciente y el intervalo de aparición acelerándose hasta el mínimo de 90 ticks.

Los muros de ladrillo se rompen a trozos con los disparos, así que el mapa cambia durante la partida: puedes abrirte paso, pero los enemigos también pueden abrir un camino hasta tu base.

## Controles

| Acción | Teclas |
| --- | --- |
| Mover | Flechas o `W` `A` `S` `D` |
| Disparar | `Espacio` o `J` |
| Título: elegir opción | `↑`/`W` y `↓`/`S` |
| Título: confirmar | `Enter` / `Espacio` (opciones: `1 JUGADOR`, `NIVELES PROPIOS`, `EDITOR`) |
| Partida: pausa | `P` |
| Partida: salir | `Esc` abre la confirmación; `Enter` confirma / `Esc` cancela |
| Sonido: silenciar / activar | `M` |
| Sonido: volumen | `+` / `-` |
| Niveles propios | `↑`/`W` y `↓`/`S` navegar; `Enter`/`Espacio` jugar; `Supr` dos veces borrar; `Esc` volver |
| Editor | Clic izquierdo pinta y derecho borra; `1`–`6` eligen terreno; `Z`/`X` pincel de 8/16 px; `H` espejo horizontal; `Ctrl+Z`/`Ctrl+Y` deshacer/rehacer; `O` abre el panel de oleada (botones `-`/`+` con el ratón); `T` prueba el nivel; `N` nuevo; `S` guarda y sale (pide nombre); `L` carga; `I` importa JSON; `E` exporta JSON; `Esc` cierra el panel/confirma la salida (con cambios sin guardar: `S` guarda y sale, `Esc` otra vez descarta) |

El tanque se mueve en 4 direcciones, sin diagonales; si mantienes dos pulsadas, manda la última.

## El campo de batalla

El campo mide 208×208 px: 13×13 celdas de 16 px. Cada celda se divide en 4 **sub-bloques** de 8 px, que es la unidad en la que se destruye el terreno.

| Terreno | Tanques | Balas | Notas |
| --- | --- | --- | --- |
| **Ladrillo** | Bloquea | Las detiene y se rompe | Se destruye por sub-bloques |
| **Roca** | Bloquea | Las detiene | Solo se rompe con el arma al nivel máximo (nivel 3) |
| **Agua** | Bloquea | Pasan por encima | Animada en 2 fotogramas |
| **Arbustos** | Pasan | Pasan | Se dibujan encima y ocultan a los tanques |
| **Hielo** | Pasan | Pasan | El tanque resbala al soltar la dirección |
| **Vacío** | Pasan | Pasan | |

La base ocupa una celda y empieza rodeada por un anillo de ladrillo. Los bordes del campo se comportan como roca.

## Tu tanque

- Empiezas con **3 vidas** y un **escudo breve** cada vez que apareces.
- Al girar, el tanque se alinea solo a la rejilla de 8 px para encajar por los pasillos.
- El arma tiene 4 niveles (0–3), que subes con el power-up de arma y pierdes al morir:

| Nivel | Efecto |
| --- | --- |
| 0 | Una bala lenta |
| 1 | Bala rápida |
| 2 | Dos balas en pantalla |
| 3 | Las balas rompen la roca |

## Enemigos

| Tipo | Resistencia | Puntos | Notas |
| --- | --- | --- | --- |
| **Básico** | 1 impacto | 100 | Lento, disparo lento |
| **Rápido** | 1 impacto | 200 | Velocidad alta |
| **Disparo rápido** | 1 impacto | 300 | Bala rápida |
| **Blindado** | 4 impactos | 400 | Lento y resistente |

En el campo hay como máximo 4 enemigos a la vez. La IA cambia por fases: primero deambulan, después persiguen al jugador más cercano y al final van a asaltar la base. Algunos enemigos portadores parpadean y sueltan un power-up al recibir su primer impacto.

## Power-ups

Aparecen al golpear por primera vez a un enemigo portador (no en una posición aleatoria), solo hay uno a la vez, caducan a los 20 s y suman 500 puntos al recogerlos.

| Power-up | Efecto |
| --- | --- |
| **Escudo** | Invulnerabilidad temporal durante 10 s |
| **Arma** | Sube 1 nivel de arma (máximo 3) |
| **Congelar** | Los enemigos dejan de moverse y disparar durante 10 s |
| **Fortificar** | El anillo de la base se convierte en roca durante 20 s (parpadea como ladrillo en los últimos 3 s y al terminar se reconstruye como ladrillo) |
| **Bomba** | Elimina a todos los enemigos que hay en el campo (sin dar puntos por ellos) |
| **Vida** | +1 vida |

## Puntuación y progresión

- Puntos por tipo de enemigo (100/200/300/400) y +500 por recoger un power-up.
- Vida extra cada 20 000 puntos.
- Bonificación de +1000 al ganar un nivel si no se destruyó ningún ladrillo del anillo de la base.
- Al terminar cada nivel hay una pantalla de recuento con los enemigos destruidos por tipo.
- El récord se guarda en el navegador (`localStorage`).

La campaña son 10 niveles propios, con oleadas cada vez más duras:

| Nivel | Nombre | Básico | Rápido | Disparo rápido | Blindado |
| --- | --- | --- | --- | --- | --- |
| 1 | Primer contacto | 14 | 3 | 2 | 1 |
| 2 | Muralla | 12 | 4 | 2 | 2 |
| 3 | Islas | 10 | 5 | 3 | 2 |
| 4 | Bosque | 8 | 6 | 3 | 3 |
| 5 | Fortaleza | 8 | 4 | 5 | 3 |
| 6 | Lago helado | 6 | 6 | 4 | 4 |
| 7 | Laberinto | 6 | 5 | 5 | 4 |
| 8 | Puentes | 4 | 6 | 5 | 5 |
| 9 | Acero | 4 | 4 | 6 | 6 |
| 10 | Asedio final | 2 | 5 | 5 | 8 |

## Editor de niveles

Se abre desde `EDITOR` en el título.

- Paleta de 6 terrenos; se pinta con el botón izquierdo y se borra con el derecho.
- Pincel de sub-bloque (8 px) o de celda (16 px) con `Z`/`X`.
- Zonas protegidas que no se pueden tapar: 3 apariciones enemigas, 2 del jugador, la base y su anillo.
- Simetría horizontal opcional con `H`; deshacer y rehacer con `Ctrl+Z`/`Ctrl+Y`.
- Contadores de oleada en un panel superpuesto (`O`, botones `-`/`+` con el ratón) que siempre suman 20 enemigos.
- Prueba el nivel al momento con `T` y vuelve al editor al terminar o con `Esc`.
- Guardado y carga en `localStorage` (`S`/`L`), importación/exportación en JSON (`I`/`E`) y nivel nuevo con `N`.
- Si hay cambios sin guardar, `Esc` pide confirmación: `S` guarda y sale, `Esc` otra vez descarta.

Los niveles guardados se juegan desde `NIVELES PROPIOS` en el título y se pueden borrar con `Supr` (dos veces).

## Arquitectura

La regla principal: **`src/sim/` es una simulación pura y determinista**. No toca el DOM, el reloj, `Math.random` ni el audio. Avanza a paso fijo de 60 Hz con `step(state, inputs)`, recibe la entrada de cada jugador como un comando por tick y devuelve una lista de eventos (`shot`, `explosion`, `powerUpTaken`…) que consumen el render y el audio.

```
teclado ──► InputCmd ──► sim.step(state, inputs) ──► GameState ──► render
                                   │
                                   └──► SimEvent[] ──► audio / efectos
```

La misma semilla y las mismas entradas producen siempre la misma partida. El estado es JSON plano y `hashState()` permite detectar desincronizaciones. Los efectos visuales (explosiones, escombros, temblor) viven fuera de `sim/`.

```
index.html
src/
  main.ts            arranque: canvas, escalado por enteros, bucle
  app.ts             servicios compartidos por las escenas
  campaign.ts        estado que pasa de un nivel al siguiente
  hiscore.ts         récord en localStorage
  core/
    loop.ts          bucle de paso fijo (60 Hz) con alpha para interpolar
    rng.ts           PRNG con semilla (mulberry32), estado serializable
    scenes.ts        interfaz Scene y gestor de escenas
  sim/               ← determinista, sin DOM
    types.ts         constantes, GameState, Tank, Bullet, InputCmd, SimEvent
    world.ts         createState, step, hashState
    map.ts           rejilla 26×26, colisiones, daño al terreno, anillo de la base
    tank.ts          aparición, movimiento, colisiones y disparo
    bullet.ts        balas y colisiones
    enemies.ts       estadísticas y creación de enemigos
    spawner.ts       aparición de enemigos
    ai.ts            IA enemiga
    powerups.ts      aparición, recogida y efectos de los power-ups
    rules.ts         puntuación, vidas, victoria/derrota
  render/
    layout.ts        resolución lógica (256×224) y posición del campo y el HUD
    sprites.ts       sprites generados por código (terreno, base, tanques, balas)
    renderer.ts      dibuja el estado por capas
    visuals.ts       lógica pura de animación (agua, parpadeo y fortificación)
    effects.ts       explosiones y chispas
    debris.ts        escombros de ladrillo
    shake.ts         temblor de pantalla
    terrainCache.ts  caché del terreno
    hud.ts           enemigos restantes, vidas, puntuación
    font.ts          fuente bitmap 8×8 propia
  input/
    keyboard.ts      teclado → InputCmd y atajos
    mouse.ts         ratón para el editor
  audio/
    synth.ts         síntesis Web Audio (efectos, motor y límite de voces)
    sfx.ts           catálogo de efectos
    audioBus.ts      SimEvent → sonidos
    music.ts         secuenciador de melodías
    songs.ts         piezas originales
    settings.ts      volumen y silencio en localStorage
  levels/
    format.ts        formato, validación y conversión de niveles
    storage.ts       niveles de usuario en localStorage, importar/exportar
    builtin/         niveles de la campaña (level01.ts … level10.ts)
  scenes/
    titleScene.ts    pantalla de título
    stageIntroScene.ts  intro de nivel
    gameScene.ts     partida
    tallyScene.ts    recuento de fin de nivel
    gameOverScene.ts pantalla de fin de partida
    userLevelsScene.ts  lista de niveles propios
  editor/
    editor.ts        editor de niveles: ratón, paleta, oleada, probar y archivos
    model.ts         modelo puro del editor (pintar, espejo, deshacer, oleada)
    layout.ts        disposición de la pantalla del editor
    dialogs.ts       diálogos HTML (texto, elección y portapapeles)
tests/               Vitest en entorno Node (sin canvas ni DOM)
docs/                plan general, planes por fase (phases/) y decisiones (decisions/)
```

## Formato de nivel

Un nivel es un objeto JSON con nombre, 26 filas de 26 caracteres (un carácter por sub-bloque) y la oleada de enemigos en orden de aparición:

```json
{
  "name": "Mi nivel",
  "rows": ["..........................", "..BB..RR..........WW..GG.."],
  "wave": ["basic", "basic", "fast", "rapid", "armored"]
}
```

*(En el ejemplo se muestran 2 de las 26 filas.)*

| Carácter | Terreno  |
| -------- | -------- |
| `.`      | Vacío    |
| `B`      | Ladrillo |
| `R`      | Roca     |
| `W`      | Agua     |
| `G`      | Arbustos |
| `I`      | Hielo    |

Tipos de enemigo: `basic`, `fast`, `rapid`, `armored`.

Para escribir niveles a mano hay un atajo, `levelFromCells()`, que acepta 13 filas de 13 caracteres (un carácter por celda) y las expande; así están escritos los 10 niveles de la campaña en `src/levels/builtin/level01.ts`…`level10.ts`. El anillo de ladrillo de la base se añade solo al crear la partida.

## Tests

```bash
npm test
```

Cubren la simulación (terreno, tanques, balas, enemigos, IA, power-ups, reglas y campaña), los 10 niveles incluidos (jugabilidad, oleada de 20 y camino BFS al anillo), el determinismo con el nivel 10, el editor, los efectos, el agua/parpadeo, los escombros, el temblor, las transiciones de escena, la caché de terreno y el audio.

## Hoja de ruta

El plan detallado de cada fase, las decisiones de diseño (ADR) y el tablero de seguimiento están en [docs/](docs/README.md).

| # | Fase | Estado |
| --- | --- | --- |
| 1 | Andamiaje: Vite, TypeScript, Vitest, bucle, escenas, RNG, esqueleto de módulos | ✅ Hecho |
| 2 | Mapa y render: formato de nivel, sprites de terreno, dibujo del campo | ✅ Hecho |
| 3 | Tanque del jugador: movimiento, alineación a rejilla, colisiones | ✅ Hecho |
| 4 | Disparos y destrucción del terreno, base destruible, explosiones | ✅ Hecho |
| 5 | Enemigos: aparición, 4 tipos, IA, vidas y reaparición | ✅ Hecho |
| 6 | Reglas y flujo: victoria/derrota, HUD completo, pausa, pantallas, récord | ✅ Hecho |
| 7 | Power-ups y niveles de arma; agua, arbustos y hielo completos | ✅ Hecho |
| 8 | Audio: efectos definitivos y música propia | ✅ Hecho |
| 9 | Editor de niveles | ✅ Hecho |
| 10 | Contenido y pulido: 10 niveles, dificultad, partículas | ✅ Hecho |
| 11 | 2 jugadores online | Futuro (fuera de este alcance) |
