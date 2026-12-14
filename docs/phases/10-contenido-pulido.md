# Fase 10 — Contenido y pulido

> **Estado**: ⬜ Pendiente · **Depende de**: 06, 07, 08, 09 · **Última revisión**: 2026-12-14

## Objetivo

Pasar de «funciona» a «da gusto jugarlo»: una campaña de 10 niveles con buena curva de dificultad, detalles visuales, publicación en la web y calidad del código asegurada.

## Alcance

**Dentro**: niveles 2–10, ajuste de dificultad, partículas y detalles visuales, optimización del render, CI, despliegue y documentación final.

**Fuera**: modo online (11) y controles táctiles o de mando (posible fase futura).

## Diseño

### Campaña

Los niveles se diseñan con el editor de la fase 09, se exportan y se guardan en `src/levels/builtin/levelNN.ts`. Todos son de diseño propio ([ADR-0004](../decisions/0004-contenido-original-procedural.md)).

| Nivel | Idea | Oleada (básico / rápido / disparo rápido / blindado) |
| --- | --- | --- |
| 1 | Primer contacto: pasillos simples | 14 / 3 / 2 / 1 |
| 2 | Muralla: una línea de ladrillo que hay que abrir | 12 / 4 / 2 / 2 |
| 3 | Islas: agua que divide el campo | 10 / 5 / 3 / 2 |
| 4 | Bosque: muchos arbustos, emboscadas | 8 / 6 / 3 / 3 |
| 5 | Fortaleza: roca alrededor del centro | 8 / 4 / 5 / 3 |
| 6 | Lago helado: hielo y deslizamientos | 6 / 6 / 4 / 4 |
| 7 | Laberinto: pasillos estrechos | 6 / 5 / 5 / 4 |
| 8 | Puentes: cruces de agua estrechos | 4 / 6 / 5 / 5 |
| 9 | Acero: mucha roca, ideal para el arma de nivel 3 | 4 / 4 / 6 / 6 |
| 10 | Asedio final | 2 / 5 / 5 / 8 |

El nivel 1 actual ya cumple la composición de su fila. El test de «niveles jugables» se amplía con: que exista un camino terrestre (sin contar ladrillo) desde cada punto de aparición hasta el anillo de la base, comprobado con un BFS sobre la rejilla.

### Dificultad

- Palancas: composición de la oleada, `spawnInterval` (fase 05), porcentajes de la IA y número de portadores.
- Sesiones de juego con notas en el *Registro de cambios* de esta fase: qué nivel resultó demasiado fácil o difícil y qué se cambió.

### Pulido visual (render, [ADR-0009](../decisions/0009-efectos-fuera-de-sim.md))

- Escombros al romper ladrillo: 3–4 partículas de 1 px que caen y se desvanecen.
- Temblor de pantalla de 2 px al caer la base o con la bomba.
- Transiciones entre escenas: cortinilla vertical de 0,3 s.
- Terreno pintado en un canvas fuera de pantalla que solo se redibuja al recibir `brickHit` o `rockHit` (o al fortificar).

### Calidad y publicación

- ESLint + Prettier, si no se hizo en la fase 01.
- **GitHub Actions**: en cada push y PR, `typecheck`, `lint`, `test` y `build`.
- **Despliegue en GitHub Pages** desde `main` (Vite ya usa `base: './'`).
- README final con capturas o GIF y los controles definitivos.

## Tareas

- [ ] Niveles 2–10 con el editor
- [ ] Test de camino (BFS) en los niveles incluidos
- [ ] Sesiones de ajuste de dificultad, con notas
- [ ] Escombros, temblor y transiciones
- [ ] Terreno en caché
- [ ] CI con GitHub Actions
- [ ] Despliegue en GitHub Pages
- [ ] README final

## Criterios de aceptación

- Se pueden jugar los 10 niveles seguidos; cada uno se siente distinto y algo más difícil que el anterior.
- El juego va a 60 FPS estables en un portátil normal.
- Cada push pasa la CI y el juego está publicado en una URL pública.

## Tests

Test de camino con BFS para todos los niveles incluidos; todas las oleadas tienen 20 enemigos; el determinismo se comprueba también con el nivel 10.

## Decisiones

Escribir un ADR si se elige otro hosting o se cambia el modelo de campaña (p. ej. niveles infinitos generados).

## Preguntas abiertas

- ¿Selector de dificultad (fácil / normal / difícil) que ajuste `spawnInterval` y la IA? Propuesta: después de la versión 1.0.
- ¿Controles táctiles y Gamepad API? Abrir una fase 12 cuando se quiera.

## Registro de cambios

- 2026-12-14 — Documento creado.
