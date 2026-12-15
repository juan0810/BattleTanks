import type { Tank } from '../sim/types';

export type EnemyPaletteKey = 'silver' | 'red' | 'armor4' | 'armor3' | 'armor2';

/**
 * Paleta de un enemigo en el tick `tick`:
 *  - portador (`carriesPowerUp`): 'red' durante 8 ticks y su paleta normal los 8 siguientes, (tick >> 3) % 2 === 0 → 'red';
 *  - blindado: hp 4 → 'armor4', 3 → 'armor3', 2 → 'armor2', 1 → 'silver';
 *  - resto: 'silver'.
 */
export function enemyPaletteKey(tank: Tank, tick: number): EnemyPaletteKey {
  if (tank.carriesPowerUp && ((tick >> 3) & 1) === 0) return 'red';

  if (tank.kind === 'armored') {
    if (tank.hp >= 4) return 'armor4';
    if (tank.hp === 3) return 'armor3';
    if (tank.hp === 2) return 'armor2';
  }

  return 'silver';
}
