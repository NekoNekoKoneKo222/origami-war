/** Original Soulverse fighters built on the owner's Phantom Vessel engine.
 * A character pack can change these profiles without touching simulation code.
 * templateId must refer to a distinct supported engine character slot.
 */
import type { CharacterId, MapId } from '../types';
export const SOUL_MODES = {
  flare: {name:'FLARE',jp:'閃光',color:0xfbbf24,description:'4秒間、敵へのHP攻撃ダメージ+10%'},
  shell: {name:'SHELL',jp:'結晶',color:0x8dd5e4,description:'4秒間、受けるHP攻撃ダメージ-18%'},
  drift: {name:'DRIFT',jp:'疾風',color:0x7ce2b3,description:'3秒間、移動速度を強化'},
  anchor: {name:'ANCHOR',jp:'重錨',color:0xeda77d,description:'近くの敵最大3人を2.5秒間25%減速'},
  mend: {name:'MEND',jp:'修復',color:0xf3a6c8,description:'自身を7、近くの味方最大3人を各9HP回復'},
  sync: {name:'SYNC',jp:'同調',color:0xb9a6ff,description:'使用済みQ・Eのクールダウンを各2秒短縮'},
  charge: {name:'CHARGE',jp:'蓄響',color:0x88bbff,description:'必殺技ゲージを12回復（最大100）'},
} as const;
export type SoulMode = keyof typeof SOUL_MODES;
export type Timeline = 'NEXUS'|'LUMEN'|'ARCHIVE'|'FRACTURE'|'CHRONAL';
export const TIMELINES: Record<Timeline,{jp:string;desc:string}> = {
 NEXUS:{jp:'交差世界',desc:'異なる次元の旅人が交差する場所。'},
 LUMEN:{jp:'黄昏の開拓世界',desc:'灯りの庭園と乾いた砂漠を越え、旅人が暮らす開拓世界。'},
 ARCHIVE:{jp:'記録世界',desc:'記憶の断片を書き換える巨大な記録庫。'},
 FRACTURE:{jp:'裂界',desc:'壊れた現実を巡り、異常を利用する者と直す者が競う。'},
 CHRONAL:{jp:'時環世界',desc:'何度も時間が巻き戻る機械の世界。'},
};
export interface SoulverseProfile {
 templateId:CharacterId; name:string; jpName:string; timeline:Timeline; mode:SoulMode;
 color:number; coat:number; story:string; line:string; reply:string;
}
export const SOULVERSE_PROFILES: readonly SoulverseProfile[] = [
 {templateId:'aster',name:'STAR DREAMER',jpName:'スタードリーマー',timeline:'NEXUS',mode:'flare',color:0xffcf82,coat:0x372949,story:'消えた星の地図を持つ旅人。星弾を分裂させ、雷と光の軌道を組み合わせる。',line:'「まだ誰も見ていない空へ行こう。」',reply:'「光の軌道を信じて。君の地図はここから始まる。」'},
 {templateId:'null',name:'EDGE',jpName:'エッジ',timeline:'NEXUS',mode:'drift',color:0xd6f0ed,coat:0x394b58,story:'世界の境目を歩く無名の剣士。攻撃と防御を切り替え、近距離で反撃の機会を待つ。',line:'「この先に何があるんだろう。」',reply:''},
 {templateId:'strider',name:'GALE',jpName:'ゲイル',timeline:'NEXUS',mode:'drift',color:0x7ce2b3,coat:0x1c4a45,story:'次元の配送人。加速する靴で戦場を駆け抜け、近距離から連撃する。',line:'「次の世界への道、見つけた！」',reply:'「道は走って確かめよう。壁には気をつけて。」'},
 {templateId:'lightbearer',name:'LUMA',jpName:'ルーマ',timeline:'LUMEN',mode:'mend',color:0xf3a6c8,coat:0x503147,story:'消えない灯りを集める案内人。光の道を描き、味方と自分の足場を守る。',line:'「迷っても、この灯りが目印になるよ。」',reply:'「誰かの帰る道を照らし続けよう。」'},
 {templateId:'collector',name:'BRASS RANGER',jpName:'ブラスレンジャー',timeline:'LUMEN',mode:'charge',color:0xf5c078,coat:0x59432e,story:'黄昏の開拓地で旅人を守る射手。金属コインを曲げ、跳ねさせ、遠距離から道を切り開く。',line:'「真っすぐだけが道じゃない。」',reply:'「角度と間合いを測ろう。弾は大事にな。」'},
 {templateId:'crusher',name:'BASALT',jpName:'バサルト',timeline:'LUMEN',mode:'shell',color:0x8dd5e4,coat:0x243d50,story:'光庭の門を守る重装の守衛。重量のある工具で敵を押し返す。',line:'「ここから先は、私の守る場所だ。」',reply:'「先に倒れるのは地面のほうさ。」'},
 {templateId:'mirror',name:'VITRA',jpName:'ヴィトラ',timeline:'ARCHIVE',mode:'shell',color:0xc4b5fd,coat:0x393152,story:'鏡に閉じ込められた風景を修復する職人。鏡像と反射で読み合う。',line:'「映ったものが、真実とは限らない。」',reply:'「なら角度を変えよう。答えは一つじゃない。」'},
 {templateId:'duelist',name:'MARGINALIA',jpName:'マージナリア',timeline:'ARCHIVE',mode:'sync',color:0xb9a6ff,coat:0x413857,story:'記録庫の余白に新しい物語を書き込むカード使い。手札の組み合わせで戦う。',line:'「まだ、このページには余白がある。」',reply:'「選んだ手札で、続きを書いていこう。」'},
 {templateId:'bug',name:'RIFT',jpName:'リフト',timeline:'FRACTURE',mode:'flare',color:0xffa0c6,coat:0x472b42,story:'裂界の壊れた道を利用する渡り人。複製と抜け道で攻撃位置を変える。',line:'「道がなければ、隙間を探せばいい。」',reply:'「出口は確認してから入ろうね。」'},
 {templateId:'patch',name:'MENDER',jpName:'メンダー',timeline:'FRACTURE',mode:'sync',color:0x85ded9,coat:0x25464a,story:'裂界を修繕する技師。不安定な能力を解除し、仲間を支援する。',line:'「壊れていても、終わりじゃない。」',reply:'「少しずつ、つながる場所を直そう。」'},
 {templateId:'chronos',name:'EPOCH',jpName:'エポック',timeline:'CHRONAL',mode:'anchor',color:0xeda77d,coat:0x503e33,story:'壊れた時計塔の管理人。時間の流れを読み、巻き戻しと停止で戦術を作る。',line:'「一秒は、意外と長いんだ。」',reply:'「その一秒をどう使うかが大事だ。」'},
 {templateId:'signal',name:'BEACON',jpName:'ビーコン',timeline:'CHRONAL',mode:'charge',color:0x88bbff,coat:0x35446a,story:'時環の交通を管制する監督官。標識と停止区域で進路を制御する。',line:'「次元の交差点でも、順番は守って。」',reply:'「了解。安全な進路を確保します。」'},
];
export const SOULVERSE_ROSTER:CharacterId[]=SOULVERSE_PROFILES.map(p=>p.templateId);
const PROFILE_INDEX=new Map(SOULVERSE_PROFILES.map(p=>[p.templateId,p]));
export function soulverseProfile(id:CharacterId){return PROFILE_INDEX.get(id);}
export const SOULVERSE_STAGES:Partial<Record<MapId,{name:string;jpName:string;desc:string}>>={
 training_grid:{name:'NEXUS ATRIUM',jpName:'交差世界の広間',desc:'五つの世界をつなぐ闘技場。'},
 desert_ruins:{name:'BRASS FRONTIER',jpName:'黄昏の開拓地',desc:'金属の弾が飛び交う砂漠の遺跡。'},
 glowing_valley:{name:'LUMEN GARDEN',jpName:'光庭',desc:'灯りを集める静かな庭園。'},
 library_hall:{name:'ECHO ARCHIVE',jpName:'残響記録庫',desc:'記憶の棚が道を隔てる記録世界。'},
 neon_rooftop:{name:'RIFT TERMINAL',jpName:'裂界端末',desc:'壊れた設備の残る次元の狭間。'},
 clockwork_station:{name:'CHRONAL DOCK',jpName:'時環停留所',desc:'時間の歯車が動く交換駅。'},
};
export const SOULVERSE_MAPS=Object.keys(SOULVERSE_STAGES) as MapId[];
export const SOUL_SHIFT_CD=18;
