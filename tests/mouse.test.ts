import { describe, expect, it } from 'vitest';
import { toLogical } from '../src/input/mouse';

describe('ratón: coordenadas lógicas', () => {
  const bigRect = { left: 100, top: 50, width: 768, height: 672 };

  it('convierte con escala entera y offset del canvas', () => {
    expect(toLogical(100, 50, bigRect)).toEqual({ x: 0, y: 0 });
    expect(toLogical(484, 386, bigRect)).toEqual({ x: 128, y: 112 });
  });

  it('esquina inferior derecha exacta y cliente fuera recortado a los bordes', () => {
    expect(toLogical(100 + 767, 50 + 671, bigRect)).toEqual({ x: 255, y: 223 });
    expect(toLogical(100 + 900, 50 + 900, bigRect)).toEqual({ x: 255, y: 223 });
  });

  it('cliente a la izquierda o arriba del rect se recorta a (0, 0)', () => {
    expect(toLogical(50, 20, bigRect)).toEqual({ x: 0, y: 0 });
  });

  it('con width o height 0 devuelve (0, 0)', () => {
    expect(toLogical(100, 50, { left: 0, top: 0, width: 0, height: 200 })).toEqual({ x: 0, y: 0 });
    expect(toLogical(100, 50, { left: 0, top: 0, width: 200, height: 0 })).toEqual({ x: 0, y: 0 });
  });

  it('usa la escala del rect', () => {
    expect(toLogical(511, 447, { left: 0, top: 0, width: 512, height: 448 })).toEqual({ x: 255, y: 223 });
  });
});
