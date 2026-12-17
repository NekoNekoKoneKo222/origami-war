import type { CharacterId } from '../types';
// Conservative first-pass tuning informed by seeded headless CPU bouts.
// Preserve skill timings and unique mechanics; damage scalar affects hostile hits only.
export const DAMAGE_TUNING: Partial<Record<CharacterId,number>>={
  iroha:.91,musician:.87,duelist:.94,chalk:.92,aquarium:.96,editor:.91,card_maker:.94,
  rei:1.12,construction:1.07,bug:1.12,broom:1.18,collector:1.12,programmer:1.07,mirror:1.06,
  strider:1.04,patch:1.10,rail:1.08,null:1.07,volt:1.04,
};
export function balanceDamage(c:CharacterId):number{return DAMAGE_TUNING[c]??1;}
