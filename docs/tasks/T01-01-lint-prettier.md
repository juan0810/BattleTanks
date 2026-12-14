# T01-01 — ESLint + Prettier, con protección de `sim/`

> **Estado**: ✅ Hecha · **Fase**: [01 — Andamiaje](../phases/01-andamiaje.md) · **Tipo**: contrato · **Tamaño**: S · **Issue**: —

## Objetivo

`npm run lint` y `npm run format:check` existen y pasan, y el lint impide usar en `src/sim/` cualquier cosa que rompa el determinismo.

## Depende de

—

## Contexto mínimo

- [Fase 01 → Tareas](../phases/01-andamiaje.md#tareas): las dos tareas de lint pendientes.
- [ADR-0002](../decisions/0002-simulacion-determinista.md): qué no puede usar `sim/`.

## Archivos

**Crear o modificar**:
- `package.json`: dependencias de desarrollo y scripts.
- `package-lock.json`: lo actualiza `npm`.
- `eslint.config.js` (nuevo).
- `.prettierrc.json` (nuevo).
- `.prettierignore` (nuevo).
- Archivos de `src/` y `tests/`: **solo** los cambios que produzca `npm run format` y las correcciones mínimas que pida el lint (ver paso 6).

**No tocar**: `docs/` (salvo esta ficha), `.github/`, `tsconfig.json`, `vite.config.ts`.

## Contrato

Scripts en `package.json`:

```json
"lint": "eslint .",
"format": "prettier --write .",
"format:check": "prettier --check ."
```

Dependencias de desarrollo nuevas (solo estas): `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-config-prettier`, `globals`, `prettier`.

Dependencia modificada: `typescript` baja de `^7.0.2` a `~6.0`, porque `typescript-eslint` solo admite `typescript >=4.8.4 <6.1.0` y con TS 7 no arranca.

## Pasos

1. `npm install -D typescript@~6.0 eslint @eslint/js typescript-eslint eslint-config-prettier globals prettier`.
2. `.prettierrc.json`, que reproduce el estilo actual del código:
   ```json
   { "singleQuote": true, "semi": true, "trailingComma": "all", "printWidth": 120, "tabWidth": 2 }
   ```
3. `.prettierignore`: `dist`, `node_modules`, `coverage`, `package-lock.json`, `*.md`, `docs`.
4. `eslint.config.js` (flat config, ESM):
   - ignora `dist/`, `node_modules/` y `coverage/`;
   - aplica `@eslint/js` recommended y `typescript-eslint` recommended (sin type-checking) a `**/*.ts`;
   - `globals.browser` para `src/**` y `globals.node` para `tests/**` y `vite.config.ts`;
   - `@typescript-eslint/no-unused-vars` con `argsIgnorePattern: '^_'` y `varsIgnorePattern: '^_'`;
   - **override para `src/sim/**/*.ts`**:
     - `no-restricted-globals`: `Date`, `performance`, `window`, `document`, `localStorage`, `setTimeout`, `setInterval`, `requestAnimationFrame`, cada uno con un mensaje que cite ADR-0002;
     - `no-restricted-properties`: `Math.random`, con el mensaje «Usa state.rng (ADR-0002)»;
     - `no-restricted-imports` con los patrones `../render/*`, `../audio/*`, `../input/*`, `../scenes/*`, `../editor/*`, `../app` y `../main`;
   - `eslint-config-prettier` al final.
5. Añadir los scripts del contrato.
6. Ejecutar `npm run format` y después `npm run lint`:
   - Los cambios de formato se aceptan tal cual, en un commit aparte `style: formato con Prettier`. No cuentan para el tamaño.
   - Si el lint da errores en el código existente, corrígelos sin cambiar el comportamiento. Si para corregirlos hiciera falta cambiar más de 30 líneas, o desactivar alguna regla, **para y comenta en el issue**.
7. Comprobación manual de la regla, que no se incluye en el PR: añade `Math.random()` en `src/sim/world.ts`, comprueba que `npm run lint` falla con el mensaje de ADR-0002 y deshaz el cambio. Indícalo en la descripción del PR.

## Criterios de aceptación

- [x] `npm run lint` y `npm run format:check` terminan sin errores.
- [x] `Math.random`, `Date` o un `import` de `../render/...` dentro de `src/sim/` hacen fallar `npm run lint`.
- [x] Los mismos usos fuera de `src/sim/` (por ejemplo, `Date.now()` en `scenes/gameScene.ts`) no dan error.
- [x] `npm test` y `npm run build` siguen pasando.

## Tests obligatorios

No hay tests nuevos. La comprobación de la regla se hace a mano (paso 7).

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.

## Registro de cambios

- 2026-12-14 — Ficha creada.
- 2026-12-14 — Se baja TypeScript a `~6.0` por la incompatibilidad de `typescript-eslint` con TS 7 (decisión humana).
- 2026-12-14 — Hecha: ESLint + Prettier, con protección de `src/sim/`.
