export type PaperTypeId =
  | 'normal'
  | 'thick'
  | 'washi'
  | 'newspaper'
  | 'cardboard'
  | 'foil'
  | 'waterproof'
  | 'tracing';

export interface PaperTypeSpec {
  id: PaperTypeId;
  label: string;
  desc: string;
  hpMult: number;
  weightMult: number;
  flexibility: number;
  waterResist: number;
  costMult: number;
  roughness: number;
  metalness: number;
  opacity: number;
  textureKey: 'paper_washi' | 'cardboard';
}

export const PAPER_TYPES: Record<PaperTypeId, PaperTypeSpec> = {
  normal: {
    id: 'normal',
    label: '普通紙',
    desc: '標準性能・バランス型',
    hpMult: 1.0,
    weightMult: 1.0,
    flexibility: 1.0,
    waterResist: 0.35,
    costMult: 1.0,
    roughness: 0.82,
    metalness: 0.0,
    opacity: 1.0,
    textureKey: 'paper_washi',
  },
  thick: {
    id: 'thick',
    label: '厚紙',
    desc: '高耐久・高重量',
    hpMult: 1.32,
    weightMult: 1.35,
    flexibility: 0.72,
    waterResist: 0.45,
    costMult: 1.12,
    roughness: 0.88,
    metalness: 0.0,
    opacity: 1.0,
    textureKey: 'paper_washi',
  },
  washi: {
    id: 'washi',
    label: '和紙',
    desc: '軽量・柔軟・高機動',
    hpMult: 0.92,
    weightMult: 0.76,
    flexibility: 1.3,
    waterResist: 0.4,
    costMult: 1.05,
    roughness: 0.92,
    metalness: 0.0,
    opacity: 0.96,
    textureKey: 'paper_washi',
  },
  newspaper: {
    id: 'newspaper',
    label: '新聞紙',
    desc: '低コスト・低耐久',
    hpMult: 0.76,
    weightMult: 0.82,
    flexibility: 1.15,
    waterResist: 0.15,
    costMult: 0.78,
    roughness: 0.95,
    metalness: 0.0,
    opacity: 1.0,
    textureKey: 'paper_washi',
  },
  cardboard: {
    id: 'cardboard',
    label: '段ボール',
    desc: '高耐久・低柔軟性',
    hpMult: 1.42,
    weightMult: 1.48,
    flexibility: 0.55,
    waterResist: 0.3,
    costMult: 1.15,
    roughness: 0.94,
    metalness: 0.0,
    opacity: 1.0,
    textureKey: 'cardboard',
  },
  foil: {
    id: 'foil',
    label: 'アルミホイル',
    desc: '水に強い・反射装甲',
    hpMult: 1.05,
    weightMult: 1.12,
    flexibility: 0.9,
    waterResist: 0.98,
    costMult: 1.14,
    roughness: 0.28,
    metalness: 0.72,
    opacity: 1.0,
    textureKey: 'paper_washi',
  },
  waterproof: {
    id: 'waterproof',
    label: '防水紙',
    desc: '水濡れ耐性・水上安定',
    hpMult: 1.04,
    weightMult: 1.04,
    flexibility: 0.92,
    waterResist: 0.95,
    costMult: 1.08,
    roughness: 0.48,
    metalness: 0.08,
    opacity: 1.0,
    textureKey: 'paper_washi',
  },
  tracing: {
    id: 'tracing',
    label: 'トレーシングペーパー',
    desc: '軽量・半透明',
    hpMult: 0.84,
    weightMult: 0.68,
    flexibility: 1.1,
    waterResist: 0.55,
    costMult: 0.95,
    roughness: 0.42,
    metalness: 0.0,
    opacity: 0.72,
    textureKey: 'paper_washi',
  },
};

export type FoldType =
  | 'mountain'
  | 'valley'
  | 'inside_reverse'
  | 'outside_reverse'
  | 'pleat'
  | 'cut';

export const FOLD_TYPE_LABELS: Record<FoldType, string> = {
  mountain: '山折り',
  valley: '谷折り',
  inside_reverse: '中割り折り',
  outside_reverse: '外割り折り',
  pleat: '蛇腹折り',
  cut: '切断',
};

export interface FoldOperation {
  id: string;
  /** Fold line start in sheet-local normalized coordinates [-0.5, 0.5] */
  p1: [number, number];
  /** Fold line end in sheet-local normalized coordinates [-0.5, 0.5] */
  p2: [number, number];
  foldType: FoldType;
  /** Fold angle in degrees [0, 180] */
  angle: number;
  /** Which side of the fold line rotates (+1 or -1) */
  side: 1 | -1;
  /** Mirror across X=0 automatically */
  symmetric: boolean;
  /** Registered as movable transformation hinge */
  isHinge: boolean;
  /** Angle in alternate transformed state [0, 180] */
  altAngle: number;
}

export interface OrigamiSheet {
  id: string;
  name: string;
  width: number;
  height: number;
  color: string;
  paperType: PaperTypeId;
  offset: [number, number, number];
  rotation: [number, number, number]; // Euler radians
  attachedTo?: string;
  folds: FoldOperation[];
}

export type PartCategoryId =
  | 'body'
  | 'armor'
  | 'turret'
  | 'shooter'
  | 'wheel'
  | 'caterpillar'
  | 'wing'
  | 'tailfin'
  | 'propeller'
  | 'thruster'
  | 'bombbay'
  | 'leg'
  | 'arm'
  | 'tail'
  | 'claw'
  | 'shield'
  | 'spring'
  | 'hinge'
  | 'float'
  | 'hydro'
  | 'decor'
  | 'unknown';

export const PART_LABELS: Record<PartCategoryId, string> = {
  body: '胴体',
  armor: '装甲',
  turret: '砲塔',
  shooter: '射撃パーツ',
  wheel: '車輪',
  caterpillar: 'キャタピラ',
  wing: '翼',
  tailfin: '尾翼',
  propeller: 'プロペラ',
  thruster: '飛行推進',
  bombbay: '爆弾投下',
  leg: '脚',
  arm: '腕',
  tail: '尻尾',
  claw: '爪',
  shield: '盾',
  spring: 'バネ',
  hinge: 'ヒンジ',
  float: '浮遊パーツ',
  hydro: '水上移動パーツ',
  decor: '装飾',
  unknown: '未知のパーツ',
};

export type VehicleClassId =
  | 'tank'
  | 'fighter'
  | 'bomber'
  | 'battleship'
  | 'robot'
  | 'animal'
  | 'fortress'
  | 'amphibious'
  | 'transform'
  | 'hybrid'
  | 'unknown';

export const VEHICLE_CLASS_LABELS: Record<VehicleClassId, string> = {
  tank: '戦車型',
  fighter: '戦闘機型',
  bomber: '爆撃機型',
  battleship: '戦艦型',
  robot: 'ロボット型',
  animal: '動物型',
  fortress: '要塞型',
  amphibious: '水陸両用型',
  transform: '変形型',
  hybrid: 'ハイブリッド型',
  unknown: '未知の機体',
};

export interface RecognizedPart {
  id: string;
  sheetId: string;
  category: PartCategoryId;
  role: string;
  position: [number, number, number];
  direction: [number, number, number];
  confidence: number; // 0..1
  maxHp: number;
  candidates: PartCategoryId[];
  userConfirmed?: boolean;
}

export interface VehicleStats {
  designCost: number; // <= 100
  overCost: boolean;
  maxHp: number;
  attack: number;
  defense: number;
  moveSpeed: number;
  acceleration: number;
  turnSpeed: number;
  flightPower: number;
  buoyancy: number;
  weight: number;
  stability: number;
  paperStrength: number;
  energyCost: number;
  canFly: boolean;
  canTransform: boolean;
}

export type AbilityId =
  | 'paper_shot'
  | 'cannon_shell'
  | 'rapid_dart'
  | 'melee_punch'
  | 'claw_slash'
  | 'bomb_drop'
  | 'armor_charge'
  | 'wing_dive'
  | 'shield_guard'
  | 'turbo_boost'
  | 'scrap_repair'
  | 'armor_shed'
  | 'spring_leap'
  | 'dragon_breath';

export interface AbilitySpec {
  id: AbilityId;
  label: string;
  desc: string;
  cooldown: number;
  energy: number;
  slotType: 'normal' | 'special' | 'skill';
}

export const ABILITY_SPECS: Record<AbilityId, AbilitySpec> = {
  paper_shot: {
    id: 'paper_shot',
    label: '紙弾ショット',
    desc: '標準の折り紙弾を発射',
    cooldown: 0.34,
    energy: 4,
    slotType: 'normal',
  },
  cannon_shell: {
    id: 'cannon_shell',
    label: '折り紙砲撃',
    desc: '高威力の重紙弾を発射',
    cooldown: 0.72,
    energy: 11,
    slotType: 'normal',
  },
  rapid_dart: {
    id: 'rapid_dart',
    label: '連射紙ダーツ',
    desc: '高速の紙飛行機ダーツを連射',
    cooldown: 0.2,
    energy: 3,
    slotType: 'normal',
  },
  melee_punch: {
    id: 'melee_punch',
    label: '折紙パンチ',
    desc: '近接衝撃波で吹き飛ばす',
    cooldown: 0.45,
    energy: 6,
    slotType: 'normal',
  },
  claw_slash: {
    id: 'claw_slash',
    label: 'ペーパーネイル',
    desc: '鋭い紙の爪で前方範囲斬撃',
    cooldown: 0.42,
    energy: 6,
    slotType: 'normal',
  },
  bomb_drop: {
    id: 'bomb_drop',
    label: '紙爆弾投下',
    desc: '広範囲に爆発する折り紙爆弾',
    cooldown: 2.2,
    energy: 22,
    slotType: 'special',
  },
  armor_charge: {
    id: 'armor_charge',
    label: '装甲突進',
    desc: '前方へ高速突撃し敵を弾く',
    cooldown: 3.0,
    energy: 20,
    slotType: 'special',
  },
  wing_dive: {
    id: 'wing_dive',
    label: '急降下ストライク',
    desc: '高速ダイブで貫通攻撃',
    cooldown: 2.8,
    energy: 20,
    slotType: 'special',
  },
  dragon_breath: {
    id: 'dragon_breath',
    label: '紙吹雪ブレス',
    desc: '扇状に熱い紙片ブレスを放射',
    cooldown: 2.4,
    energy: 22,
    slotType: 'special',
  },
  shield_guard: {
    id: 'shield_guard',
    label: '折紙シールド',
    desc: '3秒間ダメージを55%軽減',
    cooldown: 7.0,
    energy: 18,
    slotType: 'skill',
  },
  turbo_boost: {
    id: 'turbo_boost',
    label: '急旋回ブースト',
    desc: '2.5秒間移動と旋回を大幅強化',
    cooldown: 6.0,
    energy: 16,
    slotType: 'skill',
  },
  scrap_repair: {
    id: 'scrap_repair',
    label: '紙片応急修理',
    desc: 'HPと破損パーツを少し回復',
    cooldown: 11.0,
    energy: 28,
    slotType: 'skill',
  },
  armor_shed: {
    id: 'armor_shed',
    label: '緊急装甲パージ',
    desc: '外装を吹き飛ばし速度UP＆ノックバック',
    cooldown: 9.0,
    energy: 15,
    slotType: 'skill',
  },
  spring_leap: {
    id: 'spring_leap',
    label: 'バネ大ジャンプ',
    desc: '障害物を飛び越える高跳躍',
    cooldown: 5.0,
    energy: 14,
    slotType: 'skill',
  },
};

export interface AbilityLoadout {
  normal: AbilityId;
  special: AbilityId;
  skillQ: AbilityId;
  skillE: AbilityId;
}

export interface RecognitionReport {
  engineName: string;
  vehicleClass: VehicleClassId;
  parts: RecognizedPart[];
  stats: VehicleStats;
  warnings: string[];
  summary: string;
  foldCount: number;
  totalArea: number;
  overlapScore: number;
}

export interface OrigamiBlueprint {
  id: string;
  name: string;
  author: string;
  originalAuthor: string;
  history: string[];
  sheets: OrigamiSheet[];
  loadout: AbilityLoadout;
  partOverrides?: Record<string, PartCategoryId>;
  isStarter?: boolean;
  updatedAt: number;
}

export type CombatModeId =
  | 'duel'
  | 'team'
  | 'royale'
  | 'control'
  | 'sandbox'
  | 'cpu';

export const COMBAT_MODE_LABELS: Record<CombatModeId, { name: string; desc: string }> = {
  duel: { name: 'デュエル (1対1)', desc: '1対1の真剣勝負' },
  team: { name: 'チームバトル (4対4)', desc: '最大4対4のチーム戦' },
  royale: { name: 'ペーパーロイヤル (8人)', desc: '最後の1機になるまで戦うバトロワ' },
  control: { name: 'コントロールポイント', desc: '補給エリアを占領してポイント獲得' },
  sandbox: { name: '実験場 (ソロ)', desc: '機体の移動・変形・攻撃を自由にテスト' },
  cpu: { name: 'CPU対戦', desc: '難易度を選んでCPU機体と対戦' },
};

export type MapId =
  | 'school_desk'
  | 'paper_city'
  | 'craft_room'
  | 'water_arena'
  | 'cardboard_factory'
  | 'paper_airport';

export const MAP_LABELS: Record<MapId, { name: string; desc: string }> = {
  school_desk: { name: '学校の机', desc: '消しゴム・鉛筆・定規が並ぶ机上戦場' },
  paper_city: { name: '紙の都市', desc: '折り紙ビルと橋が連なるミニチュア都市' },
  craft_room: { name: '工作室', desc: 'カッティングマットと工作資材の工房' },
  water_arena: { name: '水上戦場', desc: '紙の海と段ボール島。防水紙が活躍' },
  cardboard_factory: { name: '段ボール工場', desc: '段ボール箱の迷路と立体通路' },
  paper_airport: { name: '折り紙空港', desc: '滑走路と上昇気流がある飛行向け戦場' },
};

export type CpuDifficulty = 'easy' | 'normal' | 'hard';

export const CPU_DIFFICULTY_LABELS: Record<CpuDifficulty, string> = {
  easy: 'かんたん',
  normal: 'ふつう',
  hard: 'つよい',
};

export interface GameSettings {
  playerName: string;
  bgmVolume: number;
  sfxVolume: number;
  muted: boolean;
  quality: 'auto' | 'high' | 'low';
}

export type ScreenId =
  | 'title'
  | 'workshop'
  | 'blueprints'
  | 'quickmatch'
  | 'room'
  | 'settings'
  | 'playing'
  | 'gameover';

export interface MatchConfig {
  mode: CombatModeId;
  map: MapId;
  difficulty: CpuDifficulty;
  durationSec: number;
  roomCode?: string;
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    mode: string;
    map: string;
    player: {
      x: number;
      y: number;
      z: number;
      hp: number;
      maxHp: number;
      transformed: boolean;
      flying: boolean;
    };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  openScreen(screen: ScreenId): void;
  startQuickBattle(mode?: CombatModeId, map?: MapId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          cb: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls(controls: Record<string, unknown> | null): void;
      };
    };
  }
}
