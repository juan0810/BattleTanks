import { describe, expect, it, vi } from 'vitest';
import { buildTitleMenu } from '../src/scenes/titleMenu';

function menuWithSpies() {
  const onStart = vi.fn();
  const onEditor = vi.fn();
  const onUserLevels = vi.fn();
  const items = buildTitleMenu({ onStart, onEditor, onUserLevels });
  return { items, onStart, onEditor, onUserLevels };
}

describe('buildTitleMenu', () => {
  it('devuelve las etiquetas en el orden indicado', () => {
    const { items } = menuWithSpies();
    expect(items.map((item) => item.label)).toEqual(['1 JUGADOR', 'NIVELES PROPIOS', 'EDITOR']);
  });

  it('ejecutar 1 JUGADOR llama solo a onStart', () => {
    const { items, onStart, onEditor, onUserLevels } = menuWithSpies();
    items[0]!.action();
    expect(onStart).toHaveBeenCalledTimes(1);
    expect(onEditor).not.toHaveBeenCalled();
    expect(onUserLevels).not.toHaveBeenCalled();
  });

  it('ejecutar NIVELES PROPIOS llama solo a onUserLevels', () => {
    const { items, onStart, onEditor, onUserLevels } = menuWithSpies();
    items[1]!.action();
    expect(onUserLevels).toHaveBeenCalledTimes(1);
    expect(onStart).not.toHaveBeenCalled();
    expect(onEditor).not.toHaveBeenCalled();
  });

  it('ejecutar EDITOR llama solo a onEditor', () => {
    const { items, onStart, onEditor, onUserLevels } = menuWithSpies();
    items[2]!.action();
    expect(onEditor).toHaveBeenCalledTimes(1);
    expect(onStart).not.toHaveBeenCalled();
    expect(onUserLevels).not.toHaveBeenCalled();
  });
});
