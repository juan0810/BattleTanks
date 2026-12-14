# ADR-0006: Movimiento píxel a píxel con alineación al girar

- **Estado**: Aceptada
- **Fecha**: 2026-12-14
- **Fases afectadas**: 03, 05

## Contexto

En un laberinto de pasillos de 16 px, un tanque de 16 px que gire desalineado unos píxeles choca con las esquinas y resulta frustrante de controlar.

## Decisión

- 4 direcciones, sin diagonales; con varias teclas pulsadas manda la última (`input/keyboard.ts`).
- **Al cambiar de eje**, la coordenada perpendicular se redondea al múltiplo de 8 más cercano (`turnTank`). Como la posición alineada está siempre dentro del hueco que el tanque ya ocupaba, nunca puede quedar dentro de un muro.
- **Avance píxel a píxel**, hasta la velocidad del tanque o hasta el primer choque (`moveTank`), comprobando terreno, bordes, la base y los demás tanques (`canOccupy`).
- Si dos tanques ya se solapan (por ejemplo, al aparecer), se les deja separarse en lugar de bloquearlos para siempre.
- **Hielo**: si el tanque está sobre hielo al soltar la dirección, sigue avanzando `ICE_SLIDE_TICKS` (24) ticks.

## Alternativas consideradas

- **Movimiento de celda en celda**: muy rígido.
- **Corrección de esquinas** (empujar al tanque si roza una esquina): más permisivo, pero más complejo. Se puede añadir más adelante encima de esta decisión.

## Consecuencias

- El control se siente preciso y encaja por los pasillos.
- Como las balas salen del centro del tanque, que siempre cae en una frontera de sub-bloque, cada disparo golpea exactamente dos sub-bloques (fase 04).
- La velocidad del jugador es de 1 px/tick; las velocidades fraccionarias de los enemigos llegan con [ADR-0008](0008-velocidades-punto-fijo.md).
