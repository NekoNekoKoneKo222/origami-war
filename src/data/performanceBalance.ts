import type { CharacterId } from '../types';
// Conservative first-pass tuning informed by seeded headless CPU bouts.
// Preserve skill timings and unique mechanics; damage scalar affects hostile hits only.
export const DAMAGE_TUNING: Partial<Record<CharacterId,number>>={
  iroha:.94,musician:.92,duelist:.94,chalk:.95,aquarium:.96,
  rei:1.07,construction:1.07,bug:1.08,broom:1.10,collector:1.05,
  strider:1.04,patch:1.04,rail:1.04,null:1.04,
};
export function balanceDamage(c:CharacterId):number{return DAMAGE_TUNING[c]??1;}
