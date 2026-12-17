import { Dir, type InputCmd } from '../sim/types';

const DIR_KEYS: Record<string, Dir> = {
  ArrowUp: Dir.Up,
  KeyW: Dir.Up,
  ArrowRight: Dir.Right,
  KeyD: Dir.Right,
  ArrowDown: Dir.Down,
  KeyS: Dir.Down,
  ArrowLeft: Dir.Left,
  KeyA: Dir.Left,
};

const FIRE_KEYS = new Set(['Space', 'KeyJ']);

/**
 * ¿El evento de teclado pertenece a un campo editable o a un diálogo abierto?
 * En ese caso el teclado debe dejarlo escribir con normalidad (sin atajos del juego).
 */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (typeof Element === 'undefined' || !(target instanceof Element)) return false;
  if (target.closest('dialog[open]')) return true;
  if (target instanceof HTMLElement && target.isContentEditable) return true;
  return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT';
}

/**
 * Traduce el teclado a un InputCmd por tick.
 * Con varias direcciones pulsadas manda la última (no hay diagonales).
 */
export class Keyboard {
  private readonly heldDirs: Dir[] = [];
  private fireHeld = false;
  private readonly justPressed = new Set<string>();
  private readonly shortcuts = new Set<string>();

  attach(target: Window): void {
    target.addEventListener('keydown', (e) => {
      if (isTypingTarget(e.target)) return;
      if (e.code in DIR_KEYS || FIRE_KEYS.has(e.code)) e.preventDefault();
      if (e.repeat) return;
      if (e.ctrlKey || e.metaKey) {
        this.shortcuts.add(e.code);
        return;
      }
      this.justPressed.add(e.code);
      const dir = DIR_KEYS[e.code];
      if (dir !== undefined && !this.heldDirs.includes(dir)) this.heldDirs.push(dir);
      if (FIRE_KEYS.has(e.code)) this.fireHeld = true;
    });
    target.addEventListener('keyup', (e) => {
      const dir = DIR_KEYS[e.code];
      if (dir !== undefined) {
        const i = this.heldDirs.indexOf(dir);
        if (i >= 0) this.heldDirs.splice(i, 1);
      }
      if (FIRE_KEYS.has(e.code)) this.fireHeld = false;
    });
    target.addEventListener('blur', () => {
      this.heldDirs.length = 0;
      this.fireHeld = false;
    });
  }

  /** Entrada de juego para el tick actual. */
  sample(): InputCmd {
    return { dir: this.heldDirs[this.heldDirs.length - 1] ?? null, fire: this.fireHeld };
  }

  /** ¿Se pulsó esta tecla desde la última consulta? (para menús) */
  consume(code: string): boolean {
    return this.justPressed.delete(code);
  }

  /** ¿Se pulsó Ctrl/Cmd + `code` desde la última consulta? */
  consumeShortcut(code: string): boolean {
    return this.shortcuts.delete(code);
  }

  /** Descarta las pulsaciones no consumidas; llamar al final de cada tick. */
  endTick(): void {
    this.justPressed.clear();
    this.shortcuts.clear();
  }
}
