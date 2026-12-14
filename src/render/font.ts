/**
 * Texto en pantalla.
 * PENDIENTE (fase 6): sustituir por una fuente bitmap propia de 8×8;
 * de momento se usa la fuente monoespaciada del navegador.
 */
export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color = '#ffffff',
  align: CanvasTextAlign = 'left',
): void {
  ctx.font = '8px monospace';
  ctx.textBaseline = 'top';
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
