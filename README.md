# BattleTanks

Juego de tanques con vista cenital para el navegador: defiende tu base en un campo de batalla de ladrillo y roca frente a oleadas de tanques enemigos. Hecho con **TypeScript + Canvas 2D**, sin motor de juego y sin archivos de imagen ni de sonido: todo el arte y el audio se generan por código.

Es un juego original dentro del género clásico de «tanques en rejilla con muros destructibles». Las mecánicas son las del género; los sprites, los niveles, la música y las pantallas son propios.

Online Test: https://juan0810.github.io/BattleTanks/

> **Estado: en desarrollo (fases 1–9 de 10 completadas).**
> Hoy funciona el bucle completo: título, intro de nivel, partida con los 20 enemigos y sus 4 tipos, oleadas, IA, vidas y reaparición, puntuación con vida extra, recuento, campaña encadenada, pausa, game over y récord guardado en `localStorage`. También están los 6 power-ups con sus iconos, agua animada y parpadeo de la fortificación, el audio sintetizado con efectos, motor del tanque, música en las pantallas y volumen guardado, y el editor de niveles con niveles propios en el título. Hay 1 nivel jugable (el 2–10 llegan en la fase 10). Consulta la [hoja de ruta](#hoja-de-ruta).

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

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run build` | Comprueba tipos y genera el sitio estático en `dist/` |
| `npm run preview` | Sirve el contenido de `dist/` |
| `npm run typecheck` | Solo comprobación de tipos (`tsc --noEmit`) |
| `npm test` | Ejecuta los tests una vez (Vitest) |
| `npm run test:watch` | Tests en modo observación |

## Cómo se juega

Cada nivel es un campo cerrado de 13×13 celdas. Abajo, en el centro, está **tu base**. Por la parte superior van entrando **20 tanques enemigos**, como mucho 4 a la vez.

- **Ganas el nivel** cuando destruyes los 20 enemigos.
- **Pierdes la partida** si un disparo alcanza la base (también vale el tuyo) o si te quedas sin vidas.

Los muros de ladrillo se rompen a trozos con los disparos, así que el mapa cambia durante la partida: puedes abrirte paso, pero los enemigos también pueden abrir un camino hasta tu base.

## Controles

| Acción | Teclas |
| --- | --- |
| Mover | Flechas o `W` `A` `S` `D` |
| Disparar | `Espacio` o `J` |
| Empezar partida (en el título) | `Enter` |
| Abrir el editor (menú del título) | Elegir `EDITOR` y pulsar `Enter` |
| Volver al título | `Esc` y luego `Enter` (pide confirmación en partida) |
| Pausa | `P` |
| Silenciar / activar sonido | `M` |
| Subir / bajar volumen | `+` / `-` |

El tanque se mueve en 4 direcciones, sin diagonales; si mantienes dos pulsadas, manda la última.

## El campo de batalla

El campo mide 208×208 px: 13×13 celdas de 16 px. Cada celda se divide en 4 **sub-bloques** de 8 px, que es la unidad en la que se destruye el terreno.

| Terreno | Tanques | Balas | Notas |
| --- | --- | --- | --- |
| **Ladrillo** | Bloquea | Las detiene y se rompe | Se destruye por sub-bloques |
| **Roca** | Bloquea | Las detiene | Solo se rompe con el arma al nivel máximo |
| **Agua** | Bloquea | Pasan por encima | |
| **Arbustos** | Pasan | Pasan | Se dibujan encima y ocultan a los tanques |
| **Hielo** | Pasan | Pasan | El tanque resbala al soltar la dirección |
| **Vacío** | Pasan | Pasan | |

La base ocupa una celda y empieza rodeada por un anillo de ladrillo. Los bordes del campo se comportan como roca.

## Tu tanque

- Empiezas con **3 vidas** y un **escudo breve** cada vez que apareces.
- Al girar, el tanque se alinea solo a la rejilla de 8 px para encajar por los pasillos.
- El arma tiene 4 niveles, que subes con el power-up de arma y pierdes al morir:

| Nivel | Efecto |
| --- | --- |
| 0 | Una bala lenta |
| 1 | Bala rápida |
| 2 | Dos balas en pantalla |
| 3 | Las balas rompen la roca |

## Enemigos

| Tipo | Velocidad | Disparo | Resistencia | Puntos |
| --- | --- | --- | --- | --- |
| **Básico** | Lenta | Lento | 1 impacto | 100 |
| **Rápido** | Alta | Normal | 1 impacto | 200 |
| **Disparo rápido** | Normal | Rápido | 1 impacto | 300 |
| **Blindado** | Lenta | Normal | 4 impactos | 400 |

Su comportamiento cambia a lo largo del nivel: primero deambulan, después persiguen al jugador y al final van a por la base. Algunos enemigos parpadean: al alcanzarlos sueltan un power-up.

## Power-ups

Aparecen en una posición aleatoria del campo y desaparecen si no los recoges a tiempo. Cada uno suma 500 puntos.

| Power-up | Efecto |
| --- | --- |
| **Escudo** | Invulnerabilidad temporal |
| **Arma** | +1 nivel de arma |
| **Congelar** | Los enemigos dejan de moverse y disparar durante unos segundos |
| **Fortificar** | El anillo de la base se convierte en roca un tiempo y luego vuelve a ser ladrillo |
| **Bomba** | Destruye todos los enemigos que hay en el campo |
| **Vida** | +1 vida |

## Puntuación y progresión

- Campaña de 10 niveles propios, con oleadas cada vez más duras (hoy hay 1).
- Al terminar cada nivel, pantalla de recuento con los enemigos destruidos por tipo.
- El récord se guarda en el navegador (`localStorage`).

## Editor de niveles

Desde el título, en la opción `EDITOR` (se elige con flechas o `W`/`S` y se confirma con `Enter` o `Espacio`).

- Paleta con todos los tipos de terreno; se pinta con el botón izquierdo y se borra con el derecho.
- Pincel de sub-bloque (8 px) o de celda (16 px) con `Z`/`X`.
- La base y los puntos de aparición están protegidos y no se pueden tapar.
- Simetría horizontal opcional con `H`; deshacer y rehacer con `Ctrl+Z`/`Ctrl+Y`.
- Contadores de oleada en un panel superpuesto (`O`) que siempre suman 20 enemigos.
- Botón para probar el nivel al momento con `T` (vuelve al editor al terminar o con `Esc`).
- Guardado en `localStorage` (`S`/`L`), importación/exportación en JSON (`I`/`E`) y aviso de cambios sin guardar.

Los niveles guardados se juegan desde `NIVELES PROPIOS` en el título y se pueden borrar con `Supr` (dos veces).

## Arquitectura

La regla principal: **`src/sim/` es una simulación pura y determinista**. No toca el DOM, el reloj, `Math.random` ni el audio. Avanza a paso fijo de 60 Hz con `step(state, inputs)`, recibe la entrada de cada jugador como un comando por tick y devuelve una lista de eventos (`shot`, `explosion`, `powerUpTaken`…) que consumen el render y el audio.

```
teclado ──► InputCmd ──► sim.step(state, inputs) ──► GameState ──► render
                                   │
                                   └──► SimEvent[] ──► audio / efectos
```

Esto existe para el modo **2 jugadores online** previsto: como la misma semilla y las mismas entradas producen siempre la misma partida, se puede sincronizar enviando solo las entradas, o ejecutar `sim/` tal cual en un servidor. El estado es JSON plano y `hashState()` permite detectar desincronizaciones. `createState()` ya admite 2 jugadores.

```
index.html
src/
  main.ts            arranque: canvas, escalado por enteros, bucle
  app.ts             servicios compartidos por las escenas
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
    spawner.ts       aparición de enemigos
    ai.ts            IA enemiga
    powerups.ts      aparición, recogida y efectos de los power-ups
    rules.ts         puntuación, vidas, victoria/derrota
  render/
    layout.ts        resolución lógica (256×224) y posición del campo y el HUD
    sprites.ts       sprites generados por código (terreno, base, tanques, balas)
    renderer.ts      dibuja el estado por capas
    visuals.ts       lógica pura de animación (agua, parpadeo y fortificación)
    effects.ts       explosiones y chispas (fuera de la simulación)
    hud.ts           enemigos restantes, vidas, puntuación
    font.ts          fuente bitmap 8×8 propia
  input/
    keyboard.ts      teclado → InputCmd
  audio/
    synth.ts         efectos con Web Audio (ruido, envolvente, motor y límite de voces)
    sfx.ts           catálogo de efectos
    audioBus.ts      SimEvent → sonidos
    music.ts         secuenciador de melodías
    songs.ts         las 4 piezas originales
    settings.ts      volumen y silencio en localStorage
  levels/
    format.ts        formato, validación y conversión de niveles
    storage.ts       niveles de usuario en localStorage, importar/exportar
    builtin/         niveles de la campaña
  scenes/
    titleScene.ts    pantalla de título
    stageIntroScene.ts  intro de nivel
    gameScene.ts     partida
    tallyScene.ts    recuento de fin de nivel
    gameOverScene.ts pantalla de fin de partida
  campaign.ts        estado que pasa de un nivel al siguiente
  hiscore.ts         récord en localStorage
  editor/
    editor.ts        editor de niveles: ratón, paleta, oleada, probar y archivos
    model.ts         modelo puro del editor (pintar, espejo, deshacer, oleada)
    layout.ts        disposición de la pantalla del editor
    dialogs.ts       diálogos HTML (texto, elección y portapapeles)
tests/               Vitest
docs/                plan general, planes por fase (phases/) y decisiones (decisions/)
```

La simulación no tiene módulos pendientes: todos los descritos arriba están implementados.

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

| Carácter | Terreno |
| --- | --- |
| `.` | Vacío |
| `B` | Ladrillo |
| `R` | Roca |
| `W` | Agua |
| `G` | Arbustos |
| `I` | Hielo |

Tipos de enemigo: `basic`, `fast`, `rapid`, `armored`.

Para escribir niveles a mano hay un atajo, `levelFromCells()`, que acepta 13 filas de 13 caracteres (un carácter por celda) y las expande; así está escrito `src/levels/builtin/level01.ts`. El anillo de ladrillo de la base se añade solo al crear la partida.

## Tests

```bash
npm test
```

Cubren el generador aleatorio, el movimiento del tanque (giro y alineación, choques con terreno, bordes, base y otros tanques, hielo), el bucle de paso fijo, el formato de nivel, las reglas del terreno (ladrillo por sub-bloques, roca, agua, anillo de la base), los power-ups, el catálogo de efectos y el secuenciador de música, los ajustes de audio, que cada nivel incluido sea jugable y el **determinismo** de la simulación (misma semilla y mismas entradas ⇒ mismo hash de estado).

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
| 10 | Contenido y pulido: 10 niveles, dificultad, partículas | 🟡 En curso |
| 11 | *(Futuro)* 2 jugadores online | Fuera del alcance actual |
