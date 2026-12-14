# Fase 11 — Online 2 jugadores

> **Estado**: 💤 Futuro, fuera del alcance actual · **Depende de**: 06 (idealmente 10) · **Última revisión**: 2026-12-14

## Objetivo

Que dos personas jueguen la campaña en cooperativo, cada una desde su navegador, contra la IA.

## Alcance

**Dentro**: servidor de salas, protocolo de red, lockstep con retardo de entrada, detección y recuperación de desincronizaciones, lobby y pantalla de espera, reglas del cooperativo.

**Fuera**: modo competitivo (jugador contra jugador), emparejamiento automático, cuentas de usuario, anti-trampas.

## Diseño

### Lo que ya está preparado

- Simulación determinista con entradas por tick ([ADR-0002](../decisions/0002-simulacion-determinista.md)).
- `GameState.players[]` y el segundo punto de aparición (celda 8, 12).
- `hashState()` y el estado serializable en JSON.
- Test de determinismo.

### Arquitectura propuesta ([ADR-0010](../decisions/0010-red-lockstep.md))

```
Cliente A ──ws──┐                  ┌──ws── Cliente B
  sim local     │   Servidor Node  │   sim local
  input t+D ───►│  (salas + relevo)│◄─── input t+D
  ◄── input B ──┘                  └── input A ──►
```

- **Servidor** (`server/`, nuevo paquete en el mismo repo): Node + `ws`. Crea salas con un código de 4 letras, asigna jugador 1 y 2, reparte `seed` y nivel, y reenvía las entradas. No ejecuta la simulación.
- **Protocolo** (JSON al principio, binario si hiciera falta):
  - `join { room }` → `welcome { playerIndex, seed, levelIndex }`
  - `input { tick, dir, fire }` (cada tick; se pueden agrupar varios)
  - `hash { tick, value }` cada 60 ticks
  - `state { tick, json }` (resincronización desde el anfitrión)
  - `leave`
- **Cliente** (`src/net/`):
  - `NetSession`: cola de entradas por tick y jugador; `canStep(t)` cuando tiene las dos.
  - Retardo `D` = 3 ticks configurable; la entrada local del tick `t` se aplica en `t + D`.
  - Si falta la entrada remota más de 500 ms, rótulo «ESPERANDO AL OTRO JUGADOR».
- **Escenas**: `OnlineLobby` (crear sala o unirse con un código) → `StageIntro` → `Game` con `NetSession` en lugar del teclado directo.

### Reglas del cooperativo (`sim/`)

- Los dos jugadores comparten base; la partida acaba si cae la base o si ambos se quedan sin vidas.
- Fuego amigo: la bala de un compañero lo paraliza 2 s (no lo mata). Se decide al empezar la fase.
- Los power-ups los recoge quien llegue antes; la bomba y la congelación benefician a los dos.
- Puntos y recuento por separado.

### Requisitos previos

- Todo el código de `sim/` con aritmética entera ([ADR-0008](../decisions/0008-velocidades-punto-fijo.md)) y la regla de lint de la fase 01.
- Test de determinismo con 2 jugadores en la CI.
- Test de repetición: grabar las entradas de una partida y reproducirla ⇒ mismo hash final.

## Tareas

- [ ] Confirmar o cambiar [ADR-0010](../decisions/0010-red-lockstep.md) (prototipo de 1 día con 2 pestañas en local)
- [ ] Reglas del cooperativo en `sim/` y tests
- [ ] Grabación y reproducción de entradas (útil también para depurar)
- [ ] `server/`: salas, relevo, hash y resincronización
- [ ] `src/net/`: `NetSession`, retardo y espera
- [ ] Lobby y escenas
- [ ] Simulación de latencia y pérdida en las pruebas
- [ ] Despliegue del servidor (Fly.io, Render o similar) y documentación

## Criterios de aceptación

- Dos navegadores en máquinas distintas completan un nivel juntos sin desincronizarse.
- Con 150 ms de latencia simulada, el juego sigue siendo jugable.
- Una desincronización forzada se detecta y se corrige sola.

## Tests

Determinismo con 2 jugadores; repetición de partidas grabadas; tests de `NetSession` (orden de entradas, `canStep`, retardo) con un transporte falso en memoria; tests del servidor (salas llenas, desconexión).

## Decisiones

[ADR-0002](../decisions/0002-simulacion-determinista.md), [ADR-0008](../decisions/0008-velocidades-punto-fijo.md), [ADR-0010](../decisions/0010-red-lockstep.md)

## Preguntas abiertas

- ¿Lockstep (propuesto) o servidor autoritativo? Depende de si se quiere modo competitivo más adelante.
- ¿Qué pasa si un jugador se desconecta a mitad de nivel? Propuesta: la IA no lo sustituye; el otro jugador sigue solo y el primero puede volver a la sala.
- Hosting del servidor y coste.

## Registro de cambios

- 2026-12-14 — Documento creado.
