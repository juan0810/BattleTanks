# TNN-MM — Título corto

> **Estado**: ⬜ Pendiente · **Fase**: [NN — Nombre](../phases/NN-nombre.md) · **Tipo**: contrato | paralela | secuencial | final · **Tamaño**: S · **Issue**: —

## Objetivo

Una frase: qué existe o qué funciona al terminar.

## Depende de

- `TNN-MM` (fusionada en `main`), o «—».

## Contexto mínimo

Solo lo imprescindible. Enlaces a la fase, a la sección exacta del diseño y a los ADR que apliquen.

## Archivos

**Crear o modificar**:
- `ruta/archivo.ts`: qué cambia.

**No tocar**: cualquier otro archivo. En particular, `ruta/sensible.ts`.

## Contrato

Firmas y tipos exactos que hay que exponer o consumir:

```ts
export function ejemplo(state: GameState, events: SimEvent[]): void;
```

## Pasos

1. …
2. …

## Criterios de aceptación

- [ ] Comprobable y sin ambigüedad.
- [ ] …

## Tests obligatorios

`tests/archivo.test.ts`:
- caso 1;
- caso 2.

## Verificación

```bash
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
```

## Al terminar

- En esta ficha: Estado → `✅ Hecha`, marca los criterios y añade una línea al registro.
- No edites otros documentos, salvo los que se indiquen aquí.

## Registro de cambios

- AAAA-MM-DD — Ficha creada.
