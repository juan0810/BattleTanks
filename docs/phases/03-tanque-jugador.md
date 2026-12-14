# Fase 03 — Tanque del jugador

> **Estado**: ✅ Hecho · **Depende de**: 02 · **Última revisión**: 2026-12-14

## Objetivo

Que el jugador controle su tanque por el mapa con un manejo preciso: 4 direcciones, encaje en los pasillos y choques correctos.

## Alcance

**Dentro**: teclado → `InputCmd`, giro con alineación, colisiones con terreno, bordes, base y tanques, hielo, escudo al aparecer, sprite del tanque animado.

**Fuera**: disparo (fase 04), velocidades por tipo de enemigo (05), mando o controles táctiles (no previstos de momento).

## Diseño

- **Entrada** (`input/keyboard.ts`): flechas o WASD; `Espacio` o `J` para disparar. Pila de direcciones pulsadas: manda la última. Al perder el foco de la ventana se sueltan todas las teclas.
- **Movimiento** ([ADR-0006](../decisions/0006-movimiento-alineacion.md)), en `sim/tank.ts`:
  - `turnTank`: al cambiar de eje, redondea la otra coordenada a un múltiplo de 8.
  - `moveTank`: avanza de 1 en 1 px hasta `speedOf(tank)`; para en el primer choque.
  - `canOccupy`: terreno (`rectBlockedForTank`), base (rectángulo de 16×16) y otros tanques (si ya se solapaban, se les deja separarse).
  - Hielo: con el centro del tanque sobre hielo, al soltar la dirección sigue `ICE_SLIDE_TICKS` = 24 ticks; un choque corta el deslizamiento.
- **Constantes**: `PLAYER_SPEED` = 1 px/tick; `SPAWN_SHIELD_TICKS` = 180 (3 s).
- **Estado nuevo en `Tank`**: `slideTicks` y `moveTicks` (este último anima las orugas: fotograma = `(moveTicks >> 2) & 1`).
- **Sprite**: tanque de 16×16 hacia arriba (orugas, casco, torreta y cañón) con 2 fotogramas de oruga, girado 90° para cada dirección. Amarillo para el jugador y plateado para el enemigo.
- **Escudo**: contorno blanco que parpadea cada 4 ticks.

## Tareas

- [x] `Keyboard` con `sample`, `consume` y `endTick`
- [x] `turnTank`, `moveTank`, `canOccupy` y deslizamiento sobre hielo
- [x] Sprites de tanque por bando, dirección y fotograma
- [x] Dibujo del escudo
- [x] Tests de movimiento

## Criterios de aceptación

- El tanque se mueve con flechas o WASD y encaja por un pasillo de 16 px al girar.
- No atraviesa ladrillo, roca, agua, bordes, la base ni otros tanques; sí atraviesa arbustos y hielo.
- Resbala sobre el hielo al soltar la tecla.

## Tests

`tests/tank.test.ts`: avance y parada; alineación al girar; choque con ladrillo; agua frente a arbustos; bordes; anillo de la base; otro tanque; deslizamiento sobre hielo.

## Decisiones

[ADR-0006](../decisions/0006-movimiento-alineacion.md)

## Preguntas abiertas

- **Corrección de esquinas**: si al jugarlo cuesta entrar en los pasillos, empujar al tanque cuando roce una esquina por ≤ 3 px.
- **Velocidad del jugador**: 1 px/tick cruza el campo en unos 3,5 s. Con [ADR-0008](../decisions/0008-velocidades-punto-fijo.md) se podrá ajustar a valores fraccionarios.

## Registro de cambios

- 2026-12-14 — Fase implementada (commit `841abde`) y documento creado.
