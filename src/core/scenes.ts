/** Una pantalla del juego: título, partida, editor, etc. */
export interface Scene {
  enter?(): void;
  exit?(): void;
  /** Un paso de lógica (60 Hz). */
  update(): void;
  render(ctx: CanvasRenderingContext2D, alpha: number): void;
}

export class SceneManager {
  private current: Scene | null = null;

  change(scene: Scene): void {
    this.current?.exit?.();
    this.current = scene;
    scene.enter?.();
  }

  update(): void {
    this.current?.update();
  }

  render(ctx: CanvasRenderingContext2D, alpha: number): void {
    this.current?.render(ctx, alpha);
  }
}
