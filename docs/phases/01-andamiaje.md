# Fase 01 — Andamiaje

> **Estado**: ✅ Hecho (falta lint) · **Depende de**: — · **Última revisión**: 2026-12-14

## Objetivo

Tener un proyecto que arranca, compila, se testea y muestra una pantalla, con la estructura de módulos definitiva para que cada fase posterior consista en rellenar su parte.

## Alcance

**Dentro**: Vite, TypeScript estricto, Vitest, canvas escalado por enteros, bucle de paso fijo, gestor de escenas, RNG con semilla, esqueleto de todos los módulos con su contrato documentado.

**Fuera**: cualquier mecánica de juego.

## Diseño

- **Herramientas** ([ADR-0001](../decisions/0001-stack-typescript-canvas.md)): `vite` (dev y build, `base: './'` para servir desde cualquier ruta), `vitest` (tests en Node), `tsc --noEmit` como comprobación de tipos.
- **Arranque** (`src/main.ts`): canvas de 256×224, `imageSmoothingEnabled = false`, escalado CSS por el mayor entero que cabe en la ventana; crea `App` y entra en `TitleScene`.
- **Bucle** (`core/loop.ts`): acumulador de paso fijo a 60 Hz, con un tope de 250 ms por fotograma para no entrar en espiral tras volver de una pestaña en segundo plano. Expone `alpha` para interpolar.
- **Escenas** ([ADR-0007](../decisions/0007-escenas-servicios.md)): `Scene` + `SceneManager`; servicios compartidos en `App`.
- **Azar** (`core/rng.ts`): mulberry32 con el estado en un objeto `{ s }` que vive dentro de `GameState` ([ADR-0002](../decisions/0002-simulacion-determinista.md)).
- **Esqueletos**: los módulos de `sim/` aún vacíos tienen ya su firma definitiva y `world.step()` los llama en el orden final: spawner → tanques → balas → power-ups → reglas.

## Tareas

- [x] `package.json` con los scripts `dev`, `build`, `preview`, `typecheck`, `test` y `test:watch`
- [x] `tsconfig.json` estricto, `vite.config.ts` con la configuración de Vitest, `.gitignore`
- [x] `index.html` + `main.ts` con escalado por enteros
- [x] `FixedLoop`, `SceneManager`, RNG
- [x] Esqueleto de `sim/`, `render/`, `input/`, `audio/`, `levels/`, `scenes/` y `editor/`
- [x] Tests de RNG y bucle
- [ ] ESLint (`typescript-eslint`) + Prettier, con scripts `lint` y `format`
- [ ] Regla de lint que prohíba `Math.random`, `Date` y `performance` dentro de `src/sim/` (`no-restricted-globals` / `no-restricted-properties` con override por carpeta)

## Criterios de aceptación

- `npm run dev` muestra la pantalla de título.
- `npm run build` y `npm test` terminan sin errores.
- *(Pendiente)* `npm run lint` sin errores.

## Tests

`tests/core.test.ts`: misma semilla ⇒ misma secuencia; rangos de `rngNext` y `rngInt`; el bucle ejecuta un paso por cada `stepMs`, conserva el resto y limita los saltos grandes.

## Decisiones

[ADR-0001](../decisions/0001-stack-typescript-canvas.md), [ADR-0002](../decisions/0002-simulacion-determinista.md), [ADR-0007](../decisions/0007-escenas-servicios.md)

## Preguntas abiertas

- ¿Integración continua desde ya (GitHub Actions con `typecheck`, `test` y `build`)? Propuesta: sí, en la fase 10 como mínimo; antes si se colabora con más gente.

## Registro de cambios

- 2026-12-11 — Fase implementada (commit `841abde`).
- 2026-12-14 — Documento creado. Se añade la tarea de la regla de lint para proteger el determinismo de `sim/`.
