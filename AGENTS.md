# AGENTS.md — Instrucciones para agentes (opencode)

Este archivo se carga en cada sesión. Léelo entero antes de tocar nada.

BattleTanks es un juego de tanques en rejilla para el navegador: TypeScript + Canvas 2D, sin motor de juego y sin archivos de imagen ni de sonido (todo se genera por código). La documentación completa está en `docs/` (empieza por `docs/README.md`).

## Cómo se trabaja aquí

**Una tarea = una ficha = un PR = una sesión.**

1. El issue te indica una ficha: `docs/tasks/TNN-MM-*.md`. **La ficha es tu única especificación.** Léela entera, y lee solo los documentos que enlaza.
2. Haz exactamente lo que dice la ficha: solo los archivos de la lista «Archivos», respetando el «Contrato».
3. **Si la ficha no resuelve algo** (una ambigüedad, una contradicción con el código o algo que obligaría a tocar un archivo que no está en la lista), **no inventes ni decidas diseño**. Para, no abras PR y responde en el issue con:
   - qué te falta por saber;
   - las opciones que ves, si las hay.
4. Pasa la verificación completa (abajo). Todo en verde.
5. En la ficha, cambia **Estado** a `✅ Hecha`, marca los criterios de aceptación y añade una línea al *Registro de cambios*. **No edites otros documentos** (fases, tableros, README), salvo que la ficha lo pida.
6. Abre un PR con la plantilla. Título en formato Conventional Commits y en español, por ejemplo `feat(sim): disparo y límite de balas (T04-01)`.

## Comandos

```bash
npm ci                 # instalar dependencias (no uses npm install)
npm run typecheck      # tsc --noEmit
npm run lint           # ESLint            (a partir de T01-01)
npm run format:check   # Prettier          (a partir de T01-01)
npm test               # Vitest, una pasada
npm run build          # tsc + vite build
```

**Verificación obligatoria antes de abrir el PR:**

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

Mientras no exista T01-01, omite `lint` y `format:check`.

## Reglas de arquitectura (no se negocian)

- **`src/sim/` es determinista** ([ADR-0002](docs/decisions/0002-simulacion-determinista.md)):
  - nada de DOM, `window`, `document`, `Date`, `performance`, `setTimeout` ni `Math.random`;
  - el azar sale solo de `state.rng` (`core/rng.ts`);
  - posiciones y velocidades son **enteros** ([ADR-0008](docs/decisions/0008-velocidades-punto-fijo.md));
  - `sim/` no importa nada de `render/`, `audio/`, `input/`, `scenes/` ni `editor/`;
  - el estado (`GameState`) es JSON plano: sin clases, `Map`, `Set` ni funciones dentro.
- **La simulación habla hacia fuera con eventos** (`SimEvent`). Render y audio reaccionan a ellos; nunca al revés.
- **Los efectos visuales viven fuera de `sim/`** ([ADR-0009](docs/decisions/0009-efectos-fuera-de-sim.md)).
- **Contenido original** ([ADR-0004](docs/decisions/0004-contenido-original-procedural.md)): sprites y sonidos generados por código; no copies arte, nombres ni niveles de juegos existentes.
- El test de determinismo (`tests/sim.test.ts`) **debe seguir pasando siempre**.

## Mapa del código

```
src/
  main.ts, app.ts   arranque y servicios compartidos (App)
  core/             bucle de paso fijo (60 Hz), escenas, RNG con semilla
  sim/              ← determinista. types.ts (tipos y constantes), world.ts (createState, step, hashState),
                      map.ts, tank.ts, bullet.ts, spawner.ts, ai.ts, powerups.ts, rules.ts
  render/           layout, sprites generados por código, renderer por capas, HUD, fuente
  input/            teclado → InputCmd
  audio/            síntesis Web Audio y SimEvent → sonido
  levels/           formato de nivel, validación, niveles de la campaña, localStorage
  scenes/           título y partida
  editor/           editor de niveles
tests/              Vitest en entorno Node (sin canvas ni DOM)
docs/               plan, fases, decisiones (ADR), tareas y backlog
```

`world.step()` llama a los módulos en este orden: spawner → tanques → balas → power-ups → reglas. Los módulos pendientes ya tienen su firma definitiva y un comentario con su contrato.

## Tests

- Toda lógica nueva en `sim/`, `core/` o `levels/` lleva tests en `tests/`, con los casos que pida la ficha como mínimo.
- Usa las utilidades de `tests/helpers.ts` (`stateWith`, `cmd`, `run`, `addTank`) en lugar de duplicarlas. Están disponibles a partir de T01-03.
- El código de render y audio no se puede probar en Node. Separa su lógica (contadores, duraciones, selección) de lo que pinta o suena para poder probar la lógica.
- No borres ni debilites un test existente para que pase. Si un test existente choca con la ficha, para y comenta.

## Identidad Git (obligatorio, estricto)

- **Solo se permite commitear como `juan0810`** (`juan0810 <martinengojuanpablo@gmail.com>`).
- **Prohibido** commitear con cualquier otro usuario (por ejemplo `Juan Martinengo` / correo de Rindus/Stroeer u otros).
- Antes de commitear, verifica la identidad activa:
  ```bash
  git config user.name && git config user.email
  ```
- Si la identidad no es `juan0810`, no hagas commit: corrígela primero.
- Esta regla aplica a **todas las ramas** y a todos los commits del repositorio.

## Prohibido

- Tocar archivos que no estén en la lista de la ficha. Tampoco reformatear archivos ajenos ni hacer «mejoras de paso».
- Cambiar un ADR aceptado o la firma de `createState`, `step`, o los tipos de `sim/types.ts`, salvo que la ficha lo pida.
- Añadir, quitar o actualizar dependencias salvo que la ficha lo pida.
- Tocar `.github/` salvo que la ficha lo pida.
- Desactivar reglas de lint o usar `@ts-ignore`, `@ts-expect-error`, `any` o `eslint-disable` para hacer pasar la verificación.
- Commitear con un usuario distinto de `juan0810`.

## Estilo

- **Idioma**: documentación, comentarios y mensajes de commit o PR en **español**. Identificadores en **inglés**.
- TypeScript estricto. Comillas simples, punto y coma, 2 espacios (Prettier manda).
- Funciones pequeñas con un comentario JSDoc breve que explique el contrato, como las que ya hay.
- Tamaño de una tarea: menos de 150 líneas de código de producción (sin contar tests). Si ves que se va a pasar, para y comenta.
