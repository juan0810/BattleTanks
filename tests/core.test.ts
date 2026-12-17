import { describe, expect, it } from 'vitest';
import { FixedLoop } from '../src/core/loop';
import { createRng, rngInt, rngNext } from '../src/core/rng';
import { SceneManager, TRANSITION_HALF_TICKS } from '../src/core/scenes';

describe('rng', () => {
  it('produce la misma secuencia con la misma semilla', () => {
    const a = createRng(1234);
    const b = createRng(1234);
    const seqA = Array.from({ length: 20 }, () => rngNext(a));
    const seqB = Array.from({ length: 20 }, () => rngNext(b));
    expect(seqA).toEqual(seqB);
  });

  it('produce secuencias distintas con semillas distintas', () => {
    expect(rngNext(createRng(1))).not.toBe(rngNext(createRng(2)));
  });

  it('se mantiene dentro del rango', () => {
    const rng = createRng(99);
    for (let i = 0; i < 1000; i++) {
      const f = rngNext(rng);
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThan(1);
      const n = rngInt(rng, 4);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(4);
    }
  });
});

describe('FixedLoop', () => {
  it('ejecuta un paso por cada stepMs acumulado y conserva el resto', () => {
    let updates = 0;
    const loop = new FixedLoop(
      () => updates++,
      () => {},
      10,
    );
    expect(loop.advance(35)).toBe(3);
    expect(updates).toBe(3);
    expect(loop.alpha).toBeCloseTo(0.5);
    expect(loop.advance(5)).toBe(1);
  });

  it('limita los saltos de tiempo grandes', () => {
    let updates = 0;
    const loop = new FixedLoop(
      () => updates++,
      () => {},
      10,
    );
    loop.advance(10_000);
    expect(updates).toBe(25);
  });
});

describe('SceneManager', () => {
  function makeScene(name: string, events: string[]) {
    return {
      name,
      enters: 0,
      exits: 0,
      updates: 0,
      renders: 0,
      enter() {
        this.enters++;
        events.push(`${name}.enter`);
      },
      exit() {
        this.exits++;
        events.push(`${name}.exit`);
      },
      update() {
        this.updates++;
        events.push(`${name}.update`);
      },
      render() {
        this.renders++;
      },
    };
  }

  it('el primer change entra sin transición y update actualiza la escena', () => {
    const events: string[] = [];
    const sm = new SceneManager();
    const a = makeScene('A', events);
    expect(sm.current).toBeNull();

    sm.change(a);

    expect(sm.current).toBe(a);
    expect(a.enters).toBe(1);
    expect(a.exits).toBe(0);
    expect(events).toEqual(['A.enter']);

    sm.update();
    sm.update();
    expect(a.updates).toBe(2);
  });

  it('cambia de escena con cortinilla congelando updates y llamando exit/enter en orden', () => {
    const events: string[] = [];
    const sm = new SceneManager();
    const a = makeScene('A', events);
    const b = makeScene('B', events);
    sm.change(a);
    events.length = 0;

    sm.change(b);
    // change no llama exit/enter inmediatamente
    expect(events).toEqual([]);
    expect(sm.current).toBe(a);

    for (let i = 0; i < TRANSITION_HALF_TICKS; i++) sm.update();
    expect(a.updates).toBe(0);
    expect(b.updates).toBe(0);
    expect(a.exits).toBe(1);
    expect(b.enters).toBe(1);
    expect(sm.current).toBe(b);
    expect(events).toEqual(['A.exit', 'B.enter']);

    for (let i = 0; i < TRANSITION_HALF_TICKS; i++) sm.update();
    // 18 updates totales: transición terminada, B aún no se actualizó
    expect(b.updates).toBe(0);
    expect(a.updates).toBe(0);

    sm.update(); // 19.º
    expect(b.updates).toBe(1);
    expect(a.updates).toBe(0);
  });

  it('un change durante la transición sustituye el destino y reinicia el cierre', () => {
    const events: string[] = [];
    const sm = new SceneManager();
    const a = makeScene('A', events);
    const b = makeScene('B', events);
    const c = makeScene('C', events);
    sm.change(a);
    events.length = 0;

    sm.change(b);
    sm.update(); // avanza cierre
    sm.update();
    sm.change(c); // reinicia cierre

    // completar cierre reiniciado
    for (let i = 0; i < TRANSITION_HALF_TICKS; i++) sm.update();
    expect(a.exits).toBe(1);
    expect(c.enters).toBe(1);
    expect(b.enters).toBe(0);
    expect(b.exits).toBe(0);
    expect(sm.current).toBe(c);

    // completar apertura
    for (let i = 0; i < TRANSITION_HALF_TICKS; i++) sm.update();
    sm.update();
    expect(c.updates).toBe(1);
    expect(b.updates).toBe(0);
    expect(a.updates).toBe(0);
  });

  it('current es null antes del primer change y la escena actual después', () => {
    const sm = new SceneManager();
    const a = makeScene('A', []);
    expect(sm.current).toBeNull();
    sm.change(a);
    expect(sm.current).toBe(a);
  });

  it('dibuja cortinilla negra: crece al cerrar, cubre en el cambio y baja al abrir', () => {
    const sm = new SceneManager();
    const a = makeScene('A', []);
    const b = makeScene('B', []);
    sm.change(a);
    const rects: Array<{ x: number; y: number; w: number; h: number; fill: string }> = [];
    let fillStyle = '';
    const ctx = {
      get fillStyle() {
        return fillStyle;
      },
      set fillStyle(v: string) {
        fillStyle = v;
      },
      fillRect(x: number, y: number, w: number, h: number) {
        rects.push({ x, y, w, h, fill: fillStyle });
      },
    } as unknown as CanvasRenderingContext2D;

    sm.change(b);
    sm.update(); // cierre tick 1
    sm.render(ctx, 0);
    expect(rects.at(-1)).toEqual({ x: 0, y: 0, w: 256, h: Math.ceil((224 * 1) / 9), fill: '#000000' });

    // avanzar hasta el tick de cambio (9.º) y renderizar en apertura tick 0
    for (let i = 0; i < TRANSITION_HALF_TICKS - 1; i++) sm.update();
    rects.length = 0;
    sm.render(ctx, 0);
    // apertura tick 0 => p = 1 - 0/9 = 1, pantalla completa
    expect(rects.at(-1)).toEqual({ x: 0, y: 0, w: 256, h: 224, fill: '#000000' });

    sm.update(); // apertura tick 1
    rects.length = 0;
    sm.render(ctx, 0);
    expect(rects.at(-1)).toEqual({ x: 0, y: 0, w: 256, h: Math.ceil((224 * 8) / 9), fill: '#000000' });

    // terminar apertura
    for (let i = 0; i < TRANSITION_HALF_TICKS - 1; i++) sm.update();
    rects.length = 0;
    sm.render(ctx, 0);
    // sin transición: no dibuja rectángulo
    expect(rects).toHaveLength(0);
  });
});
