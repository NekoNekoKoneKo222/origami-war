import type {
  FloorColor,
  PartyPartPlacement,
  PartyPartSlot,
  PartyPartType,
  StageCheckpoint,
  StageCoin,
  StageCrate,
  StageGoal,
  StageId,
  StageLadder,
  StageLaser,
  StagePlatform,
  StageSaw,
  StageSpike,
  StageSwitch,
  StageTrampoline,
  StageWarp,
} from '../types';

export const WORLD_WIDTH = 1600;
export const WORLD_HEIGHT = 900;

export const COLOR_PALETTE: Record<
  FloorColor,
  { fill: number; border: number; label: string; css: string }
> = {
  red: { fill: 0xff4d5a, border: 0x991b1b, label: '赤', css: '#ff4d5a' },
  blue: { fill: 0x3b82f6, border: 0x1d4ed8, label: '青', css: '#3b82f6' },
  yellow: { fill: 0xfacc15, border: 0xa16207, label: '黄', css: '#facc15' },
  green: { fill: 0x22c55e, border: 0x15803d, label: '緑', css: '#22c55e' },
  purple: { fill: 0xa855f7, border: 0x6b21a8, label: '紫', css: '#a855f7' },
  white: { fill: 0xffffff, border: 0x64748b, label: '白', css: '#ffffff' },
  black: { fill: 0x334155, border: 0x0f172a, label: '黒', css: '#334155' },
  neutral: { fill: 0x84cc16, border: 0x3f6212, label: '標準', css: '#84cc16' },
};

export interface StageCatalogEntry {
  id: StageId;
  name: string;
  subtitle: string;
  badgeColor: string;
}

export const STAGE_CATALOG: StageCatalogEntry[] = [
  {
    id: 'sky_athletic',
    name: 'スカイ・アスレチック',
    subtitle: '王道3ルート！バネ・コンベア・壁キック満載',
    badgeColor: '#38bdf8',
  },
  {
    id: 'gear_castle',
    name: 'クルクル・タワー',
    subtitle: '回転バー＆エレベーターが多い空中コース',
    badgeColor: '#f59e0b',
  },
  {
    id: 'panic_circuit',
    name: 'ツルツル・サーキット',
    subtitle: '氷の床・点滅ブロック・ワープでスピード勝負',
    badgeColor: '#ec4899',
  },
];

export interface PartyPartMeta {
  type: PartyPartType;
  icon: string;
  name: string;
  desc: string;
  tag: 'トラップ' | 'ギミック' | 'アシスト';
}

export const PARTY_PART_CATALOG: PartyPartMeta[] = [
  {
    type: 'saw',
    icon: '⚙️',
    name: '回転ノコギリ',
    desc: '往復する歯車カッターを配置！当たるとチェックポイントへ',
    tag: 'トラップ',
  },
  {
    type: 'trampoline',
    icon: '🟠',
    name: 'ハイパースプリング',
    desc: '大跳躍できるバネ台を設置！上段ルートへの近道に',
    tag: 'アシスト',
  },
  {
    type: 'conveyor',
    icon: '⏩',
    name: 'ターボコンベア',
    desc: '高速ベルトコンベアを設置！一気に加速できる',
    tag: 'ギミック',
  },
  {
    type: 'ice_bridge',
    icon: '❄️',
    name: '氷のスライダー',
    desc: 'ツルツル滑る氷の足場を設置！勢いよく飛び出せる',
    tag: 'ギミック',
  },
  {
    type: 'disappearing',
    icon: '✨',
    name: '点滅ブロック',
    desc: '一定周期で消えるスリル満点の足場を追加',
    tag: 'ギミック',
  },
  {
    type: 'crate',
    icon: '📦',
    name: 'お助け木箱',
    desc: '押して動かせる木箱を投下！足場にも妨害にも使える',
    tag: 'アシスト',
  },
  {
    type: 'laser',
    icon: '⚡',
    name: 'パルスレーザー',
    desc: '周期的に照射される高圧ビームトラップを設置',
    tag: 'トラップ',
  },
  {
    type: 'warp',
    icon: '🌀',
    name: 'ワープポータル',
    desc: '上段ルートへ一気に飛べる秘密ワープを設置',
    tag: 'アシスト',
  },
];

export const PARTY_SLOTS: PartyPartSlot[] = [
  { id: 'slot_low_1', label: '下段・前半', x: 470, y: 715, route: 'lower' },
  { id: 'slot_low_2', label: '下段・後半', x: 1030, y: 675, route: 'lower' },
  { id: 'slot_mid_1', label: '中段・前半', x: 410, y: 530, route: 'mid' },
  { id: 'slot_mid_2', label: '中段・後半', x: 1040, y: 470, route: 'mid' },
  { id: 'slot_up_1', label: '上段・前半', x: 475, y: 315, route: 'upper' },
  { id: 'slot_up_2', label: '上段・後半', x: 1015, y: 265, route: 'upper' },
];

export function generateRandomPartyPlacements(count = 3): PartyPartPlacement[] {
  const shuffledSlots = [...PARTY_SLOTS].sort(() => Math.random() - 0.5).slice(0, count);
  const partPool: PartyPartType[] = [
    'saw',
    'trampoline',
    'conveyor',
    'ice_bridge',
    'disappearing',
    'crate',
    'warp',
  ];
  const shuffledParts = [...partPool].sort(() => Math.random() - 0.5);
  return shuffledSlots.map((slot, idx) => ({
    slotId: slot.id,
    partType: shuffledParts[idx % shuffledParts.length],
    placedBy: 'コース変化',
  }));
}

export interface StageBlueprint {
  isLobby?: boolean;
  startSpawn: { x: number; y: number };
  platforms: StagePlatform[];
  trampolines: StageTrampoline[];
  spikes: StageSpike[];
  saws: StageSaw[];
  lasers: StageLaser[];
  ladders: StageLadder[];
  coins: StageCoin[];
  warps: StageWarp[];
  switches: StageSwitch[];
  crates: StageCrate[];
  checkpoints: StageCheckpoint[];
  goal: StageGoal;
}

function plat(
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  color: FloorColor,
  kind: StagePlatform['kind'] = 'static',
  extra: Partial<StagePlatform> = {}
): StagePlatform {
  return {
    id,
    x,
    y,
    w,
    h,
    color,
    kind,
    currX: x,
    currY: y,
    prevX: x,
    prevY: y,
    angle: 0,
    active: true,
    fallState: 'idle',
    fallTimer: 0,
    ...extra,
  };
}

/**
 * Playable 2D Side-Scrolling Pop Cartoon Lobby:
 * - Left: RULE MAKER building (shows rule progress X / 10)
 * - Center: PRACTICE AREA (colored platforms, trampoline, moving platform, wall-kick wall, dash lane)
 * - Right: START gate (host triggers match start)
 * - Bottom: Full grass/earth ground with "THERE ARE NO RULES."
 */
export function createLobbyBlueprint(): StageBlueprint {
  const platforms: StagePlatform[] = [
    // Full-width grass/earth ground so players never fall out in lobby
    plat('lobby_ground', 0, 775, WORLD_WIDTH, 125, 'neutral', 'static'),

    // === PRACTICE AREA (Center: x 360..1240) ===
    // Dash lane conveyor on the ground
    plat('lobby_dash_lane', 400, 750, 210, 25, 'yellow', 'conveyor', {
      conveyorSpeed: 175,
    }),
    // Colorful practice platforms
    plat('lobby_plat_blue', 410, 625, 145, 26, 'blue', 'static'),
    plat('lobby_plat_red', 610, 565, 145, 26, 'red', 'static'),
    plat('lobby_moving_h', 815, 505, 130, 24, 'green', 'moving', {
      moveAxis: 'x',
      moveRange: 75,
      moveSpeed: 1.5,
      phase: 0,
    }),
    plat('lobby_plat_purple', 540, 420, 150, 26, 'purple', 'static'),
    plat('lobby_plat_white', 980, 620, 140, 26, 'white', 'ice'),
    // Wall-kick practice tower
    plat('lobby_wall_left', 1100, 410, 26, 200, 'yellow', 'static'),
    plat('lobby_wall_right', 1225, 360, 26, 250, 'blue', 'static'),
    plat('lobby_wall_top', 1100, 340, 150, 24, 'green', 'static'),
  ];

  const trampolines: StageTrampoline[] = [
    { id: 'lobby_tramp_1', x: 660, y: 745, w: 54, h: 30, power: 780, bounceAnim: 0 },
    { id: 'lobby_tramp_2', x: 1152, y: 745, w: 54, h: 30, power: 740, bounceAnim: 0 },
  ];

  const ladders: StageLadder[] = [
    { id: 'lobby_ladder', x: 455, y: 625, w: 36, h: 150 },
  ];

  const crates: StageCrate[] = [
    {
      id: 'lobby_crate',
      x: 845,
      y: 735,
      w: 40,
      h: 40,
      vx: 0,
      vy: 0,
      spawnX: 845,
      spawnY: 735,
    },
  ];

  return {
    isLobby: true,
    startSpawn: { x: 480, y: 720 },
    platforms,
    trampolines,
    spikes: [],
    saws: [],
    lasers: [],
    ladders,
    coins: [],
    warps: [],
    switches: [],
    crates,
    checkpoints: [],
    goal: { x: 1385, y: 615, w: 120, h: 160 }, // START gate zone on the right!
  };
}

/**
 * Multi-route 1600x900 bright cartoon athletic stages (3 selectable stages!).
 * Easy and fun to clear normally, but thrilling once 10 hidden rules are active!
 */
export function createStageBlueprint(
  stageId: StageId = 'sky_athletic',
  partyPlacements: PartyPartPlacement[] = []
): StageBlueprint {
  const isGear = stageId === 'gear_castle';
  const isPanic = stageId === 'panic_circuit';

  const platforms: StagePlatform[] = [
    // === START DECK ===
    plat('start_deck', 18, 792, 224, 44, 'neutral', 'static'),

    // === LOWER ROUTE ===
    plat('low_blue_1', 270, 784, 130, 26, 'blue', isPanic ? 'ice' : 'static'),
    plat('low_red_1', 428, 768, 124, 26, 'red', isGear ? 'moving' : 'static', isGear ? { moveAxis: 'y', moveRange: 34, moveSpeed: 1.5, phase: 0.2 } : {}),
    plat('low_conveyor', 580, 756, 162, 26, 'yellow', 'conveyor', {
      conveyorSpeed: isPanic ? 210 : 155,
    }),
    plat('low_green_1', 770, 742, 134, 26, 'green', 'static'),
    plat('low_falling_1', 936, 732, 114, 24, 'purple', 'falling'),
    plat('low_ice_1', 1078, 718, 160, 26, 'white', 'ice'),
    plat('low_black_1', 1266, 704, 130, 26, 'black', 'conveyor', {
      conveyorSpeed: -115,
    }),
    plat('low_end_deck', 1420, 680, 160, 32, 'neutral', 'static'),

    // === MID ROUTE ===
    plat('mid_green_1', 178, 622, 138, 26, 'green', 'static'),
    plat('mid_yellow_1', 348, 592, 126, 26, 'yellow', isGear ? 'rotating' : 'static', isGear ? { moveSpeed: 1.3 } : {}),
    plat('mid_moving_h', 525, 558, 124, 24, 'blue', 'moving', {
      moveAxis: 'x',
      moveRange: isGear ? 102 : 88,
      moveSpeed: isGear ? 1.85 : 1.65,
      phase: 0,
    }),
    plat('mid_white_hub', 725, 545, 200, 28, 'white', 'static'),
    plat('mid_disappear_1', 960, 534, 110, 24, 'red', 'disappearing', {
      phase: 0,
    }),
    plat('mid_rotating_1', 1098, 514, 138, 22, 'purple', 'rotating', {
      moveSpeed: isGear ? 1.75 : 1.45,
    }),
    plat('mid_black_2', 1262, 495, 130, 26, 'black', 'static'),
    // Wall-kick chimney up to Goal Deck
    plat('mid_wall_jump_left', 1412, 395, 26, 195, 'neutral', 'static'),
    plat('mid_wall_jump_right', 1546, 340, 26, 265, 'neutral', 'static'),

    // === UPPER ROUTE ===
    plat('up_purple_1', 60, 442, 146, 26, 'purple', 'static'),
    plat('up_white_1', 238, 408, 134, 26, 'white', isPanic ? 'ice' : 'static'),
    plat('up_blue_2', 406, 382, 132, 26, 'blue', isPanic ? 'disappearing' : 'static', isPanic ? { phase: 1.1 } : {}),
    plat('up_disappear_2', 575, 362, 112, 24, 'yellow', 'disappearing', {
      phase: 2.1,
    }),
    plat('up_green_hub', 718, 344, 175, 26, 'green', 'static'),
    plat('up_red_2', 930, 326, 122, 26, 'red', isGear ? 'rotating' : 'static', isGear ? { moveSpeed: 1.4 } : {}),
    plat('up_moving_v', 1086, 320, 115, 24, 'yellow', 'moving', {
      moveAxis: 'y',
      moveRange: 64,
      moveSpeed: 1.75,
      phase: 1.1,
    }),
    plat('up_ice_2', 1230, 282, 142, 26, 'white', 'ice'),

    // === ONE-WAY BARRIER ===
    plat('one_way_upper', 912, 228, 20, 102, 'blue', 'one_way_wall', {
      oneWayDir: 1,
    }),

    // === SWITCH-CONTROLLED BLAST DOOR ===
    plat('door_shortcut', 1244, 382, 24, 113, 'red', 'door', {
      doorId: 'door_A',
    }),

    // === GOAL DECK (Top-Right) ===
    plat('goal_deck', 1392, 228, 190, 34, 'neutral', 'static'),
  ];

  const trampolines: StageTrampoline[] = [
    { id: 'tramp_start', x: 180, y: 762, w: 50, h: 30, power: 770, bounceAnim: 0 },
    { id: 'tramp_mid', x: 874, y: 515, w: 46, h: 30, power: 730, bounceAnim: 0 },
    { id: 'tramp_low_end', x: 1472, y: 650, w: 52, h: 30, power: 830, bounceAnim: 0 },
  ];

  const spikes: StageSpike[] = [
    { id: 'spike_1', x: 392, y: 858, w: 62, h: 24 },
    { id: 'spike_2', x: 745, y: 858, w: 68, h: 24 },
    { id: 'spike_3', x: 1030, y: 858, w: 68, h: 24 },
    { id: 'spike_4', x: 1380, y: 858, w: 56, h: 24 },
  ];

  const saws: StageSaw[] = [
    {
      id: 'saw_lower_patrol',
      x: 660,
      y: 832,
      r: 22,
      moveAxis: 'x',
      moveRange: 130,
      moveSpeed: isGear ? 2.2 : 1.8,
      phase: 0.3,
      currX: 660,
      currY: 832,
      angle: 0,
    },
    {
      id: 'saw_upper_bob',
      x: 628,
      y: 288,
      r: 20,
      moveAxis: 'y',
      moveRange: 46,
      moveSpeed: 2.0,
      phase: 1.4,
      currX: 628,
      currY: 288,
      angle: 0,
    },
  ];

  const lasers: StageLaser[] = [
    {
      id: 'laser_1',
      x1: 690,
      y1: 350,
      x2: 690,
      y2: 530,
      period: 4.0,
      onDuration: 1.4,
      phase: 0.4,
      active: false,
      warning: false,
    },
    {
      id: 'laser_2',
      x1: 1218,
      y1: 525,
      x2: 1218,
      y2: 705,
      period: 4.4,
      onDuration: 1.4,
      phase: 2.1,
      active: false,
      warning: false,
    },
  ];

  const ladders: StageLadder[] = [
    { id: 'ladder_left', x: 92, y: 442, w: 36, h: 350 },
    { id: 'ladder_mid', x: 752, y: 344, w: 36, h: 201 },
    { id: 'ladder_right', x: 1350, y: 282, w: 36, h: 213 },
  ];

  const coins: StageCoin[] = [
    { id: 1, x: 334, y: 734, r: 15 },
    { id: 2, x: 488, y: 718, r: 15 },
    { id: 3, x: 660, y: 706, r: 15 },
    { id: 4, x: 836, y: 692, r: 15 },
    { id: 5, x: 1158, y: 668, r: 15 },
    { id: 6, x: 246, y: 572, r: 15 },
    { id: 7, x: 410, y: 542, r: 15 },
    { id: 8, x: 1014, y: 482, r: 15 },
    { id: 9, x: 305, y: 358, r: 15 },
    { id: 10, x: 472, y: 332, r: 15 },
    { id: 11, x: 990, y: 276, r: 15 },
    { id: 12, x: 1300, y: 232, r: 15 },
  ];

  const warps: StageWarp[] = [
    {
      id: 'warp_A',
      x: 528,
      y: 722,
      targetX: 298,
      targetY: 358,
      colorHex: 0x00e5ff,
    },
    {
      id: 'warp_B',
      x: 1324,
      y: 660,
      targetX: 1138,
      targetY: 256,
      colorHex: 0xff4df0,
    },
  ];

  const switches: StageSwitch[] = [
    {
      id: 'sw_door_A',
      x: 822,
      y: 533,
      w: 38,
      h: 12,
      doorId: 'door_A',
      pressed: false,
    },
  ];

  const crates: StageCrate[] = [
    {
      id: 'crate_1',
      x: 782,
      y: 505,
      w: 40,
      h: 40,
      vx: 0,
      vy: 0,
      spawnX: 782,
      spawnY: 505,
    },
    {
      id: 'crate_2',
      x: 295,
      y: 740,
      w: 40,
      h: 40,
      vx: 0,
      vy: 0,
      spawnX: 295,
      spawnY: 740,
    },
  ];

  const checkpoints: StageCheckpoint[] = [
    { id: 1, x: 752, y: 545, label: 'CP-1' },
    { id: 2, x: 808, y: 344, label: 'CP-2' },
    { id: 3, x: 1300, y: 495, label: 'CP-3' },
  ];

  const goal: StageGoal = {
    x: 1468,
    y: 126,
    w: 82,
    h: 102,
  };

  // Optional party placements if provided
  for (const placement of partyPlacements) {
    const slot = PARTY_SLOTS.find((s) => s.id === placement.slotId);
    if (!slot) continue;
    const pid = `party_${slot.id}_${placement.partType}`;
    if (placement.partType === 'saw') {
      saws.push({
        id: pid,
        x: slot.x,
        y: slot.y - 18,
        r: 21,
        moveAxis: slot.route === 'upper' ? 'y' : 'x',
        moveRange: 48,
        moveSpeed: 2.1,
        phase: 0.5,
        currX: slot.x,
        currY: slot.y - 18,
        angle: 0,
        isPartyPart: true,
      });
    } else if (placement.partType === 'trampoline') {
      trampolines.push({
        id: pid,
        x: slot.x - 24,
        y: slot.y + 18,
        w: 48,
        h: 30,
        power: 780,
        bounceAnim: 0,
      });
    } else if (placement.partType === 'conveyor') {
      platforms.push(
        plat(pid, slot.x - 56, slot.y + 8, 112, 22, 'yellow', 'conveyor', {
          conveyorSpeed: 185,
        })
      );
    } else if (placement.partType === 'ice_bridge') {
      platforms.push(plat(pid, slot.x - 60, slot.y + 8, 120, 22, 'white', 'ice'));
    } else if (placement.partType === 'disappearing') {
      platforms.push(
        plat(pid, slot.x - 52, slot.y + 8, 104, 22, 'purple', 'disappearing', {
          phase: 1.2,
        })
      );
    } else if (placement.partType === 'crate') {
      crates.push({
        id: pid,
        x: slot.x - 20,
        y: slot.y - 20,
        w: 40,
        h: 40,
        vx: 0,
        vy: 0,
        spawnX: slot.x - 20,
        spawnY: slot.y - 20,
      });
    } else if (placement.partType === 'laser') {
      lasers.push({
        id: pid,
        x1: slot.x,
        y1: slot.y - 78,
        x2: slot.x,
        y2: slot.y + 32,
        period: 3.6,
        onDuration: 1.25,
        phase: 1.0,
        active: false,
        warning: false,
      });
    } else if (placement.partType === 'warp') {
      warps.push({
        id: pid,
        x: slot.x,
        y: slot.y - 6,
        targetX: Math.min(1340, slot.x + 210),
        targetY: Math.max(255, slot.y - 165),
        colorHex: 0x38ef7d,
      });
    }
  }

  return {
    isLobby: false,
    startSpawn: { x: 85, y: 740 },
    platforms,
    trampolines,
    spikes,
    saws,
    lasers,
    ladders,
    coins,
    warps,
    switches,
    crates,
    checkpoints,
    goal,
  };
}
