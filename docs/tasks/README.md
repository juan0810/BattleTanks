# Tareas atómicas

Cada fase (`docs/phases/`) o mejora (`docs/backlog/`) se divide en **tareas atómicas**. Cada tarea se describe en una ficha que se resuelve en **una sola sesión de opencode** y produce **un PR**.

Las reglas que sigue el agente están en [`AGENTS.md`](../../AGENTS.md). Este documento recoge lo que hacemos las personas.

## Reglas

- **Una tarea = una ficha = un PR = una sesión.**
- **Tamaño S**: menos de 150 líneas de código de producción, sin contar los tests. Si sale más, se parte. Ver [backlog](../backlog/README.md).
- **Sin preguntas abiertas**: una ficha no se lanza mientras quede algo por decidir. Las decisiones se toman en la fase, o en un ADR si condicionan otras fases.
- **Contrato primero**: las fichas que cambian tipos de `sim/types.ts` o firmas compartidas son de tipo *contrato* y van solas. Las *paralelas* solo consumen contratos ya fusionados y no comparten archivos con otras paralelas abiertas.
- **El estado vive en la ficha.** opencode solo edita su ficha. La fase y los tableros los actualizamos nosotros.

## Nombres

`docs/tasks/TNN-MM-titulo-corto.md`:
- `NN`: número de fase (`04`) o de mejora (`M13`);
- `MM`: orden dentro de la fase.

Ejemplos: `T04-01-disparo.md`, `TM13-01-nivel-en-url.md`.

Para el prerrequisito técnico A5 el nombre es `TA5-MM-titulo.md` (por ejemplo `TA5-01-tuning.md`), y su documento vive en `docs/backlog/A5-registros-tuning.md`.

## Ciclo de vida

```
1. Preparar   Cerrar las preguntas abiertas de la fase → escribir las fichas (copiar _plantilla.md)
              → commit de las fichas en main.
2. Lanzar     Crear un issue con la plantilla «Tarea para opencode». Solo cambia la ruta de la ficha.
3. Ejecutar   opencode lee AGENTS.md y la ficha → abre un PR (o comenta en el issue si le falta algo).
4. Validar    La CI pasa (typecheck, lint, format, test, build) → revisión humana.
5. Fusionar   Merge del PR (la ficha queda en ✅ con el merge) → marcar la tarea en la tabla de la fase.
6. Cerrar     Con todas las fichas de la fase hechas: estado de la fase, ADRs, tablero de docs/README.md
              y hoja de ruta del README principal.
```

### Cosas a tener en cuenta con el workflow de opencode

- La ficha **tiene que estar en `main`** antes de abrir el issue: opencode trabaja sobre la rama por defecto.
- **No edites el cuerpo del issue**: editarlo vuelve a lanzar opencode (`issues: edited`). Para corregir algo, cambia la ficha en `main` y escribe un comentario con `@opencode`, por ejemplo `@opencode la ficha está actualizada, vuelve a intentarlo`.
- Para pedir cambios en un PR, comenta en el propio PR con `@opencode` y di qué falta. Si el cambio implica una decisión de diseño, cámbiala primero en la ficha.
- Si opencode responde con dudas en vez de abrir un PR, el problema está en la ficha y no en el modelo: complétala y vuelve a lanzarla.

## Revisión de un PR (checklist humana)

- [ ] Solo toca los archivos de la ficha.
- [ ] Cumple el contrato (nombres y firmas exactos).
- [ ] Incluye los tests obligatorios, y estos prueban lo que dicen.
- [ ] La CI está en verde.
- [ ] No hay decisiones de diseño inventadas. Si las hay: rechazar, decidir y actualizar la ficha.
- [ ] La ficha está en `✅ Hecha`, con los criterios marcados y el registro actualizado.

## Índice de fichas

| Ficha | Fase | Tipo | Depende de |
| --- | --- | --- | --- |
| [TA5-01 Constantes de equilibrio en `tuning.ts`](TA5-01-tuning.md) | A5 | contrato | — |
| [TA5-02 Reglas de terreno en `TERRAIN_RULES`](TA5-02-reglas-terreno.md) | A5 | paralela | — |
| [TA5-03 Efectos de power-up en `POWER_UP_EFFECTS`](TA5-03-efectos-powerups.md) | A5 | secuencial | TA5-01 |
| [TA5-04 Sonido por evento en `EVENT_SFX`](TA5-04-mapa-sonidos.md) | A5 | paralela | — |
| [TA5-05 Menú del título desde `buildTitleMenu()`](TA5-05-menu-titulo.md) | A5 | paralela | — |
| [T01-01 ESLint + Prettier](T01-01-lint-prettier.md) | 01 | contrato | — |
| [T01-02 CI en los PR](T01-02-ci.md) | 01 | secuencial | T01-01 |
| [T01-03 Utilidades de test](T01-03-test-helpers.md) | 01 | paralela | — |
| [T04-01 Disparo y límite de balas](T04-01-disparo.md) | 04 | contrato | T01-02, T01-03 |
| [T04-02 Movimiento de balas y terreno](T04-02-balas-terreno.md) | 04 | secuencial | T04-01 |
| [T04-03 Impacto en base y tanques](T04-03-base-tanques.md) | 04 | secuencial | T04-02 |
| [T04-04 Bala contra bala](T04-04-bala-contra-bala.md) | 04 | secuencial | T04-03 |
| [T04-05 Dibujar las balas](T04-05-render-balas.md) | 04 | paralela | T04-01 |
| [T04-06 Efectos: explosiones y chispas](T04-06-efectos.md) | 04 | paralela | T01-02, T01-03 |
| [T05-01 Contrato de enemigos y punto fijo](T05-01-contrato-enemigos.md) | 05 | contrato | — |
| [T05-02 Spawner](T05-02-spawner.md) | 05 | paralela | T05-01 |
| [T05-03 IA enemiga](T05-03-ia.md) | 05 | paralela | T05-01 |
| [T05-04 Muerte, reaparición y vidas](T05-04-vidas.md) | 05 | paralela | T05-01 |
| [T05-05 Sprites por tipo de enemigo](T05-05-sprites-enemigos.md) | 05 | paralela | T05-01 |
| [T05-06 Estrella de aparición y HUD](T05-06-estrella-hud.md) | 05 | secuencial | T05-05 |
| [T05-07 Partida completa (integración)](T05-07-partida-completa.md) | 05 | final | T05-02, T05-03, T05-04 |
| [T06-01 Contrato de estado y campaña](T06-01-contrato-estado-campana.md) | 06 | contrato | — |
| [T06-02 Reglas: puntuación y retardos](T06-02-reglas-puntuacion-retardos.md) | 06 | secuencial | T06-01 |
| [T06-03 Campaña y récord](T06-03-campana-hiscore.md) | 06 | paralela | T06-01 |
| [T06-04 Fuente bitmap 8×8](T06-04-fuente-bitmap.md) | 06 | paralela | — |
| [T06-05 HUD definitivo](T06-05-hud-definitivo.md) | 06 | paralela | T06-01 |
| [T06-06 Escena de recuento](T06-06-escena-recuento.md) | 06 | paralela | T06-01, T06-03, T06-04 |
| [T06-07 Intro, game over y título](T06-07-escenas-intro-gameover-titulo.md) | 06 | paralela | T06-03, T06-04 |
| [T06-08 Integración del flujo de juego](T06-08-integracion-flujo-juego.md) | 06 | secuencial | T06-02, T06-03, T06-05, T06-06, T06-07 |
| [T07-01 Aparición al primer impacto, sustitución y caducidad](T07-01-aparicion-portador.md) | 07 | secuencial | — |
| [T07-02 Recogida, puntos y los seis efectos](T07-02-recogida-efectos.md) | 07 | secuencial | T07-01 |
| [T07-03 Iconos, agua animada y parpadeo de fortificación](T07-03-iconos-agua-parpadeo.md) | 07 | paralela | — |
| [T08-01 Síntesis, catálogo de efectos y AudioBus](T08-01-synth-sfx-audiobus.md) | 08 | contrato | — |
| [T08-02 Secuenciador y las cuatro piezas](T08-02-musica.md) | 08 | secuencial | T08-01 |
| [T08-03 Motor, volumen, silencio y persistencia](T08-03-motor-volumen.md) | 08 | secuencial | T08-02 |
| [T08-04 Integración del audio en las escenas](T08-04-integracion-escenas.md) | 08 | final | T08-01, T08-02, T08-03 |
| [T09-01 Modelo del editor: pincel, espejo, zonas protegidas y deshacer](T09-01-modelo-editor.md) | 09 | contrato | — |
| [T09-02 Oleada determinista y conversión a `LevelData`](T09-02-oleada-y-nivel.md) | 09 | secuencial | T09-01 |
| [T09-03 Entrada: ratón escalado y atajos con Ctrl](T09-03-entrada-raton-ctrl.md) | 09 | contrato | — |
| [T09-04 Escena del editor: rejilla, cursor y pintado](T09-04-escena-pintado.md) | 09 | secuencial | T09-01, T09-03 |
| [T09-05 Panel lateral: paleta, pincel y espejo](T09-05-panel-paleta.md) | 09 | secuencial | T09-04 |
| [T09-06 Editor de la oleada](T09-06-editor-oleada.md) | 09 | secuencial | T09-02, T09-05 |
| [T09-07 Diálogos HTML: texto, elección y portapapeles](T09-07-dialogos-html.md) | 09 | paralela | — |
| [T09-08 Guardar, cargar, importar, exportar y aviso de cambios sin guardar](T09-08-guardar-cargar-json.md) | 09 | secuencial | T09-06, T09-07 |
| [T09-09 Probar y volver: `GameScene` en modo prueba](T09-09-probar-volver.md) | 09 | contrato | T09-08 |
| [T09-10 Lista de niveles propios en el título](T09-10-niveles-propios-titulo.md) | 09 | final | T09-08 |
| [T10-01 Camino jugable (BFS) en los niveles](T10-01-camino-bfs.md) | 10 | paralela | — |
| [T10-02 Niveles 2–4: Muralla, Islas, Bosque](T10-02-niveles-2-4.md) | 10 | paralela | — |
| [T10-03 Niveles 5–7: Fortaleza, Lago helado, Laberinto](T10-03-niveles-5-7.md) | 10 | paralela | — |
| [T10-04 Niveles 8–10: Puentes, Acero, Asedio final](T10-04-niveles-8-10.md) | 10 | paralela | — |
| [T10-05 Campaña de 10 niveles y determinismo con el nivel 10](T10-05-campana-10-niveles.md) | 10 | secuencial | T10-01…04 |
| [T10-06 Escombros al romper ladrillo y temblor de pantalla](T10-06-escombros-temblor.md) | 10 | paralela | — |
| [T10-07 Transiciones entre escenas: cortinilla vertical](T10-07-transiciones-escena.md) | 10 | paralela | — |
| [T10-08 Terreno estático en caché](T10-08-terreno-cache.md) | 10 | secuencial | T10-06 |
| [T10-09 README final: 10 niveles, editor, controles y publicación](T10-09-readme-final.md) | 10 | final | T10-05…08 |

El estado de cada ficha está en su cabecera, y el de la fase, en la tabla «Tareas atómicas» de la fase.
