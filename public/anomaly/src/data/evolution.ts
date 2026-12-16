import type { FusionId, MiniEventId, SupportId } from '../types';

export interface FusionDef {
  id: FusionId;
  code: string;
  name: string;
  formula: string;
  hint: string;
  effectDesc: string;
}

export const FUSIONS: FusionDef[] = [
  {
    id: 'FUSION_DICE_WATER',
    code: 'FS-01',
    name: 'お風呂の温度は1D100度',
    formula: '覚醒・運命のサイコロ [E] × 水たまり',
    hint: '覚醒した「運命のサイコロ」の投擲を、水系異常物品が生み出した水たまりへ命中させる。',
    effectDesc: '接触時に融合用1D100抽選が発生。出目100で異常な浴槽が出現し、触れることで隠し異常物品「A-X07 お風呂の温度は1D100度」を永久解放する。',
  },
  {
    id: 'FUSION_MIRROR_MIRROR',
    code: 'FS-02',
    name: '無限鏡面共鳴',
    formula: '逆反射鏡 × 逆反射鏡',
    hint: '反射壁を展開した戦闘員同士の間で飛び道具を連続反射させる。',
    effectDesc: '飛び道具の反射連鎖上限が最大30回まで拡張され、反射ごとに威力と弾速が増幅。30回到達時に過熱臨界爆発を起こす。',
  },
  {
    id: 'FUSION_KNIFE_GRAVITY',
    code: 'FS-03',
    name: '重力星弾',
    formula: '咆哮のナイフ × 重力の石',
    hint: '咆哮のナイフの星弾を重力の石の異常フィールドへ通過させる。',
    effectDesc: '星弾が重力エネルギーを纏って加速・大型化し、威力とノックバックが1.5倍に強化される。',
  },
  {
    id: 'FUSION_FRIDGE_WATER',
    code: 'FS-04',
    name: '極氷結フィールド',
    formula: '歩く冷蔵庫 × 水たまり',
    hint: '水たまりが存在する地点で「歩く冷蔵庫」の周囲全面凍結を発動する。',
    effectDesc: '水たまりを瞬間凍結して超広域の極氷結フィールドへ変化させ、範囲内の敵へ強力な60%鈍足を付与する。',
  },
  {
    id: 'FUSION_EDIT_CLAY',
    code: 'FS-05',
    name: '幾何学クローン増殖',
    formula: '世界を描くチョーク × 分裂する粘土',
    hint: 'チョークで生成した空中足場の上で「分裂する粘土」の分身を生成・移動させる。',
    effectDesc: '足場の描画データと粘土が融合し、追加の小型自律クローンを自動複製する（同一所有者の上限3体まで）。',
  },
  {
    id: 'FUSION_UMBRELLA_WIND',
    code: 'FS-06',
    name: '成層圏グライド',
    formula: '透明な傘 × 風・音波系異常',
    hint: '「透明な傘」展開中に騒がしいラジオの音波または無重力上昇気流を受ける。',
    effectDesc: '吹き飛ばしを上昇気流へと変換し、高空への急上昇ブーストと一時的な移動速度上昇を獲得する。',
  },
  {
    id: 'FUSION_DOOR_RADIO',
    code: 'FS-07',
    name: '共鳴空間砲',
    formula: '行き先のない扉 × 騒がしいラジオ',
    hint: '「行き先のない扉」のポータル付近で「騒がしいラジオ」の音波衝撃を発動する。',
    effectDesc: '音波衝撃が空間扉を通じて接続先の出口ポータルからも同時に放射され、遠隔地点の敵を一斉に吹き飛ばす。',
  },
];

export const FUSION_MAP: Record<FusionId, FusionDef> = Object.fromEntries(
  FUSIONS.map((f) => [f.id, f])
) as Record<FusionId, FusionDef>;

export interface SupportDef {
  id: SupportId;
  code: string;
  name: string;
  desc: string;
  detail: string;
}

export const SUPPORT_ITEMS: SupportDef[] = [
  {
    id: 'NONE',
    code: 'SUP-00',
    name: '未装備',
    desc: '補助異常物品を装備しません。',
    detail: '標準装備構成。',
  },
  {
    id: 'SUP_PARACHUTE',
    code: 'SUP-01',
    name: '非常用パラシュート',
    desc: '場外落下時に自動展開し、落下速度を抑えて上昇復帰を補助する。',
    detail: '高度Y=-2.5以下で自動起動 / 上昇リフト付与 / クールタイム25秒。',
  },
  {
    id: 'SUP_SAFETY',
    code: 'SUP-02',
    name: '安全装置',
    desc: 'HPが0になる致死ダメージを1度だけHP1で耐え抜く。',
    detail: '発動時0.8秒無敵を付与 / 場外落下には無効 / クールタイム30秒。',
  },
  {
    id: 'SUP_BATTERY',
    code: 'SUP-03',
    name: '予備バッテリー',
    desc: 'Q・E異常能力のクールタイムを常時12%短縮する。',
    detail: '全異常物品の能力回転率を向上。',
  },
  {
    id: 'SUP_DETECTOR',
    code: 'SUP-04',
    name: '異常探知機',
    desc: '賞金首・ミニイベント目標・隠し空間の方角と距離をHUDに表示する。',
    detail: '索敵およびイベント回収に特化した解析装置。',
  },
  {
    id: 'SUP_BOOTS',
    code: 'SUP-05',
    name: '衝撃吸収靴',
    desc: '受けるノックバックを12%軽減し、受け身の受付時間を0.30秒へ延長する。',
    detail: '場外耐性と受け身安定性を高める標準防護靴。',
  },
  {
    id: 'SUP_LENS',
    code: 'SUP-06',
    name: '研究用レンズ',
    desc: '敵の異常耐性段階を可視化し、異常物品マスタリー経験値を+25%増加させる。',
    detail: '戦闘データ収集とマスタリー育成に最適。',
  },
];

export const SUPPORT_MAP: Record<SupportId, SupportDef> = Object.fromEntries(
  SUPPORT_ITEMS.map((s) => [s.id, s])
) as Record<SupportId, SupportDef>;

export interface MiniEventDef {
  id: MiniEventId;
  code: string;
  name: string;
  desc: string;
  duration: number;
}

export const MINI_EVENTS: MiniEventDef[] = [
  {
    id: 'ANOMALY_DROP',
    code: 'EVT-01',
    name: '異常物品落下',
    desc: '戦場に収容ポッドが落下。回収した戦闘員にHP回復と一時強化を付与。',
    duration: 20,
  },
  {
    id: 'CRYSTAL_RACE',
    code: 'EVT-02',
    name: '異常結晶争奪',
    desc: '戦場に3つの異常結晶が出現。確保すると大量のマスタリーXPと回復を獲得。',
    duration: 24,
  },
  {
    id: 'EMERGENCY_BOSS',
    code: 'EVT-03',
    name: '緊急ボス戦',
    desc: '暴走収容個体「ALPHA-BREACH」が出現。撃破で高報酬を獲得。',
    duration: 26,
  },
  {
    id: 'ANOMALY_SPACE',
    code: 'EVT-04',
    name: '異常空間発見',
    desc: '戦場上空に異常観測ノードが出現。接触で研究ボーナスを獲得。',
    duration: 22,
  },
  {
    id: 'RESEARCH_TARGET',
    code: 'EVT-05',
    name: '研究対象指定',
    desc: '特定の戦闘員が研究対象に指定。撃破すると特別研究データを獲得。',
    duration: 22,
  },
];

export interface BountyTier {
  minStreak: number;
  rank: string;
  multiplier: number;
  colorHex: string;
  colorInt: number;
}

export const BOUNTY_RANKS: BountyTier[] = [
  { minStreak: 50, rank: '終焉指定対象', multiplier: 5.0, colorHex: '#ff0055', colorInt: 0xff0055 },
  { minStreak: 30, rank: '災害級個体', multiplier: 4.0, colorHex: '#ff3b30', colorInt: 0xff3b30 },
  { minStreak: 20, rank: '収容優先目標', multiplier: 3.0, colorHex: '#ff9500', colorInt: 0xff9500 },
  { minStreak: 10, rank: '異常追跡対象', multiplier: 2.0, colorHex: '#ffd60a', colorInt: 0xffd60a },
  { minStreak: 5, rank: '危険被験体', multiplier: 1.5, colorHex: '#c084fc', colorInt: 0xc084fc },
];

export function getBountyTier(streak: number): BountyTier | null {
  for (const t of BOUNTY_RANKS) {
    if (streak >= t.minStreak) return t;
  }
  return null;
}

export interface MasteryMilestone {
  level: number;
  rewardName: string;
  rewardType: string;
}

export const MASTERY_MILESTONES: MasteryMilestone[] = [
  { level: 10, rewardName: '基礎解析バッジ', rewardType: 'バッジ' },
  { level: 25, rewardName: '収容熟練者', rewardType: '称号' },
  { level: 50, rewardName: '適合者エフェクト枠', rewardType: '装飾' },
  { level: 75, rewardName: '臨界解析官', rewardType: '称号' },
  { level: 100, rewardName: '極限マスタリー紋章', rewardType: '紋章' },
];

// Mastery Lv1..100 (zero stat buffs, pure progression)
export function getMasteryLevel(xp: number): { level: number; currentXp: number; nextXp: number } {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  let level = 1;
  let remaining = safeXp;
  while (level < 100) {
    const req = 40 + (level - 1) * 18;
    if (remaining < req) {
      return { level, currentXp: remaining, nextXp: req };
    }
    remaining -= req;
    level++;
  }
  return { level: 100, currentXp: 0, nextXp: 1 };
}

export function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
