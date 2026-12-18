# Registro de decisiones (ADR)

Cada archivo recoge una decisión de diseño o arquitectura: el contexto, lo que se decidió, las alternativas descartadas y sus consecuencias.

- Numeración correlativa y nunca reutilizada: `NNNN-titulo-corto.md`.
- Estados: **Propuesta** (pendiente de validar al implementar la fase) · **Aceptada** · **Sustituida por ADR-XXXX** · **Descartada**.
- Para cambiar una decisión se crea un ADR nuevo; el anterior solo cambia su estado.
- Plantilla: [0000-plantilla.md](0000-plantilla.md).

| ADR | Decisión | Estado | Fases |
| --- | --- | --- | --- |
| [0001](0001-stack-typescript-canvas.md) | TypeScript + Canvas 2D, sin motor de juego | Aceptada | 01 |
| [0002](0002-simulacion-determinista.md) | Simulación determinista separada de render, entrada y audio | Aceptada | todas |
| [0003](0003-rejilla-sub-bloques.md) | Campo de 13×13 celdas con rejilla lógica de 26×26 sub-bloques | Aceptada | 02, 04, 09 |
| [0004](0004-contenido-original-procedural.md) | Arte y audio generados por código; contenido original | Aceptada | 02, 08, 10 |
| [0005](0005-formato-nivel-texto.md) | Formato de nivel en texto (26 filas) con atajo por celdas | Aceptada | 02, 09 |
| [0006](0006-movimiento-alineacion.md) | Movimiento píxel a píxel con alineación al girar | Aceptada | 03 |
| [0007](0007-escenas-servicios.md) | Escenas con un objeto `App` de servicios compartidos | Aceptada | 01, 06 |
| [0008](0008-velocidades-punto-fijo.md) | Velocidades en punto fijo (1/16 px) | Aceptada | 04, 05 |
| [0009](0009-efectos-fuera-de-sim.md) | Efectos visuales fuera de la simulación | Aceptada | 04, 10 |
| [0010](0010-red-lockstep.md) | Online con lockstep de entradas y servidor de relevo | Propuesta | 11 |
| [0011](0011-registros-y-tuning.md) | Constantes de equilibrio en `config/` y registros por tipo | Aceptada | A5, M02, M04, M05, M06 |
