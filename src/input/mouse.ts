import { SCREEN_H, SCREEN_W } from '../render/layout';

export interface MouseRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface MouseState {
  /** Posición en píxeles lógicos del juego (0..SCREEN_W-1, 0..SCREEN_H-1). */
  x: number;
  y: number;
  /** Botón izquierdo pulsado. */
  left: boolean;
  /** Botón derecho pulsado. */
  right: boolean;
}

/** Convierte coordenadas de cliente (CSS) a píxeles lógicos teniendo en cuenta la escala del canvas. */
export function toLogical(
  clientX: number,
  clientY: number,
  rect: MouseRect,
  screenW = SCREEN_W,
  screenH = SCREEN_H,
): { x: number; y: number } {
  if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
  const rawX = Math.floor(((clientX - rect.left) * screenW) / rect.width);
  const rawY = Math.floor(((clientY - rect.top) * screenH) / rect.height);
  return {
    x: Math.min(screenW - 1, Math.max(0, rawX)),
    y: Math.min(screenH - 1, Math.max(0, rawY)),
  };
}

/** Estado del ratón sobre el canvas con coordenadas ya convertidas a píxeles lógicos. */
export class Mouse {
  private target: HTMLCanvasElement | null = null;
  private clientX = 0;
  private clientY = 0;
  private left = false;
  private right = false;
  private pendingLeft = false;
  private pendingRight = false;

  /** Escucha mousedown, mouseup, mousemove, mouseleave, contextmenu y blur en el canvas. */
  attach(target: HTMLCanvasElement): void {
    this.target = target;
    target.addEventListener('mousedown', (event) => {
      this.clientX = event.clientX;
      this.clientY = event.clientY;
      if (event.button === 0) {
        this.left = true;
        this.pendingLeft = true;
      } else if (event.button === 2) {
        this.right = true;
        this.pendingRight = true;
      }
    });
    target.addEventListener('mouseup', (event) => {
      if (event.button === 0) this.left = false;
      else if (event.button === 2) this.right = false;
    });
    target.addEventListener('mousemove', (event) => {
      this.clientX = event.clientX;
      this.clientY = event.clientY;
    });
    target.addEventListener('mouseleave', () => {
      this.left = false;
      this.right = false;
    });
    target.addEventListener('contextmenu', (event) => {
      event.preventDefault();
    });
    target.addEventListener('blur', () => {
      this.left = false;
      this.right = false;
    });
  }

  /** Estado del ratón para el tick actual. */
  state(): MouseState {
    const target = this.target;
    if (!target) return { x: 0, y: 0, left: this.left, right: this.right };
    const pos = toLogical(this.clientX, this.clientY, target.getBoundingClientRect());
    return { x: pos.x, y: pos.y, left: this.left, right: this.right };
  }

  /** ¿Se pulsó ese botón desde la última consulta? */
  consumeDown(button: 'left' | 'right'): boolean {
    if (button === 'left') {
      const down = this.pendingLeft;
      this.pendingLeft = false;
      return down;
    }
    const down = this.pendingRight;
    this.pendingRight = false;
    return down;
  }

  /** Descarta las pulsaciones no consumidas; llamar al final de cada tick. */
  endTick(): void {
    this.pendingLeft = false;
    this.pendingRight = false;
  }
}
