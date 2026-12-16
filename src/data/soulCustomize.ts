import type { CharacterId, FighterState } from '../types';

// Each character has its own four named options. Only the two equipped options take effect.
export const SOUL_EFFECTS = {
  charge: 'チャージ攻撃の命中ダメージ +12%。',
  normal: '通常攻撃の命中ダメージ +8%。',
  q: 'Qスキルのクールダウン回復速度 +18%。',
  e: 'Eスキルのクールダウン回復速度 +18%。',
  ult: '必殺技ゲージ獲得量 +12%。',
  guard: '最大HPの40%以下の時、被ダメージ -10%。',
  focus: '空想解放中以外の空想力自然回復 +12%。',
  healhit: '敵に命中するとHPを3回復（3秒に1回）。',
  refill: '敵に命中すると空想力を6回復（3秒に1回）。',
  counter: '近接攻撃の被ダメージ -8%。',
  rangedguard: '非近接攻撃の被ダメージ -8%。',
  releasepower: '空想解放中の命中ダメージ +8%。',
  releaseguard: '空想解放中の被ダメージ -8%。',
  chase: '敵に命中すると移動速度バフを1.4秒獲得（6秒に1回）。',
  normalrate: '通常・チャージ攻撃間隔 -8%。',
  control: '敵に命中すると移動速度 -12%を1秒付与（4秒に1回）。',
  chalksize: '生成する図形の半径 +18%。',
  chalkaim: 'Eの自動予測照準の索敵距離を12mから14mへ拡大。',
  chalkult: '自動必殺技の図形を5個から6個に増やす（対敵ダメージ上限は維持）。',
  chalkregen: 'Eスキルのクールダウン回復速度 +18%。',
  musicbass: '通常攻撃の命中ダメージ +12%。',
  musicencore: 'FEVERの持続を6秒から8秒へ延長。',
  musictempo: '通常・チャージ攻撃間隔 -10%。',
  musicrhythm: 'リズム判定GOOD/PERFECTの必要回数を20から16へ短縮。',
  rewindheal: '巻き戻し回復量 +25%（通常最大50、長押し最大75）。',
  rewindslow: '巻き戻し後、周囲4mの敵を2秒間20%減速。',
  fastclock: 'MIDNIGHT BELLの必要時計段階を4から3へ短縮。',
  timeaccel: '時間加速中の通常・チャージ攻撃間隔 -20%。',
  shark: '解放中のサメの魚消費を4から3へ軽減。',
  waterwide: 'Eの水流幅を5mから6.5mへ拡大。',
  fishbreed: '通常時の魚の自然補充間隔を4秒から3秒へ短縮。',
  current: '自分の水流内で味方への既存加速に加え、自身の加速を強化（上限あり）。',
  trapcap: '実際の罠の設置上限 +2個（ダミーは対象外）。',
  traprange: '罠の起動判定半径 +15%。',
  trapdamage: '罠命中ダメージ +10%。',
  trapfast: 'Qスキルのクールダウン回復速度 +18%。',
  bugcopy: 'DUPLICATIONの複製弾数 +1（通常最大6・解放最大8）。',
  bugclip: 'CLIPPINGの移動距離 +2m（壁厚制限は維持）。',
  bugerror: '通常攻撃の命中ダメージ +8%。',
  bugrepair: '敵に命中するとHPを3回復（3秒に1回）。',
  patchheal: 'HOTFIXで状態異常解除に成功した対象のHPを8回復。',
  patchdebuff: 'PATCH NOTEの攻撃力低下・減速時間を3秒から4秒へ延長。',
  patchscan: 'エラー検出による修正ポイント獲得を8から10へ増加。',
  patchcd: 'Eスキルのクールダウン回復速度 +18%。',
  broomtornado: 'DUST TORNADOの範囲半径を6mから7mへ拡大。',
  broomdust: '掃除1回のゴミ獲得量を15から20へ増加。',
  broomclean: 'CLEAN UPの範囲 +1m。',
  broomenergy: '地面効果を消すと空想力を追加で4回復。',
} as const;
export type SoulEffect = keyof typeof SOUL_EFFECTS;
type Option = readonly [string, SoulEffect];
type Set4 = readonly [Option, Option, Option, Option];
export const SOUL_CUSTOMIZE: Record<CharacterId, Set4> = {
 rei:[['POWER CARTRIDGE','charge'],['QUICK LOAD','q'],['EXTRA LIFE','healhit'],['HIGH SCORE','ult']],
 shigure:[['COUNTER EDGE','charge'],['RAIN GUARD','q'],['静雨','counter'],['雨上がり','refill']],
 signal:[['RED SIGNAL','control'],['GREEN SIGNAL','e'],['SAFE CROSSING','guard'],['優先信号','ult']],
 iroha:[['濃彩','charge'],['高速着彩','q'],['色彩循環','refill'],['絵具の守護','releaseguard']],
 rail:[['特急運行','e'],['急行突破','charge'],['連結運転','chase'],['駅員の心得','guard']],
 unknown:[['異常衝撃','charge'],['不適合拡張','e'],['残存する魂','healhit'],['異質耐性','releaseguard']],
 null:[['虚無衝撃','charge'],['空想転換補助','q'],['純粋空想','focus'],['無の鎧','counter']],
 mirror:[['反射増幅','normal'],['鏡面再構築','q'],['残像の守り','rangedguard'],['鏡像循環','refill']],
 click:[['DOUBLE CLICK+','normal'],['SHORTCUT KEY','e'],['CACHE RESTORE','refill'],['READ ONLY','guard']],
 programmer:[['OVERCLOCK','normalrate'],['FAST COMPILE','q'],['MEMORY OPTIMIZE','focus'],['EXCEPTION HANDLER','rangedguard']],
 editor:[['HIGH PITCH','normalrate'],['QUICK CUT','e'],['いいね！','ult'],['予備メガネ','guard']],
 cattia:[['CAT CLAW','normal'],['ねこダッシュ','e'],['ごろごろ','healhit'],['追いかけっこ','chase']],
 animation:[['KEYFRAME','charge'],['QUICK RENDER','q'],['LOOP PLAY','focus'],['FRAME GUARD','releaseguard']],
 musician:[['重低音','musicbass'],['アンコール','musicencore'],['テンポアップ','musictempo'],['共鳴','musicrhythm']],
 construction:[['強化ハンマー','charge'],['即席建築','q'],['補強材','counter'],['再利用','refill']],
 bowler:[['POWER BALL','charge'],['QUICK FRAME','q'],['STRIKE BONUS','ult'],['LANE CONTROL','control']],
 chronos:[['SECOND CHANCE','rewindheal'],['TIME SHIFT','rewindslow'],['FAST CLOCK','fastclock'],['TIME ACCELERATION','timeaccel']],
 aquarium:[['サメ召喚強化','shark'],['高圧水流','waterwide'],['魚群繁殖','fishbreed'],['海流加速','current']],
 crusher:[['HEAVY IMPACT','charge'],['QUICK ANALYSIS','e'],['解体作業員','counter'],['部品回収','refill']],
 chemist:[['高濃度試薬','charge'],['高速反応','e'],['安全ゴーグル','rangedguard'],['触媒回収','focus']],
 mousetrap:[['予備トラップ','trapcap'],['広域センサー','traprange'],['罠威力強化','trapdamage'],['高速設置','trapfast']],
 switch:[['高速配線','q'],['連鎖回路','e'],['絶縁処理','guard'],['省電力','focus']],
 slime:[['粘着補助','control'],['粘液循環','q'],['柔らかい体','counter'],['粘液再生','healhit']],
 card_maker:[['強化カード','charge'],['QUICK CRAFT','q'],['素材回収','refill'],['創作意欲','focus']],
 duelist:[['POWER DRAW','q'],['QUICK PLAY','e'],['逆転の一枚','guard'],['デッキ循環','refill']],
 strider:[['POWER KICK','charge'],['BOOST ENGINE','e'],['追撃走行','chase'],['耐衝撃シューズ','counter']],
 drinker:[['濃縮ドリンク','charge'],['QUICK MIX','e'],['水分補給','healhit'],['残量管理','focus']],
 chalk:[['巨大図形','chalksize'],['予測チョーク','chalkaim'],['連続描画','chalkult'],['高速描画','chalkregen']],
 ren:[['信号増幅','normal'],['高速送信','e'],['通話接続','ult'],['予備電力','focus']],
 lightbearer:[['集中光','charge'],['導きの光+','e'],['光の守護','guard'],['光の循環','refill']],
 volt:[['HIGH VOLTAGE','charge'],['QUICK CHARGE','q'],['絶縁シールド','rangedguard'],['放電回収','refill']],
 bug:[['多重複製','bugcopy'],['壁抜け強化','bugclip'],['エラー増幅','bugerror'],['自動修復','bugrepair']],
 patch:[['緊急修正','patchheal'],['敵能力妨害','patchdebuff'],['自動デバッグ','patchscan'],['修正効率化','patchcd']],
 broom:[['巨大竜巻','broomtornado'],['ゴミ圧縮','broomdust'],['広域掃除','broomclean'],['エネルギー再利用','broomenergy']],
};
export const DEFAULT_SOUL_SELECTION = [0, 2] as const;
export function sanitizeSoulSelection(raw: unknown): number[] {
  const out: number[] = [];
  if (Array.isArray(raw)) for (const i of raw.slice(0, 16)) {
    if (Number.isInteger(i) && i >= 0 && i < 4 && !out.includes(i)) out.push(i);
    if (out.length === 2) break;
  }
  for (const i of [0,2,1,3]) if (out.length < 2 && !out.includes(i)) out.push(i);
  return out;
}
export function sanitizeSoulLoadouts(raw: unknown): Partial<Record<CharacterId, number[]>> {
  const out: Partial<Record<CharacterId, number[]>> = {};
  if (raw && typeof raw === 'object') for (const c of Object.keys(SOUL_CUSTOMIZE) as CharacterId[]) {
    if (Object.hasOwn(raw, c)) out[c] = sanitizeSoulSelection((raw as Record<string,unknown>)[c]);
  }
  return out;
}
export function hasSoul(f: FighterState, effect: SoulEffect): boolean {
  return (f.soulSelection ?? []).some(i => SOUL_CUSTOMIZE[f.characterId]?.[i]?.[1] === effect);
}
export const ESCAPE_WARNING = 12;
export const ESCAPE_LIMIT = 25;
export const ESCAPE_DISTANCE = 8;
export function battleScore(f: FighterState): number { return Math.max(0, f.kos - (f.escapePenalties ?? 0)); }
export function soulAttackRate(f: FighterState): number {
  return hasSoul(f,'timeaccel') && f.chronosFast>0 ? .8 : hasSoul(f,'musictempo') ? .9 : hasSoul(f,'normalrate') ? .92 : 1;
}
export function bellRequirement(f: FighterState): number { return hasSoul(f,'fastclock') ? 3 : 4; }
