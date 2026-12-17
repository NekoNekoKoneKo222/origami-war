import type { CharacterId, FighterState } from '../types';
import { CHARACTER_LIST } from './characters';
export type MasteryProgress = [number,number,number,number];
export type MasteryProfile = Partial<Record<CharacterId,MasteryProgress>>;
export const MASTERY_GOALS = [30,25,5,10] as const;
const LEGACY_GOALS=[2,15,300,6] as const;
export const EMPTY_MASTERY:MasteryProgress=[0,0,0,0];
export function masterySlot(_c:CharacterId):1|2{return 2;}
export function masteryQuests(c:CharacterId) {
 return c!=='aster'?[]:[
 {name:'STAR BLASTER',task:'スターショット（球・分裂弾）を敵に30回命中させる',reward:'Q長押し：3方向×4発×3波の星形弾と最後のビーム'},
 {name:'ORBIT STAR',task:'チャージ星弾を25回敵に命中させる',reward:'チャージに3個の衛星星弾（単体威力上限維持）'},
 {name:'SHOCK SLICER',task:'HP30%以下で敵を5回撃破',reward:'E長押し：剣の3連撃＋最後の突き'},
 {name:'FINAL WISH',task:'必殺技で敵を10回撃破',reward:'Rに最後の星の爆発を追加（合計基礎威力42を維持）'}
 ];
}
export function sanitizeMasteryProfile(raw:unknown):MasteryProfile{
 const out:MasteryProfile={};
 if(!raw||typeof raw!=='object')return out;
 for(const c of CHARACTER_LIST){
  const p=(raw as Record<string,unknown>)[c];if(!Array.isArray(p))continue;
  out[c]=(c==='aster'?MASTERY_GOALS:LEGACY_GOALS).map((goal,i)=>Number.isFinite(p[i])?Math.max(0,Math.min(goal,Math.floor(p[i]))):0) as MasteryProgress;
 }return out;
}
export function masteryMask(profile:MasteryProfile,c:CharacterId):number{
 if(c!=='aster')return 0;
 const p=profile[c]??EMPTY_MASTERY;
 return MASTERY_GOALS.reduce((m,goal,i)=>p[i]>=goal?m|(1<<i):m,0);
}
export function hasMastery(f:FighterState,quest:number):boolean{return f.characterId==='aster'&&!!((f.masteryMask??0)&(1<<quest));}
export function masteryCompleted(mask:number):number{return [0,1,2,3].filter(i=>mask&(1<<i)).length;}
export function recordMasteryMatch(profile:MasteryProfile,f:FighterState,mode:string,finished:boolean):MasteryProfile{
 if(f.characterId!=='aster'||!finished||mode==='sandbox')return profile;
 const m=f.masteryMatch;if(!m)return profile;
 const gain=[m.links??0,m.charges??0,m.clutch??0,m.ultKOs??0];
 const old=profile.aster??EMPTY_MASTERY;
 return {...profile,aster:MASTERY_GOALS.map((goal,i)=>Math.min(goal,old[i]+Math.max(0,Math.floor(gain[i])))) as MasteryProgress};
}
