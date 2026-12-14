import type { GameState, PowerUpKind, SimEvent } from './types';

export const POWER_UP_KINDS: readonly PowerUpKind[] = ['shield', 'weapon', 'freeze', 'fortify', 'bomb', 'life'];

/**
 * PENDIENTE (fase 7): caducidad y recogida de power-ups.
 * Efectos:
 *  - shield:  escudo temporal para el tanque que lo recoge;
 *  - weapon:  +1 nivel de arma (hasta MAX_WEAPON_LEVEL; el máximo rompe roca);
 *  - freeze:  `freezeTicks` > 0, los enemigos no se mueven ni disparan;
 *  - fortify: `fortifyBase(map, Rock)` durante `fortifyTicks`, luego vuelve a ladrillo;
 *  - bomb:    destruye todos los enemigos en el campo;
 *  - life:    +1 vida.
 */
export function updatePowerUps(_state: GameState, _events: SimEvent[]): void {
  // Sin implementar todavía.
}
