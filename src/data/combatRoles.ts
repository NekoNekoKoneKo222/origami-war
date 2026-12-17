import type { CharacterId } from '../types';
export type BattleRole='tank'|'fighter'|'assassin'|'controller'|'marksman'|'artillery'|'support'|'specialist';
export const BATTLE_ROLES:Record<CharacterId,BattleRole>={
 rei:'specialist',shigure:'tank',signal:'tank',iroha:'controller',rail:'artillery',unknown:'assassin',
 null:'fighter',mirror:'marksman',click:'specialist',programmer:'artillery',editor:'assassin',
 cattia:'assassin',animation:'fighter',musician:'support',construction:'tank',bowler:'marksman',
 chronos:'controller',aquarium:'controller',crusher:'tank',chemist:'artillery',mousetrap:'controller',
 switch:'controller',slime:'tank',card_maker:'specialist',duelist:'specialist',strider:'assassin',
 drinker:'fighter',chalk:'controller',ren:'support',lightbearer:'support',volt:'assassin',
 bug:'marksman',patch:'support',broom:'fighter',collector:'specialist',aster:'controller'
};
export const ROLE_INFO:Record<BattleRole,{name:string;en:string;hp:number;description:string}>={
 tank:{name:'タンク',en:'TANK',hp:144,description:'高耐久で前線を維持する'},
 fighter:{name:'ファイター',en:'FIGHTER',hp:134,description:'近中距離での継続戦闘'},
 assassin:{name:'アサシン',en:'ASSASSIN',hp:128,description:'機動力と短い攻撃機会を活かす'},
 controller:{name:'コントローラー',en:'CONTROLLER',hp:120,description:'範囲攻撃や妨害で戦場を制御'},
 marksman:{name:'マークスマン',en:'MARKSMAN',hp:116,description:'射程と正確な遠距離攻撃'},
 artillery:{name:'アーティラリー',en:'ARTILLERY',hp:116,description:'遠方への範囲攻撃'},
 support:{name:'サポート',en:'SUPPORT',hp:124,description:'回復・防御・補助効果'},
 specialist:{name:'スペシャリスト',en:'SPECIALIST',hp:120,description:'独自メカニクスで戦術を変える'}
};
export function battleRole(c:CharacterId){return ROLE_INFO[BATTLE_ROLES[c]];}
