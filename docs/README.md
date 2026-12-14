# Documentación de BattleTanks

Aquí está todo lo necesario para entender por qué el juego es como es y cómo seguir construyéndolo.

| Documento | Para qué sirve |
| --- | --- |
| [PLAN.md](PLAN.md) | Visión general: diseño del juego, arquitectura y lista de fases |
| [phases/](phases/) | Un plan detallado por fase (stream): diseño, tareas, criterios de aceptación y tests |
| [decisions/](decisions/) | Registro de decisiones (ADR): qué se decidió, por qué y qué alternativas se descartaron |
| [tasks/](tasks/README.md) | Fichas de tareas atómicas para opencode: convenciones, ciclo de vida e índice |
| [backlog/](backlog/README.md) | Mejoras para después de la 1.0 y decisiones sobre el trabajo con tareas atómicas |
| [../AGENTS.md](../AGENTS.md) | Instrucciones que opencode lee en cada sesión |

## Cómo se implementa: tareas atómicas con opencode

El código lo escribe opencode, una ficha cada vez. Nosotros escribimos la documentación, decidimos el diseño y revisamos. Ver [tasks/README.md](tasks/README.md).

```
fase → cerrar preguntas abiertas → fichas en docs/tasks/ (commit en main)
     → issue «Tarea para opencode» → PR → CI → revisión → merge → tabla de la fase
```

## Tablero de seguimiento

Leyenda: ✅ hecho · 🟡 en curso · ⬜ pendiente · 💤 futuro, fuera del alcance actual

| # | Stream | Estado | Depende de | Siguiente paso |
| --- | --- | --- | --- | --- |
| 01 | [Andamiaje](phases/01-andamiaje.md) | ✅ (falta lint y CI) | — | Fichas T01-01…03 listas para lanzar |
| 02 | [Mapa y render](phases/02-mapa-render.md) | ✅ | 01 | — |
| 03 | [Tanque del jugador](phases/03-tanque-jugador.md) | ✅ | 02 | — |
| 04 | [Disparos y destrucción](phases/04-disparos.md) | ⬜ | 03 | Fichas T04-01…06 listas (tras T01) |
| 05 | [Enemigos e IA](phases/05-enemigos.md) | ⬜ | 04 | Spawner y velocidades en punto fijo |
| 06 | [Reglas y flujo de partida](phases/06-reglas-flujo.md) | ⬜ | 05 | Victoria/derrota y escenas |
| 07 | [Power-ups y terreno completo](phases/07-powerups.md) | ⬜ | 05 | Aparición y recogida |
| 08 | [Audio](phases/08-audio.md) | ⬜ | 04 | Ruido y efectos definitivos |
| 09 | [Editor de niveles](phases/09-editor.md) | ⬜ | 06 | Modelo del editor y ratón |
| 10 | [Contenido y pulido](phases/10-contenido-pulido.md) | ⬜ | 06–09 | 10 niveles y despliegue |
| 11 | [Online 2 jugadores](phases/11-online.md) | 💤 | 06 | Prototipo de lockstep |

Orden recomendado: 04 → 05 → 06 → 07 → 08 → 09 → 10. La fase 08 (audio) puede hacerse en paralelo desde la 04, porque solo depende de los eventos de la simulación.

## Cómo trabajar con estos documentos

**Al empezar una fase**
1. Releer su documento en `phases/` y resolver primero las *preguntas abiertas*.
2. Cambiar su estado a 🟡 aquí y en la cabecera del documento.

**Mientras se implementa**
- Marcar las tareas `- [x]` según se terminen.
- Si el diseño cambia, actualizar la sección *Diseño* (no dejar el documento desfasado respecto al código) y anotar el cambio en el *Registro de cambios* del final.
- Si se toma una decisión que condiciona otras fases o que costaría deshacer, escribir un ADR (ver abajo) y enlazarlo desde la fase.

**Al terminar**
- Comprobar los *criterios de aceptación* y los tests.
- Estado ✅ aquí, en la fase y en la hoja de ruta del [README principal](../README.md).

**Para mejorar o cambiar algo ya hecho**
- Cambio pequeño dentro de una fase: editar la fase y anotarlo en su registro de cambios.
- Cambio de una decisión: nuevo ADR con estado *Aceptada* que diga «Sustituye a ADR-XXXX»; el antiguo pasa a *Sustituida por ADR-YYYY*. Los ADR no se borran: el historial de por qué se cambió es justo lo que interesa conservar.
- Mejora grande sobre una fase cerrada: nuevo documento en `phases/` con el siguiente número libre (p. ej. `12-hud-tactil.md`) y una fila nueva en el tablero.

## Decisiones registradas

Ver [decisions/README.md](decisions/README.md).
