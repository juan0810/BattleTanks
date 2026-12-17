import { describe, expect, it } from 'vitest';
import {
  MAX_UNDO,
  WAVE_TOTAL,
  beginStroke,
  buildWave,
  createModel,
  endStroke,
  fromLevel,
  isProtected,
  paint,
  redo,
  resetModel,
  setWaveCount,
  toLevel,
  undo,
  waveTotal,
  type EditorModel,
} from '../src/editor/model';
import {
  EDITOR_SUB,
  PALETTE_ROW_H,
  PALETTE_Y,
  PANEL_W,
  PANEL_X,
  WAVE_PANEL,
  paletteAt,
  subAt,
  waveHit,
} from '../src/editor/layout';
import { BUILTIN_LEVELS } from '../src/levels/builtin';
import { levelToTiles, validateLevel } from '../src/levels/format';
import { FIELD_X, FIELD_Y } from '../src/render/layout';
import { GRID_SUBS, Terrain, type EnemyKind } from '../src/sim/types';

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

function waveCounts(wave: readonly EnemyKind[]): Record<EnemyKind, number> {
  const counts: Record<EnemyKind, number> = { basic: 0, fast: 0, rapid: 0, armored: 0 };
  for (const kind of wave) counts[kind]++;
  return counts;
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

describe('editor oleada y nivel', () => {
  it('buildWave respeta el ejemplo exacto y es determinista', () => {
    const input = { basic: 12, fast: 4, rapid: 3, armored: 1 };
    const expected =
      'basic,basic,basic,fast,basic,rapid,basic,basic,fast,basic,basic,rapid,basic,fast,basic,basic,basic,fast,rapid,armored'.split(
        ',',
      );
    expect(buildWave(input)).toEqual(expected);
    expect(buildWave(input)).toEqual(buildWave(input));
  });

  it('buildWave reparte en partes iguales repitiendo el orden de tipos', () => {
    const expected = Array.from({ length: 5 }, () => ['basic', 'fast', 'rapid', 'armored']).flat();
    expect(buildWave({ basic: 5, fast: 5, rapid: 5, armored: 5 })).toEqual(expected);
  });

  it('buildWave con un solo tipo o con todo a cero', () => {
    expect(buildWave({ basic: 20, fast: 0, rapid: 0, armored: 0 })).toEqual(Array(20).fill('basic'));
    expect(buildWave({ basic: 0, fast: 0, rapid: 0, armored: 0 })).toEqual([]);
  });

  it('waveTotal suma los cuatro contadores', () => {
    expect(waveTotal({ basic: 12, fast: 4, rapid: 3, armored: 1 })).toBe(20);
    expect(waveTotal({ basic: 1, fast: 2, rapid: 3, armored: 4 })).toBe(10);
  });

  it('setWaveCount reparte la diferencia manteniendo la suma', () => {
    const model = createModel();
    model.wave = { basic: 12, fast: 4, rapid: 3, armored: 1 };
    expect(setWaveCount(model, 'armored', 1)).toBe(true);
    expect(model.wave).toEqual({ basic: 11, fast: 4, rapid: 3, armored: 2 });
    model.wave = { basic: 20, fast: 0, rapid: 0, armored: 0 };
    expect(setWaveCount(model, 'basic', -1)).toBe(true);
    expect(model.wave).toEqual({ basic: 19, fast: 1, rapid: 0, armored: 0 });
  });

  it('setWaveCount rechaza contadores fuera de rango y delta 0 no cambia nada', () => {
    const model = createModel();
    model.wave = { basic: 12, fast: 0, rapid: 3, armored: 5 };
    expect(setWaveCount(model, 'fast', -1)).toBe(false);
    expect(model.wave).toEqual({ basic: 12, fast: 0, rapid: 3, armored: 5 });
    model.wave = { basic: 20, fast: 0, rapid: 0, armored: 0 };
    expect(setWaveCount(model, 'basic', 1)).toBe(false);
    expect(model.wave).toEqual({ basic: 20, fast: 0, rapid: 0, armored: 0 });
    expect(setWaveCount(model, 'fast', 0)).toBe(true);
    expect(model.wave).toEqual({ basic: 20, fast: 0, rapid: 0, armored: 0 });
  });

  it('tras cualquier secuencia válida de setWaveCount la suma sigue siendo 20', () => {
    const model = createModel();
    const ops: [EnemyKind, number][] = [
      ['armored', 1],
      ['fast', 2],
      ['basic', -2],
      ['rapid', 1],
      ['armored', 1],
      ['basic', 1],
      ['fast', -1],
      ['rapid', 5],
    ];
    for (const [kind, delta] of ops) {
      expect(setWaveCount(model, kind, delta)).toBe(true);
      expect(waveTotal(model.wave)).toBe(20);
      expect(Object.values(model.wave).every((n) => n >= 0)).toBe(true);
    }
  });

  it('toLevel pone SIN NOMBRE si el nombre está vacío y valida', () => {
    const model = createModel('   ');
    const level = toLevel(model);
    expect(level.name).toBe('SIN NOMBRE');
    expect(() => validateLevel(level)).not.toThrow();
    expect(level.rows).toHaveLength(26);
    expect(level.rows.every((row) => row.length === 26)).toBe(true);
    expect(level.wave).toHaveLength(20);
  });

  it('fromLevel copia los tiles y cuenta los tipos de la oleada', () => {
    const rows = Array.from({ length: GRID_SUBS }, () => '.'.repeat(GRID_SUBS));
    rows[0] = 'B' + '.'.repeat(GRID_SUBS - 1);
    const level = validateLevel({ name: 'MINI', rows, wave: ['basic', 'fast', 'rapid'] });
    const model = fromLevel(level);
    expect(model.name).toBe('MINI');
    expect(model.wave).toEqual({ basic: 1, fast: 1, rapid: 1, armored: 0 });
    expect(model.tiles).toEqual(levelToTiles(level));
  });

  it('ida y vuelta toLevel(fromLevel(level01)) conserva nombre, filas y contadores', () => {
    const level01 = BUILTIN_LEVELS[0]!;
    const round = toLevel(fromLevel(level01));
    expect(round.name).toBe(level01.name);
    expect(round.rows).toEqual(level01.rows);
    expect(waveCounts(round.wave)).toEqual(waveCounts(level01.wave));
  });
});

describe('editor layout: subAt', () => {
  it('esquina superior izquierda y su último píxel son el sub-bloque (0, 0)', () => {
    expect(subAt(FIELD_X, FIELD_Y)).toEqual({ sx: 0, sy: 0 });
    expect(subAt(FIELD_X + EDITOR_SUB - 1, FIELD_Y + EDITOR_SUB - 1)).toEqual({ sx: 0, sy: 0 });
  });

  it('el siguiente sub-bloque empieza en +EDITOR_SUB', () => {
    expect(subAt(FIELD_X + EDITOR_SUB, FIELD_Y)).toEqual({ sx: 1, sy: 0 });
  });

  it('la esquina inferior derecha es el sub-bloque (25, 25)', () => {
    const last = GRID_SUBS * EDITOR_SUB - 1;
    expect(subAt(FIELD_X + last, FIELD_Y + last)).toEqual({ sx: 25, sy: 25 });
  });

  it('fuera del campo devuelve null', () => {
    const size = GRID_SUBS * EDITOR_SUB;
    expect(subAt(FIELD_X - 1, FIELD_Y)).toBeNull();
    expect(subAt(FIELD_X + size, FIELD_Y + 100)).toBeNull();
  });
});

describe('editor layout: paletteAt', () => {
  it('cartografía cada fila al terreno correspondiente', () => {
    expect(paletteAt(PANEL_X, PALETTE_Y)).toBe(Terrain.Empty);
    for (let i = 0; i < 6; i++) {
      expect(paletteAt(PANEL_X + PANEL_W - 1, PALETTE_Y + i * PALETTE_ROW_H)).toBe(i);
    }
  });

  it('fuera de la paleta devuelve null', () => {
    expect(paletteAt(PANEL_X, PALETTE_Y - 1)).toBeNull();
    expect(paletteAt(PANEL_X, PALETTE_Y + 6 * PALETTE_ROW_H)).toBeNull();
    expect(paletteAt(PANEL_X - 1, PALETTE_Y)).toBeNull();
    expect(paletteAt(PANEL_X + PANEL_W, PALETTE_Y)).toBeNull();
  });

  it('la frontera entre dos filas pertenece a la fila 1', () => {
    expect(paletteAt(PANEL_X, PALETTE_Y + PALETTE_ROW_H)).toBe(1);
  });
});

describe('editor layout: waveHit', () => {
  const minusX = WAVE_PANEL.x + 120;
  const plusX = WAVE_PANEL.x + 140;
  const rowY = (i: number): number => WAVE_PANEL.y + 24 + i * 14;

  it('los botones de la fila 0 son basic con delta +1 y -1', () => {
    expect(waveHit(plusX, rowY(0))).toEqual({ kind: 'basic', delta: 1 });
    expect(waveHit(minusX, rowY(0))).toEqual({ kind: 'basic', delta: -1 });
  });

  it('las filas 1, 2 y 3 devuelven fast, rapid y armored', () => {
    const kinds = ['fast', 'rapid', 'armored'];
    for (let i = 1; i <= 3; i++) {
      expect(waveHit(plusX, rowY(i))).toEqual({ kind: kinds[i - 1], delta: 1 });
      expect(waveHit(minusX, rowY(i))).toEqual({ kind: kinds[i - 1], delta: -1 });
    }
  });

  it('acepta el centro y las esquinas de cada botón', () => {
    for (const [bx, delta] of [
      [minusX, -1],
      [plusX, 1],
    ] as const) {
      const expected = { kind: 'basic', delta };
      expect(waveHit(bx, rowY(0))).toEqual(expected);
      expect(waveHit(bx + 6, rowY(0) + 6)).toEqual(expected);
      expect(waveHit(bx + 11, rowY(0) + 11)).toEqual(expected);
    }
  });

  it('un píxel entre botones o fuera del panel devuelve null', () => {
    expect(waveHit(minusX + 12, rowY(0) + 6)).toBeNull();
    expect(waveHit(WAVE_PANEL.x, WAVE_PANEL.y)).toBeNull();
    expect(waveHit(WAVE_PANEL.x + WAVE_PANEL.w, rowY(0) + 6)).toBeNull();
    expect(waveHit(plusX, rowY(4))).toBeNull();
  });
});
