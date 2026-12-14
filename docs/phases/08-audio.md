# Fase 08 — Audio

> **Estado**: ⬜ Pendiente · **Depende de**: 04 (puede ir en paralelo a 05–07) · **Última revisión**: 2026-12-14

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

## Tareas

- [ ] `noise`, envolvente, compresor y límite de voces en `Synth`
- [ ] `sfx.ts` y `AudioBus` completo
- [ ] Motor del tanque
- [ ] Secuenciador y las 4 piezas
- [ ] Música en StageIntro, Tally, GameOver y récord
- [ ] Volumen, silencio y persistencia
- [ ] Tests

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

- ¿Música de fondo durante la partida? Propuesta: no; el motor y los efectos llenan el espacio sonoro. Opción en ajustes en el futuro.
- ¿Sonido para los disparos enemigos? Propuesta: sí, a un 30 % del volumen y solo si están en pantalla.

## Registro de cambios

- 2026-12-14 — Documento creado.
