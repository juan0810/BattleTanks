import { describe, expect, it } from 'vitest';
import { ScreenShake } from '../src/render/shake';

describe('ScreenShake', () => {
  it('sin eventos offset es cero', () => {
    const shake = new ScreenShake();
    expect(shake.offset()).toEqual({ x: 0, y: 0 });
  });

  it('baseDestroyed activa el temblor y recorre los offsets', () => {
    const shake = new ScreenShake();
    shake.handle([{ type: 'baseDestroyed' }]);

    expect(shake.offset()).toEqual({ x: 2, y: 0 });
    shake.update();
    shake.update();
    expect(shake.offset()).toEqual({ x: -2, y: 0 });
    shake.update();
    shake.update();
    expect(shake.offset()).toEqual({ x: 0, y: 2 });
    shake.update();
    shake.update();
    expect(shake.offset()).toEqual({ x: 0, y: -2 });
    shake.update();
    shake.update();
    expect(shake.offset()).toEqual({ x: 2, y: 0 });

    for (let i = 0; i < 12; i++) shake.update();
    expect(shake.offset()).toEqual({ x: 0, y: 0 });
  });

  it('powerUpTaken bomb activa; otros eventos no', () => {
    const bomb = new ScreenShake();
    bomb.handle([{ type: 'powerUpTaken', kind: 'bomb', byPlayer: 0 }]);
    expect(bomb.offset()).toEqual({ x: 2, y: 0 });

    const shake = new ScreenShake();
    shake.handle([
      { type: 'powerUpTaken', kind: 'shield', byPlayer: 0 },
      { type: 'shot', side: 'player' },
      { type: 'explosion', x: 0, y: 0, big: false },
    ]);
    expect(shake.offset()).toEqual({ x: 0, y: 0 });
  });

  it('un segundo disparador reinicia la cuenta', () => {
    const shake = new ScreenShake();
    shake.handle([{ type: 'baseDestroyed' }]);
    for (let i = 0; i < 10; i++) shake.update();
    expect(shake.offset()).not.toEqual({ x: 0, y: 0 });

    shake.handle([{ type: 'powerUpTaken', kind: 'bomb', byPlayer: 0 }]);
    expect(shake.offset()).toEqual({ x: 2, y: 0 });
    for (let i = 0; i < 19; i++) shake.update();
    expect(shake.offset()).not.toEqual({ x: 0, y: 0 });
    shake.update();
    expect(shake.offset()).toEqual({ x: 0, y: 0 });
  });

  it('tras terminar update extra no deja la cuenta negativa', () => {
    const shake = new ScreenShake();
    shake.handle([{ type: 'baseDestroyed' }]);
    for (let i = 0; i < 30; i++) shake.update();
    expect(shake.offset()).toEqual({ x: 0, y: 0 });
  });
});
