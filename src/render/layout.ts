import { FIELD_PX } from '../sim/types';

/** Resolución lógica del juego; el canvas se escala por enteros. */
export const SCREEN_W = 256;
export const SCREEN_H = 224;

/** Esquina superior izquierda del campo de batalla dentro de la pantalla. */
export const FIELD_X = 8;
export const FIELD_Y = 8;

/** Panel lateral del HUD, a la derecha del campo. */
export const HUD_X = FIELD_X + FIELD_PX + 4;
