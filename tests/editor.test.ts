import { describe, expect, it } from 'vitest';
import {
  MAX_UNDO,
  WAVE_TOTAL,
  beginStroke,
  createModel,
  endStroke,
  isProtected,
  paint,
  redo,
  resetModel,
  undo,
  type EditorModel,
} from '../src/editor/model';
import { GRID_SUBS, Terrain } from '../src/sim/types';

function tileAt(model: EditorModel, sx: number, sy: number): number {
  return model.tiles[sy * GRID_SUBS + sx] as number;
}

function bricksOf(model: EditorModel): string[] {
  const result: string[] = [];
  for (let sy = 0; sy < GRID_SUBS; sy++) {
    for (let sx = 0; sx < GRID_SUBS; sx++) {
      if (tileAt(model, sx, sy) !== Terrain.Empty) result.push(`${sx},${sy}`);
    }
  }
  return result;
}

describe('editor model', () => {
  it('createModel deja 676 sub-bloques vacíos y los valores por defecto', () => {
    const model = createModel();
    expect(model.name).toBe('NUEVO');
    expect(model.tiles).toHaveLength(GRID_SUBS * GRID_SUBS);
    expect(model.tiles).toHaveLength(676);
    expect(model.tiles.every((t) => t === Terrain.Empty)).toBe(true);
    expect(model.wave).toEqual({ basic: 20, fast: 0, rapid: 0, armored: 0 });
    expect(WAVE_TOTAL).toBe(20);
    expect(model.brush).toBe(Terrain.Brick);
    expect(model.brushSize).toBe(1);
    expect(model.mirror).toBe(false);
    expect(model.undo).toEqual([]);
    expect(model.redo).toEqual([]);
  });

  it('acepta un nombre inicial', () => {
    expect(createModel('MI NIVEL').name).toBe('MI NIVEL');
  });

  it('es JSON plano', () => {
    const model = createModel('plano');
    beginStroke(model);
    paint(model, 3, 5);
    endStroke(model);
    expect(JSON.parse(JSON.stringify(model))).toEqual(model);
  });

  it('el pincel 1 pinta solo el sub-bloque indicado', () => {
    const model = createModel();
    beginStroke(model);
    paint(model, 3, 5);
    expect(bricksOf(model)).toEqual(['3,5']);
    expect(tileAt(model, 3, 5)).toBe(Terrain.Brick);
  });

  it('el pincel 2 con (3, 5) pinta los subs (2..3, 4..5) y ninguno más', () => {
    const model = createModel();
    model.brushSize = 2;
    beginStroke(model);
    paint(model, 3, 5);
    expect(bricksOf(model).sort()).toEqual(['2,4', '2,5', '3,4', '3,5']);
  });

  it('erase pinta Empty aunque el pincel sea otro', () => {
    const model = createModel();
    model.brush = Terrain.Rock;
    beginStroke(model);
    paint(model, 3, 5);
    expect(tileAt(model, 3, 5)).toBe(Terrain.Rock);
    paint(model, 3, 5, true);
    expect(tileAt(model, 3, 5)).toBe(Terrain.Empty);
  });

  it('con espejo, pincel 1 en (3, 5) pinta también (22, 5)', () => {
    const model = createModel();
    model.mirror = true;
    beginStroke(model);
    paint(model, 3, 5);
    expect(bricksOf(model).sort()).toEqual(['22,5', '3,5']);
  });

  it('con espejo, pincel 2 en la celda 1 pinta también la celda 11', () => {
    const model = createModel();
    model.mirror = true;
    model.brushSize = 2;
    beginStroke(model);
    paint(model, 3, 5);
    expect(bricksOf(model).sort()).toEqual(['2,4', '2,5', '22,4', '22,5', '23,4', '23,5', '3,4', '3,5']);
  });

  it('no pinta en las zonas protegidas', () => {
    const protectedSubs = [
      [12, 24],
      [13, 25],
      [11, 23],
      [14, 25],
      [8, 24],
      [9, 25],
      [17, 24],
      [0, 0],
      [1, 1],
      [12, 0],
      [25, 1],
    ];
    for (const [sx, sy] of protectedSubs) {
      expect(isProtected(sx, sy)).toBe(true);
      const model = createModel();
      beginStroke(model);
      paint(model, sx, sy);
      expect(endStroke(model)).toBe(false);
      expect(model.tiles.every((t) => t === Terrain.Empty)).toBe(true);
    }
  });

  it('con pincel 2 y espejo tampoco pinta en zonas protegidas', () => {
    const cases: [number, number][] = [
      [12, 24],
      [8, 24],
      [0, 0],
      [25, 0],
    ];
    for (const [sx, sy] of cases) {
      const model = createModel();
      model.brushSize = 2;
      model.mirror = true;
      beginStroke(model);
      paint(model, sx, sy);
      expect(endStroke(model)).toBe(false);
      expect(model.tiles.every((t) => t === Terrain.Empty)).toBe(true);
    }
  });

  it('el pincel 2 pinta los subs no protegidos aunque toque una zona protegida', () => {
    const model = createModel();
    model.brushSize = 2;
    beginStroke(model);
    paint(model, 10, 22);
    expect(tileAt(model, 11, 23)).toBe(Terrain.Empty);
    expect(bricksOf(model).sort()).toEqual(['10,22', '10,23', '11,22']);
  });

  it('isProtected es false fuera del tablero y en subs libres', () => {
    expect(isProtected(-1, 0)).toBe(false);
    expect(isProtected(0, -1)).toBe(false);
    expect(isProtected(26, 0)).toBe(false);
    expect(isProtected(0, 26)).toBe(false);
    expect(isProtected(3, 5)).toBe(false);
  });

  it('fuera de rango (-1, 26) no cambia nada y no lanza', () => {
    const model = createModel();
    beginStroke(model);
    expect(() => paint(model, -1, 5)).not.toThrow();
    expect(() => paint(model, 5, -1)).not.toThrow();
    expect(() => paint(model, 26, 5)).not.toThrow();
    expect(() => paint(model, 5, 26)).not.toThrow();
    expect(endStroke(model)).toBe(false);
    expect(model.tiles.every((t) => t === Terrain.Empty)).toBe(true);
    expect(model.undo).toEqual([]);
  });

  it('paint sin beginStroke lanza Error(Falta beginStroke)', () => {
    const model = createModel();
    expect(() => paint(model, 3, 5)).toThrow('Falta beginStroke');
  });

  it('una pincelada completa deja una sola entrada en undo y undo restaura', () => {
    const model = createModel();
    beginStroke(model);
    paint(model, 2, 2);
    paint(model, 3, 2);
    paint(model, 4, 2);
    expect(endStroke(model)).toBe(true);
    expect(model.undo).toHaveLength(1);
    expect(model.redo).toEqual([]);
    expect(bricksOf(model).sort()).toEqual(['2,2', '3,2', '4,2']);

    expect(undo(model)).toBe(true);
    expect(model.tiles.every((t) => t === Terrain.Empty)).toBe(true);
    expect(undo(model)).toBe(false);
  });

  it('beginStroke sustituye una pincelada abierta', () => {
    const model = createModel();
    beginStroke(model);
    paint(model, 2, 2);
    beginStroke(model);
    paint(model, 3, 2);
    expect(endStroke(model)).toBe(true);
    expect(undo(model)).toBe(true);
    expect(bricksOf(model)).toEqual(['2,2']);
  });

  it('endStroke sin cambios devuelve false y no apila', () => {
    const model = createModel();
    beginStroke(model);
    expect(endStroke(model)).toBe(false);
    expect(model.undo).toEqual([]);
    beginStroke(model);
    paint(model, 0, 0);
    expect(endStroke(model)).toBe(false);
    expect(model.undo).toEqual([]);
  });

  it('tras 51 pinceladas con cambio, undo se queda en 50 y la primera ya no se deshace', () => {
    const model = createModel();
    for (let i = 0; i < MAX_UNDO + 1; i++) {
      const sx = i % GRID_SUBS;
      const sy = 2 + Math.floor(i / GRID_SUBS);
      beginStroke(model);
      paint(model, sx, sy);
      expect(endStroke(model)).toBe(true);
    }
    expect(model.undo).toHaveLength(MAX_UNDO);
    for (let i = 0; i < MAX_UNDO; i++) expect(undo(model)).toBe(true);
    expect(undo(model)).toBe(false);
    expect(tileAt(model, 0, 2)).toBe(Terrain.Brick);
    expect(tileAt(model, 1, 2)).toBe(Terrain.Empty);
  });

  it('undo → redo restaura y pintar después de undo vacía redo', () => {
    const model = createModel();
    beginStroke(model);
    paint(model, 3, 5);
    endStroke(model);
    expect(undo(model)).toBe(true);
    expect(tileAt(model, 3, 5)).toBe(Terrain.Empty);
    expect(redo(model)).toBe(true);
    expect(tileAt(model, 3, 5)).toBe(Terrain.Brick);
    expect(redo(model)).toBe(false);

    expect(undo(model)).toBe(true);
    expect(model.redo).toHaveLength(1);
    beginStroke(model);
    paint(model, 4, 6);
    expect(endStroke(model)).toBe(true);
    expect(model.redo).toEqual([]);
    expect(redo(model)).toBe(false);
  });

  it('resetModel vacía todo por defecto y conserva las referencias', () => {
    const model = createModel('OTRO');
    const tilesRef = model.tiles;
    const undoRef = model.undo;
    const redoRef = model.redo;
    model.brush = Terrain.Water;
    model.brushSize = 2;
    model.mirror = true;
    model.wave = { basic: 0, fast: 10, rapid: 5, armored: 5 };
    beginStroke(model);
    paint(model, 3, 5);
    endStroke(model);
    beginStroke(model);
    paint(model, 4, 6);
    endStroke(model);
    undo(model);
    expect(model.undo).toHaveLength(1);
    expect(model.redo).toHaveLength(1);

    resetModel(model);
    expect(model.name).toBe('NUEVO');
    expect(model.tiles).toBe(tilesRef);
    expect(model.tiles).toHaveLength(676);
    expect(model.tiles.every((t) => t === Terrain.Empty)).toBe(true);
    expect(model.wave).toEqual({ basic: 20, fast: 0, rapid: 0, armored: 0 });
    expect(model.brush).toBe(Terrain.Brick);
    expect(model.brushSize).toBe(1);
    expect(model.mirror).toBe(false);
    expect(model.undo).toBe(undoRef);
    expect(model.redo).toBe(redoRef);
    expect(model.undo).toEqual([]);
    expect(model.redo).toEqual([]);
    expect(undo(model)).toBe(false);
    expect(redo(model)).toBe(false);

    resetModel(model, 'NUEVO DOS');
    expect(model.name).toBe('NUEVO DOS');
  });
});
