# Fase 08 — Audio

> **Estado**: ✅ Hecho · **Depende de**: 04 (puede ir en paralelo a 05–07) · **Última revisión**: 2026-12-16

## Objetivo

Efectos de sonido retro y melodías propias, todo sintetizado ([ADR-0004](../decisions/0004-contenido-original-procedural.md)), sin tocar la simulación ([ADR-0002](../decisions/0002-simulacion-determinista.md)).

## Alcance

**Dentro**: síntesis de ruido y envolventes, catálogo de efectos, motor del tanque, secuenciador y 4 melodías, volumen y silencio con persistencia.

**Fuera**: música continua durante la partida (el género tradicionalmente no la tiene; ver preguntas abiertas).

## Diseño

### Síntesis (`audio/synth.ts`)

- Ya existe `tone(freq, dur, type, slideTo)`. Se añaden:
  - `noise(dur, filterFreq, slideTo?)`: buffer de ruido blanco creado una vez y filtrado con un `BiquadFilter` paso bajo.
  - Envolvente ADSR sencilla (ataque, caída) como parámetro opcional.
- Bus maestro → compresor (`DynamicsCompressor`) → destino, para que las explosiones simultáneas no saturen.
- **Límite de voces**: como mucho 8 sonidos a la vez; si se supera, se descarta el más antiguo.

### Catálogo de efectos (`audio/sfx.ts`, nuevo)

| Evento | Sonido |
| --- | --- |
| `shot` (jugador) | cuadrada 880 → 220 Hz, 80 ms |
| `brickHit` | ruido grave, 60 ms |
| `rockHit` | triangular 1 200 Hz, «tink» de 40 ms |
| `explosion` pequeña / grande | ruido 800 → 100 Hz, 200 / 450 ms + golpe grave |
| `powerUpSpawned` | arpegio ascendente corto |
| `powerUpTaken` | 660 → 1 320 Hz |
| `extraLife` | 3 notas brillantes |
| `baseDestroyed` | explosión grande + nota descendente larga |
| Recuento | «tic» por unidad contada |
| Pausa | 2 notas |

- Cada efecto es una función pura `(synth) => void`; así `AudioBus` solo mapea evento → función.
- Los disparos enemigos no suenan, o suenan muy bajo (pregunta abierta), para no saturar.

### Motor

- Zumbido continuo (oscilador de diente de sierra grave + LFO) que no depende de eventos: `GameScene` consulta en cada fotograma si el tanque del jugador se ha movido (`moveTicks` cambió) y lo pasa a `audio.setEngine(moving)`.
- Dos tonos: parado (más grave) y en marcha. Se silencia en la pausa.

### Música (`audio/music.ts`)

- Secuenciador: `play(song, bpm)` programa las notas con `AudioContext.currentTime` (no con `setTimeout`, para que no tiemble el ritmo). `stop()` cancela las pendientes.
- `Song = { lead: Note[]; bass?: Note[] }`, con cuadrada para la melodía y triangular para el bajo.
- 4 piezas **originales**, compuestas para este juego: intro de nivel (~4 s), recuento/victoria (~3 s), game over (~4 s) y récord (~3 s). Se guardan en `audio/songs.ts`.

### Control

- `M` silencia o activa el sonido; `+` y `-` cambian el volumen. Se guarda en `localStorage` (`battletanks.audio`).
- El `AudioContext` se desbloquea con la primera tecla (ya hecho en `main.ts`); si está suspendido, no se programa nada.

## Tareas atómicas

Cada tarea es una ficha para opencode (ver [docs/tasks/](../tasks/README.md)). La columna *Estado* se actualiza al fusionar el PR.

| Ficha | Contenido | Tipo | Depende de | Estado |
| --- | --- | --- | --- | --- |
| [T08-01](../tasks/T08-01-synth-sfx-audiobus.md) | `Synth`, catálogo de efectos y `AudioBus` | contrato | — | ✅ |
| [T08-02](../tasks/T08-02-musica.md) | Secuenciador y las cuatro piezas | secuencial | T08-01 | ✅ |
| [T08-03](../tasks/T08-03-motor-volumen.md) | Motor, volumen, silencio y persistencia | secuencial | T08-02 | ✅ |
| [T08-04](../tasks/T08-04-integracion-escenas.md) | Integración en las escenas | final | T08-01, T08-02, T08-03 | ✅ |

### Lista original

- [x] `noise`, envolvente, compresor y límite de voces en `Synth`
- [x] `sfx.ts` y `AudioBus` completo
- [x] Motor del tanque
- [x] Secuenciador y las 4 piezas
- [x] Música en StageIntro, Tally, GameOver y récord
- [x] Volumen, silencio y persistencia
- [x] Tests

## Criterios de aceptación

- Cada evento de la tabla suena y se distingue.
- Varias explosiones a la vez no saturan ni cortan el audio.
- `M` silencia al momento y se recuerda al recargar.
- La partida es idéntica con y sin sonido (no hay dependencias).

## Tests

`tests/audio.test.ts` con un `Synth` falso que registra las llamadas: el `AudioBus` llama al efecto correcto para cada evento; los disparos enemigos se filtran; la conversión de notas a tiempos del secuenciador (función pura) da los tiempos esperados a un bpm dado.

## Decisiones

Sin ADR nuevo. Si se pasa a archivos de audio, ampliar [ADR-0004](../decisions/0004-contenido-original-procedural.md) con otro ADR.

## Preguntas abiertas

Ninguna.

### Resueltas (2026-12-16)

- **Música de fondo durante la partida**: no. Solo suenan el motor y los efectos; una opción de música continua queda para ajustes futuros.
- **Disparos enemigos**: sí, al 30 % del volumen del jugador. Todos los disparos se crean dentro del campo, así que no hace falta filtrar por posición.
- **Paso del secuenciador**: una semicorchea (`60 / bpm / 4` segundos). Las notas de silencio (`freq = 0`) avanzan el tiempo.
- **Fachada del audio**: `AudioBus` recibe `Synth` y `Music`; las escenas solo hablan con `AudioBus`.
- **Ajustes**: `localStorage` guarda `{ volume, muted }` bajo `battletanks.audio`; `M` alterna el silencio y `+`/`-` cambian el volumen en pasos de 0,1.

## Registro de cambios

- 2026-12-16 — Preguntas abiertas cerradas y fase troceada en T08-01…04.
- 2026-12-14 — Documento creado.
- 2026-12-16 — Fase cerrada: T08-01…04 implementadas y criterios comprobados.
