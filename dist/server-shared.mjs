// src/shared/stageData.ts
var WORLD_WIDTH = 1600;
var WORLD_HEIGHT = 900;
var STAGE_CATALOG = [
  {
    id: "sky_athletic",
    name: "\u30B9\u30AB\u30A4\u30FB\u30A2\u30B9\u30EC\u30C1\u30C3\u30AF",
    subtitle: "\u738B\u90533\u30EB\u30FC\u30C8\uFF01\u30D0\u30CD\u30FB\u30B3\u30F3\u30D9\u30A2\u30FB\u58C1\u30AD\u30C3\u30AF\u6E80\u8F09",
    badgeColor: "#38bdf8"
  },
  {
    id: "gear_castle",
    name: "\u30AF\u30EB\u30AF\u30EB\u30FB\u30BF\u30EF\u30FC",
    subtitle: "\u56DE\u8EE2\u30D0\u30FC\uFF06\u30A8\u30EC\u30D9\u30FC\u30BF\u30FC\u304C\u591A\u3044\u7A7A\u4E2D\u30B3\u30FC\u30B9",
    badgeColor: "#f59e0b"
  },
  {
    id: "panic_circuit",
    name: "\u30C4\u30EB\u30C4\u30EB\u30FB\u30B5\u30FC\u30AD\u30C3\u30C8",
    subtitle: "\u6C37\u306E\u5E8A\u30FB\u70B9\u6EC5\u30D6\u30ED\u30C3\u30AF\u30FB\u30EF\u30FC\u30D7\u3067\u30B9\u30D4\u30FC\u30C9\u52DD\u8CA0",
    badgeColor: "#ec4899"
  }
];
var PARTY_SLOTS = [
  { id: "slot_low_1", label: "\u4E0B\u6BB5\u30FB\u524D\u534A", x: 470, y: 715, route: "lower" },
  { id: "slot_low_2", label: "\u4E0B\u6BB5\u30FB\u5F8C\u534A", x: 1030, y: 675, route: "lower" },
  { id: "slot_mid_1", label: "\u4E2D\u6BB5\u30FB\u524D\u534A", x: 410, y: 530, route: "mid" },
  { id: "slot_mid_2", label: "\u4E2D\u6BB5\u30FB\u5F8C\u534A", x: 1040, y: 470, route: "mid" },
  { id: "slot_up_1", label: "\u4E0A\u6BB5\u30FB\u524D\u534A", x: 475, y: 315, route: "upper" },
  { id: "slot_up_2", label: "\u4E0A\u6BB5\u30FB\u5F8C\u534A", x: 1015, y: 265, route: "upper" }
];
function plat(id, x, y, w, h, color, kind = "static", extra = {}) {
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
    fallState: "idle",
    fallTimer: 0,
    ...extra
  };
}
function createLobbyBlueprint() {
  const platforms = [
    // Full-width grass/earth ground so players never fall out in lobby
    plat("lobby_ground", 0, 775, WORLD_WIDTH, 125, "neutral", "static"),
    // === PRACTICE AREA (Center: x 360..1240) ===
    // Dash lane conveyor on the ground
    plat("lobby_dash_lane", 400, 750, 210, 25, "yellow", "conveyor", {
      conveyorSpeed: 175
    }),
    // Colorful practice platforms
    plat("lobby_plat_blue", 410, 625, 145, 26, "blue", "static"),
    plat("lobby_plat_red", 610, 565, 145, 26, "red", "static"),
    plat("lobby_moving_h", 815, 505, 130, 24, "green", "moving", {
      moveAxis: "x",
      moveRange: 75,
      moveSpeed: 1.5,
      phase: 0
    }),
    plat("lobby_plat_purple", 540, 420, 150, 26, "purple", "static"),
    plat("lobby_plat_white", 980, 620, 140, 26, "white", "ice"),
    // Wall-kick practice tower
    plat("lobby_wall_left", 1100, 410, 26, 200, "yellow", "static"),
    plat("lobby_wall_right", 1225, 360, 26, 250, "blue", "static"),
    plat("lobby_wall_top", 1100, 340, 150, 24, "green", "static")
  ];
  const trampolines = [
    { id: "lobby_tramp_1", x: 660, y: 745, w: 54, h: 30, power: 780, bounceAnim: 0 },
    { id: "lobby_tramp_2", x: 1152, y: 745, w: 54, h: 30, power: 740, bounceAnim: 0 }
  ];
  const ladders = [
    { id: "lobby_ladder", x: 455, y: 625, w: 36, h: 150 }
  ];
  const crates = [
    {
      id: "lobby_crate",
      x: 845,
      y: 735,
      w: 40,
      h: 40,
      vx: 0,
      vy: 0,
      spawnX: 845,
      spawnY: 735
    }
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
    goal: { x: 1385, y: 615, w: 120, h: 160 }
    // START gate zone on the right!
  };
}
function createStageBlueprint(stageId = "sky_athletic", partyPlacements = []) {
  const isGear = stageId === "gear_castle";
  const isPanic = stageId === "panic_circuit";
  const platforms = [
    // === START DECK ===
    plat("start_deck", 18, 792, 224, 44, "neutral", "static"),
    // === LOWER ROUTE ===
    plat("low_blue_1", 270, 784, 130, 26, "blue", isPanic ? "ice" : "static"),
    plat("low_red_1", 428, 768, 124, 26, "red", isGear ? "moving" : "static", isGear ? { moveAxis: "y", moveRange: 34, moveSpeed: 1.5, phase: 0.2 } : {}),
    plat("low_conveyor", 580, 756, 162, 26, "yellow", "conveyor", {
      conveyorSpeed: isPanic ? 210 : 155
    }),
    plat("low_green_1", 770, 742, 134, 26, "green", "static"),
    plat("low_falling_1", 936, 732, 114, 24, "purple", "falling"),
    plat("low_ice_1", 1078, 718, 160, 26, "white", "ice"),
    plat("low_black_1", 1266, 704, 130, 26, "black", "conveyor", {
      conveyorSpeed: -115
    }),
    plat("low_end_deck", 1420, 680, 160, 32, "neutral", "static"),
    // === MID ROUTE ===
    plat("mid_green_1", 178, 622, 138, 26, "green", "static"),
    plat("mid_yellow_1", 348, 592, 126, 26, "yellow", isGear ? "rotating" : "static", isGear ? { moveSpeed: 1.3 } : {}),
    plat("mid_moving_h", 525, 558, 124, 24, "blue", "moving", {
      moveAxis: "x",
      moveRange: isGear ? 102 : 88,
      moveSpeed: isGear ? 1.85 : 1.65,
      phase: 0
    }),
    plat("mid_white_hub", 725, 545, 200, 28, "white", "static"),
    plat("mid_disappear_1", 960, 534, 110, 24, "red", "disappearing", {
      phase: 0
    }),
    plat("mid_rotating_1", 1098, 514, 138, 22, "purple", "rotating", {
      moveSpeed: isGear ? 1.75 : 1.45
    }),
    plat("mid_black_2", 1262, 495, 130, 26, "black", "static"),
    // Wall-kick chimney up to Goal Deck
    plat("mid_wall_jump_left", 1412, 395, 26, 195, "neutral", "static"),
    plat("mid_wall_jump_right", 1546, 340, 26, 265, "neutral", "static"),
    // === UPPER ROUTE ===
    plat("up_purple_1", 60, 442, 146, 26, "purple", "static"),
    plat("up_white_1", 238, 408, 134, 26, "white", isPanic ? "ice" : "static"),
    plat("up_blue_2", 406, 382, 132, 26, "blue", isPanic ? "disappearing" : "static", isPanic ? { phase: 1.1 } : {}),
    plat("up_disappear_2", 575, 362, 112, 24, "yellow", "disappearing", {
      phase: 2.1
    }),
    plat("up_green_hub", 718, 344, 175, 26, "green", "static"),
    plat("up_red_2", 930, 326, 122, 26, "red", isGear ? "rotating" : "static", isGear ? { moveSpeed: 1.4 } : {}),
    plat("up_moving_v", 1086, 320, 115, 24, "yellow", "moving", {
      moveAxis: "y",
      moveRange: 64,
      moveSpeed: 1.75,
      phase: 1.1
    }),
    plat("up_ice_2", 1230, 282, 142, 26, "white", "ice"),
    // === ONE-WAY BARRIER ===
    plat("one_way_upper", 912, 228, 20, 102, "blue", "one_way_wall", {
      oneWayDir: 1
    }),
    // === SWITCH-CONTROLLED BLAST DOOR ===
    plat("door_shortcut", 1244, 382, 24, 113, "red", "door", {
      doorId: "door_A"
    }),
    // === GOAL DECK (Top-Right) ===
    plat("goal_deck", 1392, 228, 190, 34, "neutral", "static")
  ];
  const trampolines = [
    { id: "tramp_start", x: 180, y: 762, w: 50, h: 30, power: 770, bounceAnim: 0 },
    { id: "tramp_mid", x: 874, y: 515, w: 46, h: 30, power: 730, bounceAnim: 0 },
    { id: "tramp_low_end", x: 1472, y: 650, w: 52, h: 30, power: 830, bounceAnim: 0 }
  ];
  const spikes = [
    { id: "spike_1", x: 392, y: 858, w: 62, h: 24 },
    { id: "spike_2", x: 745, y: 858, w: 68, h: 24 },
    { id: "spike_3", x: 1030, y: 858, w: 68, h: 24 },
    { id: "spike_4", x: 1380, y: 858, w: 56, h: 24 }
  ];
  const saws = [
    {
      id: "saw_lower_patrol",
      x: 660,
      y: 832,
      r: 22,
      moveAxis: "x",
      moveRange: 130,
      moveSpeed: isGear ? 2.2 : 1.8,
      phase: 0.3,
      currX: 660,
      currY: 832,
      angle: 0
    },
    {
      id: "saw_upper_bob",
      x: 628,
      y: 288,
      r: 20,
      moveAxis: "y",
      moveRange: 46,
      moveSpeed: 2,
      phase: 1.4,
      currX: 628,
      currY: 288,
      angle: 0
    }
  ];
  const lasers = [
    {
      id: "laser_1",
      x1: 690,
      y1: 350,
      x2: 690,
      y2: 530,
      period: 4,
      onDuration: 1.4,
      phase: 0.4,
      active: false,
      warning: false
    },
    {
      id: "laser_2",
      x1: 1218,
      y1: 525,
      x2: 1218,
      y2: 705,
      period: 4.4,
      onDuration: 1.4,
      phase: 2.1,
      active: false,
      warning: false
    }
  ];
  const ladders = [
    { id: "ladder_left", x: 92, y: 442, w: 36, h: 350 },
    { id: "ladder_mid", x: 752, y: 344, w: 36, h: 201 },
    { id: "ladder_right", x: 1350, y: 282, w: 36, h: 213 }
  ];
  const coins = [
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
    { id: 12, x: 1300, y: 232, r: 15 }
  ];
  const warps = [
    {
      id: "warp_A",
      x: 528,
      y: 722,
      targetX: 298,
      targetY: 358,
      colorHex: 58879
    },
    {
      id: "warp_B",
      x: 1324,
      y: 660,
      targetX: 1138,
      targetY: 256,
      colorHex: 16731632
    }
  ];
  const switches = [
    {
      id: "sw_door_A",
      x: 822,
      y: 533,
      w: 38,
      h: 12,
      doorId: "door_A",
      pressed: false
    }
  ];
  const crates = [
    {
      id: "crate_1",
      x: 782,
      y: 505,
      w: 40,
      h: 40,
      vx: 0,
      vy: 0,
      spawnX: 782,
      spawnY: 505
    },
    {
      id: "crate_2",
      x: 295,
      y: 740,
      w: 40,
      h: 40,
      vx: 0,
      vy: 0,
      spawnX: 295,
      spawnY: 740
    }
  ];
  const checkpoints = [
    { id: 1, x: 752, y: 545, label: "CP-1" },
    { id: 2, x: 808, y: 344, label: "CP-2" },
    { id: 3, x: 1300, y: 495, label: "CP-3" }
  ];
  const goal = {
    x: 1468,
    y: 126,
    w: 82,
    h: 102
  };
  for (const placement of partyPlacements) {
    const slot = PARTY_SLOTS.find((s) => s.id === placement.slotId);
    if (!slot) continue;
    const pid = `party_${slot.id}_${placement.partType}`;
    if (placement.partType === "saw") {
      saws.push({
        id: pid,
        x: slot.x,
        y: slot.y - 18,
        r: 21,
        moveAxis: slot.route === "upper" ? "y" : "x",
        moveRange: 48,
        moveSpeed: 2.1,
        phase: 0.5,
        currX: slot.x,
        currY: slot.y - 18,
        angle: 0,
        isPartyPart: true
      });
    } else if (placement.partType === "trampoline") {
      trampolines.push({
        id: pid,
        x: slot.x - 24,
        y: slot.y + 18,
        w: 48,
        h: 30,
        power: 780,
        bounceAnim: 0
      });
    } else if (placement.partType === "conveyor") {
      platforms.push(
        plat(pid, slot.x - 56, slot.y + 8, 112, 22, "yellow", "conveyor", {
          conveyorSpeed: 185
        })
      );
    } else if (placement.partType === "ice_bridge") {
      platforms.push(plat(pid, slot.x - 60, slot.y + 8, 120, 22, "white", "ice"));
    } else if (placement.partType === "disappearing") {
      platforms.push(
        plat(pid, slot.x - 52, slot.y + 8, 104, 22, "purple", "disappearing", {
          phase: 1.2
        })
      );
    } else if (placement.partType === "crate") {
      crates.push({
        id: pid,
        x: slot.x - 20,
        y: slot.y - 20,
        w: 40,
        h: 40,
        vx: 0,
        vy: 0,
        spawnX: slot.x - 20,
        spawnY: slot.y - 20
      });
    } else if (placement.partType === "laser") {
      lasers.push({
        id: pid,
        x1: slot.x,
        y1: slot.y - 78,
        x2: slot.x,
        y2: slot.y + 32,
        period: 3.6,
        onDuration: 1.25,
        phase: 1,
        active: false,
        warning: false
      });
    } else if (placement.partType === "warp") {
      warps.push({
        id: pid,
        x: slot.x,
        y: slot.y - 6,
        targetX: Math.min(1340, slot.x + 210),
        targetY: Math.max(255, slot.y - 165),
        colorHex: 3731325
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
    goal
  };
}

// src/shared/ruleEngine.ts
function evaluateRulesForPlayer(player, allPlayers, rules, ctx) {
  if (player.isSpectator || player.finished || player.eliminated) return [];
  if (player.graceTimer > 0) return [];
  const violated = [];
  for (const rule of rules) {
    if (checkSingleRule(rule, player, allPlayers, ctx)) {
      violated.push(rule.id);
    }
  }
  return violated;
}
function checkSingleRule(rule, p, allPlayers, ctx) {
  const { type, params } = rule;
  switch (type) {
    case "forbidden_color": {
      const target = params.color;
      if (!target || target === "neutral") return false;
      return p.onGround && p.currentFloorColor === target;
    }
    case "max_consecutive_jumps": {
      const limit = params.count ?? 3;
      return Boolean(ctx.justJumped && p.consecutiveJumps >= limit);
    }
    case "no_air_direction_change": {
      return Boolean(ctx.justChangedAirDir);
    }
    case "no_overtake": {
      return Boolean(ctx.justOvertakenPlayer);
    }
    case "max_idle_seconds": {
      const sec = params.seconds ?? 5;
      return p.idleTime >= sec;
    }
    case "no_dash_on_color": {
      const target = params.color;
      if (!target) return false;
      return (p.dashing || Boolean(ctx.justDashed)) && p.onGround && p.currentFloorColor === target;
    }
    case "forbidden_coin_parity": {
      if (p.coins <= 0) return false;
      if (params.parity === "even") return p.coins % 2 === 0;
      if (params.parity === "odd") return p.coins % 2 === 1;
      return false;
    }
    case "no_pass_above_player": {
      if (ctx.justPassedAbovePlayer) return true;
      for (const other of allPlayers) {
        if (other.id === p.id || other.isSpectator || other.eliminated || other.finished) continue;
        const dx = Math.abs(p.x - other.x);
        const dy = other.y - p.y;
        if (dx < 26 && dy > 24 && dy < 110 && !p.onGround) {
          return true;
        }
      }
      return false;
    }
    case "forbidden_color_transition": {
      if (!ctx.justLandedColor || ctx.justLandedColor === "neutral") return false;
      return ctx.previousNonNeutralColor === params.fromColor && ctx.justLandedColor === params.toColor;
    }
    case "no_dash_after_jump": {
      const sec = params.seconds ?? 2;
      return Boolean(ctx.justDashed && p.timeSinceJump < sec);
    }
    case "no_crouch_on_color": {
      const target = params.color;
      if (!target) return p.crouching && p.onGround;
      return p.crouching && p.onGround && p.currentFloorColor === target;
    }
    case "no_wall_kick": {
      return Boolean(ctx.justWallKicked);
    }
    case "no_trampoline": {
      return Boolean(ctx.justUsedTrampoline);
    }
    case "no_warp": {
      return Boolean(ctx.justWarped);
    }
    case "no_ladder": {
      return p.onLadder;
    }
    case "no_dash_in_air": {
      return Boolean(ctx.justDashed && !p.onGround);
    }
    case "no_ice_dash": {
      return (p.dashing || Boolean(ctx.justDashed)) && p.onIce;
    }
    case "no_consecutive_same_color": {
      if (!ctx.justLandedColor || ctx.justLandedColor === "neutral") return false;
      return ctx.previousNonNeutralColor === ctx.justLandedColor;
    }
    default:
      return false;
  }
}

// src/shared/ruleParser.ts
var COLOR_MAP = [
  { keys: ["\u8D64", "\u3042\u304B", "\u30EC\u30C3\u30C9", "red"], color: "red", jp: "\u8D64\u3044\u5E8A" },
  { keys: ["\u9752", "\u3042\u304A", "\u30D6\u30EB\u30FC", "blue"], color: "blue", jp: "\u9752\u3044\u5E8A" },
  { keys: ["\u9EC4", "\u304D\u3044\u308D", "\u30A4\u30A8\u30ED\u30FC", "yellow"], color: "yellow", jp: "\u9EC4\u8272\u3044\u5E8A" },
  { keys: ["\u7DD1", "\u307F\u3069\u308A", "\u30B0\u30EA\u30FC\u30F3", "green"], color: "green", jp: "\u7DD1\u306E\u5E8A" },
  { keys: ["\u7D2B", "\u3080\u3089\u3055\u304D", "\u30D1\u30FC\u30D7\u30EB", "purple"], color: "purple", jp: "\u7D2B\u306E\u5E8A" },
  { keys: ["\u767D", "\u3057\u308D", "\u30DB\u30EF\u30A4\u30C8", "white"], color: "white", jp: "\u767D\u3044\u5E8A" },
  { keys: ["\u9ED2", "\u304F\u308D", "\u30D6\u30E9\u30C3\u30AF", "black"], color: "black", jp: "\u9ED2\u3044\u5E8A" }
];
function extractColorsInOrder(text) {
  const found = [];
  const lower = text.toLowerCase();
  for (const entry of COLOR_MAP) {
    let bestIdx = -1;
    for (const k of entry.keys) {
      const i = lower.indexOf(k);
      if (i !== -1 && (bestIdx === -1 || i < bestIdx)) {
        bestIdx = i;
      }
    }
    if (bestIdx !== -1) {
      found.push({ color: entry.color, jp: entry.jp, idx: bestIdx });
    }
  }
  found.sort((a, b) => a.idx - b.idx);
  return found;
}
function extractNumber(text, fallback) {
  const normalized = text.replace(
    /[０-９]/g,
    (s) => String.fromCharCode(s.charCodeAt(0) - 65248)
  );
  const m = normalized.match(/(\d+(?:\.\d+)?)/);
  if (!m) return fallback;
  const n = parseFloat(m[1]);
  return Number.isFinite(n) ? n : fallback;
}
function parseJapaneseRule(rawText, existingRules = []) {
  const text = rawText.trim();
  if (text.length < 3) {
    return { valid: false, reason: "\u30EB\u30FC\u30EB\u6587\u7AE0\u304C\u77ED\u3059\u304E\u307E\u3059\u3002\u5177\u4F53\u7684\u306A\u7981\u6B62\u6761\u4EF6\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002" };
  }
  if (/(一切|まったく|全く).*(動|移動|歩|走)|動いてはいけない|移動禁止|一歩も動/.test(text)) {
    return { valid: false, reason: "\u5374\u4E0B\uFF1A\u4E00\u5207\u79FB\u52D5\u3067\u304D\u306A\u3044\u30EB\u30FC\u30EB\u306F\u653B\u7565\u4E0D\u53EF\u80FD\u306A\u305F\u3081\u7981\u6B62\u3067\u3059\u3002" };
  }
  if (/ゴール(してはいけない|禁止|不可)|クリア(してはいけない|禁止)/.test(text)) {
    return { valid: false, reason: "\u5374\u4E0B\uFF1A\u30B4\u30FC\u30EB\u3092\u7981\u6B62\u3059\u308B\u30EB\u30FC\u30EB\u306F\u653B\u7565\u4E0D\u53EF\u80FD\u306A\u305F\u3081\u7981\u6B62\u3067\u3059\u3002" };
  }
  if (/必ず違反|全員(即|無条件)|スタートした瞬間|開始直後に脱落/.test(text)) {
    return { valid: false, reason: "\u5374\u4E0B\uFF1A\u5FC5\u305A\u9055\u53CD\u3059\u308B\u30EB\u30FC\u30EB\u306F\u7981\u6B62\u3067\u3059\u3002" };
  }
  if (/(特定の|〇〇|プレイヤー[0-9]|ホスト)だけ.*(脱落|違反|負け)/.test(text)) {
    return { valid: false, reason: "\u5374\u4E0B\uFF1A\u7279\u5B9A\u306E\u30D7\u30EC\u30A4\u30E4\u30FC\u3060\u3051\u3092\u7121\u6761\u4EF6\u3067\u8131\u843D\u3055\u305B\u308B\u30EB\u30FC\u30EB\u306F\u7981\u6B62\u3067\u3059\u3002" };
  }
  if (/現実|リアル|声を出|瞬き|呼吸|課金|端末/.test(text)) {
    return { valid: false, reason: "\u5374\u4E0B\uFF1A\u30B2\u30FC\u30E0\u5185\u3067\u5224\u5B9A\u3067\u304D\u306A\u3044\u30EB\u30FC\u30EB\u3067\u3059\u3002" };
  }
  const colors = extractColorsInOrder(text);
  let parsed = null;
  let normalizedSummary = "";
  if (colors.length >= 2 && /(から|→|->|の次に|直接)/.test(text)) {
    parsed = {
      originalText: text,
      type: "forbidden_color_transition",
      params: { fromColor: colors[0].color, toColor: colors[1].color }
    };
    normalizedSummary = `${colors[0].jp}\u304B\u3089${colors[1].jp}\u3078\u306E\u76F4\u63A5\u79FB\u52D5\u3092\u7981\u6B62`;
  } else if (/ジャンプ.*(以内|直後).*ダッシュ|ダッシュ.*ジャンプ.*以内/.test(text)) {
    const sec = Math.max(0.5, Math.min(5, extractNumber(text, 2)));
    parsed = {
      originalText: text,
      type: "no_dash_after_jump",
      params: { seconds: sec }
    };
    normalizedSummary = `\u30B8\u30E3\u30F3\u30D7\u5F8C${sec}\u79D2\u4EE5\u5185\u306E\u30C0\u30C3\u30B7\u30E5\u3092\u7981\u6B62`;
  } else if (/(連続|続けて).*(ジャンプ|跳)/.test(text) || /ジャンプ.*回/.test(text)) {
    const count = Math.max(2, Math.min(6, Math.round(extractNumber(text, 3))));
    parsed = {
      originalText: text,
      type: "max_consecutive_jumps",
      params: { count }
    };
    normalizedSummary = `${count}\u56DE\u9023\u7D9A\u30B8\u30E3\u30F3\u30D7\u3092\u7981\u6B62`;
  } else if (/空中.*(方向転換|振り返|反転|向きを変)/.test(text)) {
    parsed = {
      originalText: text,
      type: "no_air_direction_change",
      params: {}
    };
    normalizedSummary = "\u7A7A\u4E2D\u3067\u306E\u65B9\u5411\u8EE2\u63DB\u3092\u7981\u6B62";
  } else if (/(追い越|抜か|先を越)/.test(text)) {
    parsed = {
      originalText: text,
      type: "no_overtake",
      params: {}
    };
    normalizedSummary = "\u4ED6\u306E\u30D7\u30EC\u30A4\u30E4\u30FC\u306E\u8FFD\u3044\u8D8A\u3057\u3092\u7981\u6B62";
  } else if (/(同じ場所|止ま|静止|立ち止ま|動かず)/.test(text)) {
    const sec = Math.max(2, Math.min(15, extractNumber(text, 5)));
    parsed = {
      originalText: text,
      type: "max_idle_seconds",
      params: { seconds: sec }
    };
    normalizedSummary = `${sec}\u79D2\u4EE5\u4E0A\u306E\u9759\u6B62\u3092\u7981\u6B62`;
  } else if (/コイン.*偶数|偶数.*コイン/.test(text)) {
    parsed = {
      originalText: text,
      type: "forbidden_coin_parity",
      params: { parity: "even" }
    };
    normalizedSummary = "\u30B3\u30A4\u30F3\u306E\u5076\u6570\u679A\u6240\u6301\uFF080\u679A\u9664\u304F\uFF09\u3092\u7981\u6B62";
  } else if (/コイン.*奇数|奇数.*コイン/.test(text)) {
    parsed = {
      originalText: text,
      type: "forbidden_coin_parity",
      params: { parity: "odd" }
    };
    normalizedSummary = "\u30B3\u30A4\u30F3\u306E\u5947\u6570\u679A\u6240\u6301\u3092\u7981\u6B62";
  } else if (/(頭上|真上|上を通)/.test(text)) {
    parsed = {
      originalText: text,
      type: "no_pass_above_player",
      params: {}
    };
    normalizedSummary = "\u4ED6\u306E\u30D7\u30EC\u30A4\u30E4\u30FC\u306E\u982D\u4E0A\u901A\u904E\u3092\u7981\u6B62";
  } else if (/ダッシュ/.test(text) && /氷/.test(text)) {
    parsed = {
      originalText: text,
      type: "no_ice_dash",
      params: {}
    };
    normalizedSummary = "\u6C37\u306E\u5E8A\u306E\u4E0A\u3067\u306E\u30C0\u30C3\u30B7\u30E5\u3092\u7981\u6B62";
  } else if (/ダッシュ/.test(text) && /空中/.test(text)) {
    parsed = {
      originalText: text,
      type: "no_dash_in_air",
      params: {}
    };
    normalizedSummary = "\u7A7A\u4E2D\u30C0\u30C3\u30B7\u30E5\u3092\u7981\u6B62";
  } else if (/ダッシュ/.test(text) && colors.length >= 1) {
    parsed = {
      originalText: text,
      type: "no_dash_on_color",
      params: { color: colors[0].color }
    };
    normalizedSummary = `${colors[0].jp}\u306E\u4E0A\u3067\u306E\u30C0\u30C3\u30B7\u30E5\u3092\u7981\u6B62`;
  } else if (/しゃが/.test(text)) {
    parsed = {
      originalText: text,
      type: "no_crouch_on_color",
      params: colors.length >= 1 ? { color: colors[0].color } : {}
    };
    normalizedSummary = colors.length >= 1 ? `${colors[0].jp}\u306E\u4E0A\u3067\u306E\u3057\u3083\u304C\u307F\u3092\u7981\u6B62` : "\u3057\u3083\u304C\u307F\u884C\u52D5\u3092\u7981\u6B62";
  } else if (/壁キック|壁ジャンプ/.test(text)) {
    parsed = {
      originalText: text,
      type: "no_wall_kick",
      params: {}
    };
    normalizedSummary = "\u58C1\u30AD\u30C3\u30AF\u3092\u7981\u6B62";
  } else if (/トランポリン|バネ|跳ね/.test(text)) {
    parsed = {
      originalText: text,
      type: "no_trampoline",
      params: {}
    };
    normalizedSummary = "\u30C8\u30E9\u30F3\u30DD\u30EA\u30F3\u306E\u4F7F\u7528\u3092\u7981\u6B62";
  } else if (/ワープ|ポータル/.test(text)) {
    parsed = {
      originalText: text,
      type: "no_warp",
      params: {}
    };
    normalizedSummary = "\u30EF\u30FC\u30D7\u30DD\u30FC\u30BF\u30EB\u306E\u4F7F\u7528\u3092\u7981\u6B62";
  } else if (/はしご|梯子|ハシゴ/.test(text)) {
    parsed = {
      originalText: text,
      type: "no_ladder",
      params: {}
    };
    normalizedSummary = "\u306F\u3057\u3054\u306E\u4F7F\u7528\u3092\u7981\u6B62";
  } else if (/同じ色.*連続|連続.*同じ色/.test(text)) {
    parsed = {
      originalText: text,
      type: "no_consecutive_same_color",
      params: {}
    };
    normalizedSummary = "\u540C\u3058\u8272\u306E\u5E8A\u3078\u306E\u9023\u7D9A\u7740\u5730\u3092\u7981\u6B62";
  } else if (colors.length >= 1) {
    parsed = {
      originalText: text,
      type: "forbidden_color",
      params: { color: colors[0].color }
    };
    normalizedSummary = `${colors[0].jp}\u3092\u8E0F\u3080\u3053\u3068\u3092\u7981\u6B62`;
  }
  if (!parsed) {
    return {
      valid: false,
      reason: "\u5224\u5B9A\u53EF\u80FD\u306A\u30EB\u30FC\u30EB\u5F62\u5F0F\u3068\u3057\u3066\u89E3\u91C8\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u300C\u8D64\u3044\u5E8A\u3092\u8E0F\u3093\u3067\u306F\u3044\u3051\u306A\u3044\u300D\u300C3\u56DE\u9023\u7D9A\u3067\u30B8\u30E3\u30F3\u30D7\u7981\u6B62\u300D\u300C\u30B3\u30A4\u30F3\u3092\u5076\u6570\u679A\u6240\u6301\u7981\u6B62\u300D\u306E\u3088\u3046\u306B\u8A18\u8FF0\u3057\u3066\u304F\u3060\u3055\u3044\u3002"
    };
  }
  if (parsed.type === "forbidden_color") {
    const bannedColors = new Set(
      existingRules.filter((r) => r.type === "forbidden_color" && r.params.color).map((r) => r.params.color)
    );
    if (parsed.params.color && bannedColors.has(parsed.params.color)) {
      return { valid: false, reason: "\u540C\u3058\u8272\u306E\u5E8A\u7981\u6B62\u30EB\u30FC\u30EB\u304C\u65E2\u306B\u5B58\u5728\u3057\u307E\u3059\u3002" };
    }
    if (bannedColors.size >= 3) {
      return {
        valid: false,
        reason: "\u7D44\u307F\u5408\u308F\u305B\u5BE9\u67FB\u5374\u4E0B\uFF1A4\u8272\u4EE5\u4E0A\u306E\u5E8A\u3092\u540C\u6642\u7981\u6B62\u3059\u308B\u3068\u653B\u7565\u4E0D\u53EF\u80FD\u306B\u306A\u308B\u6050\u308C\u304C\u3042\u308A\u307E\u3059\u3002"
      };
    }
  }
  if (parsed.type === "forbidden_coin_parity") {
    const hasOpposite = existingRules.some(
      (r) => r.type === "forbidden_coin_parity" && r.params.parity !== parsed.params.parity
    );
    if (hasOpposite) {
      return {
        valid: false,
        reason: "\u7D44\u307F\u5408\u308F\u305B\u5BE9\u67FB\u5374\u4E0B\uFF1A\u5076\u6570\u30FB\u5947\u6570\u306E\u4E21\u65B9\u3092\u7981\u6B62\u3059\u308B\u3068\u30B3\u30A4\u30F3\u53D6\u5F97\u304C\u4E0D\u53EF\u80FD\u306B\u306A\u308A\u307E\u3059\u3002"
      };
    }
  }
  return {
    valid: true,
    rule: parsed,
    normalizedSummary
  };
}
var PRESET_RULE_POOL = [
  {
    originalText: "\u8D64\u3044\u5E8A\u3092\u8E0F\u3093\u3067\u306F\u3044\u3051\u306A\u3044",
    type: "forbidden_color",
    params: { color: "red" }
  },
  {
    originalText: "3\u56DE\u9023\u7D9A\u3067\u30B8\u30E3\u30F3\u30D7\u3057\u3066\u306F\u3044\u3051\u306A\u3044",
    type: "max_consecutive_jumps",
    params: { count: 3 }
  },
  {
    originalText: "\u7A7A\u4E2D\u3067\u65B9\u5411\u8EE2\u63DB\u3057\u3066\u306F\u3044\u3051\u306A\u3044",
    type: "no_air_direction_change",
    params: {}
  },
  {
    originalText: "\u4ED6\u306E\u30D7\u30EC\u30A4\u30E4\u30FC\u3092\u8FFD\u3044\u8D8A\u3057\u3066\u306F\u3044\u3051\u306A\u3044",
    type: "no_overtake",
    params: {}
  },
  {
    originalText: "5\u79D2\u4EE5\u4E0A\u540C\u3058\u5834\u6240\u306B\u3044\u3066\u306F\u3044\u3051\u306A\u3044",
    type: "max_idle_seconds",
    params: { seconds: 5 }
  },
  {
    originalText: "\u9EC4\u8272\u3044\u5E8A\u306E\u4E0A\u3067\u30C0\u30C3\u30B7\u30E5\u3057\u3066\u306F\u3044\u3051\u306A\u3044",
    type: "no_dash_on_color",
    params: { color: "yellow" }
  },
  {
    originalText: "\u30B3\u30A4\u30F3\u3092\u5076\u6570\u679A\u6240\u6301\u3057\u3066\u306F\u3044\u3051\u306A\u3044\uFF080\u679A\u3092\u9664\u304F\uFF09",
    type: "forbidden_coin_parity",
    params: { parity: "even" }
  },
  {
    originalText: "\u4ED6\u306E\u30D7\u30EC\u30A4\u30E4\u30FC\u306E\u982D\u4E0A\u3092\u901A\u904E\u3057\u3066\u306F\u3044\u3051\u306A\u3044",
    type: "no_pass_above_player",
    params: {}
  },
  {
    originalText: "\u9752\u3044\u5E8A\u304B\u3089\u8D64\u3044\u5E8A\u306B\u76F4\u63A5\u79FB\u52D5\u3057\u3066\u306F\u3044\u3051\u306A\u3044",
    type: "forbidden_color_transition",
    params: { fromColor: "blue", toColor: "red" }
  },
  {
    originalText: "\u30B8\u30E3\u30F3\u30D7\u3057\u3066\u304B\u30892\u79D2\u4EE5\u5185\u306B\u30C0\u30C3\u30B7\u30E5\u3057\u3066\u306F\u3044\u3051\u306A\u3044",
    type: "no_dash_after_jump",
    params: { seconds: 2 }
  },
  {
    originalText: "\u7D2B\u306E\u5E8A\u3092\u8E0F\u3093\u3067\u306F\u3044\u3051\u306A\u3044",
    type: "forbidden_color",
    params: { color: "purple" }
  },
  {
    originalText: "\u58C1\u30AD\u30C3\u30AF\u3092\u3057\u3066\u306F\u3044\u3051\u306A\u3044",
    type: "no_wall_kick",
    params: {}
  },
  {
    originalText: "\u30EF\u30FC\u30D7\u30DD\u30FC\u30BF\u30EB\u3092\u4F7F\u3063\u3066\u306F\u3044\u3051\u306A\u3044",
    type: "no_warp",
    params: {}
  },
  {
    originalText: "\u6C37\u306E\u5E8A\u306E\u4E0A\u3067\u30C0\u30C3\u30B7\u30E5\u3057\u3066\u306F\u3044\u3051\u306A\u3044",
    type: "no_ice_dash",
    params: {}
  },
  {
    originalText: "\u7DD1\u306E\u5E8A\u306E\u4E0A\u3067\u3057\u3083\u304C\u3093\u3067\u306F\u3044\u3051\u306A\u3044",
    type: "no_crouch_on_color",
    params: { color: "green" }
  },
  {
    originalText: "\u7A7A\u4E2D\u30C0\u30C3\u30B7\u30E5\u3092\u3057\u3066\u306F\u3044\u3051\u306A\u3044",
    type: "no_dash_in_air",
    params: {}
  }
];
function generateBalancedRuleSet(authorName = "AI \u30DE\u30B9\u30BF\u30FC", seed = Date.now()) {
  const pool = [...PRESET_RULE_POOL];
  let s = seed % 2147483647;
  const rand = () => {
    s = s * 16807 % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const chosen = [];
  let forbiddenColorCount = 0;
  for (const item of pool) {
    if (chosen.length >= 10) break;
    if (item.type === "forbidden_color") {
      if (forbiddenColorCount >= 2) continue;
      forbiddenColorCount++;
    }
    chosen.push({
      id: chosen.length + 1,
      authorName,
      ...item
    });
  }
  return chosen;
}

// src/shared/simulation.ts
var GRAVITY = 1520;
var FALL_GRAVITY_MULT = 1.24;
var MOVE_SPEED = 295;
var DASH_SPEED = 590;
var JUMP_VEL = -605;
var WALL_KICK_VX = 365;
var WALL_KICK_VY = -560;
var LADDER_SPEED = 235;
var PLAYER_W = 34;
var PLAYER_H = 54;
var CROUCH_H = 34;
var MATCH_DURATION_SEC = 300;
var GRACE_DURATION = 1.35;
var PLAYER_COLORS = [
  16777215,
  // P1 Natural Shiba Orange (un-tinted)
  6333946,
  // P2 Sky Pup
  16020150,
  // P3 Peach Pup
  4906624,
  // P4 Mint Pup
  12616956,
  // P5 Berry Pup
  16436245,
  // P6 Sunny Pup
  16478597,
  // P7 Coral Pup
  3003583
  // P8 Aqua Pup
];
var BOT_NAMES = ["\u30DD\u30F3\u30BF", "\u30B3\u30ED", "\u30E2\u30E2", "\u30BF\u30DE", "\u30AF\u30ED", "\u30DD\u30C1", "\u30CF\u30CA"];
var GameSimulation = class {
  stage;
  stageId = "sky_athletic";
  mode = "CLASSIC";
  phase = "lobby";
  roomCode = "POP01";
  isOnline = false;
  isPublic = true;
  cpuEnabled = true;
  hostId = "";
  ruleMakerId = "";
  ruleProgressCount = 0;
  readyPlayerIds = /* @__PURE__ */ new Set();
  partyPlacements = [];
  tick = 0;
  simTime = 0;
  timeRemaining = MATCH_DURATION_SEC;
  players = [];
  rules = [];
  recentViolations = [];
  ruleViolationCounts = {};
  violationSeq = 1;
  inputs = /* @__PURE__ */ new Map();
  callbacks;
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.stage = createLobbyBlueprint();
    this.rules = generateBalancedRuleSet("\u30EB\u30FC\u30EB\u30E1\u30FC\u30AB\u30FC");
    this.ruleProgressCount = 0;
    this.resetViolationCounts();
  }
  resetViolationCounts() {
    this.ruleViolationCounts = {};
    for (let i = 1; i <= 10; i++) {
      this.ruleViolationCounts[i] = 0;
    }
  }
  addPlayer(id, name, isBot = false, isSpectator = false) {
    const existing = this.players.find((p2) => p2.id === id);
    if (existing) {
      existing.name = name;
      existing.isSpectator = isSpectator;
      return existing;
    }
    if (this.players.length >= 8) {
      const botIdx = this.players.findIndex((p2) => p2.isBot);
      if (botIdx !== -1 && !isBot) {
        this.players.splice(botIdx, 1);
      }
    }
    if (!isBot && !this.hostId) {
      this.hostId = id;
      this.ruleMakerId = id;
    }
    const idx = this.players.length % PLAYER_COLORS.length;
    const spawn = this.stage.startSpawn;
    const offsetX = idx % 4 * 58;
    const p = {
      id,
      name,
      isBot,
      isSpectator,
      colorHex: PLAYER_COLORS[idx],
      x: spawn.x + offsetX,
      y: spawn.y,
      vx: 0,
      vy: 0,
      w: PLAYER_W,
      h: PLAYER_H,
      facing: 1,
      onGround: false,
      onWall: 0,
      onLadder: false,
      onIce: false,
      crouching: false,
      dashing: false,
      dashTimer: 0,
      dashCooldown: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      wallKickLockTimer: 0,
      graceTimer: GRACE_DURATION,
      respawnFlashTimer: 0,
      checkpointId: 0,
      checkpointX: spawn.x + offsetX,
      checkpointY: spawn.y,
      coins: 0,
      collectedCoinIds: [],
      violations: 0,
      eliminated: false,
      finished: false,
      finishTime: null,
      currentFloorColor: "neutral",
      lastNonNeutralColor: "neutral",
      consecutiveJumps: 0,
      airInitialDir: 0,
      idleTime: 0,
      timeSinceJump: 99,
      warpCooldown: 0,
      botRoute: idx % 3,
      botJumpTimer: 0.4 + idx * 0.25,
      botPauseTimer: 0
    };
    this.players.push(p);
    if (isBot) {
      this.readyPlayerIds.add(id);
    }
    return p;
  }
  removePlayer(id) {
    this.players = this.players.filter((p) => p.id !== id);
    this.inputs.delete(id);
    this.readyPlayerIds.delete(id);
    if (this.hostId === id) {
      const nextHuman = this.players.find((p) => !p.isBot);
      this.hostId = nextHuman?.id ?? "";
      if (this.ruleMakerId === id) {
        this.ruleMakerId = this.hostId;
      }
    }
  }
  fillBots(targetTotal = 4) {
    this.players = this.players.filter((p) => !p.isBot);
    if (!this.cpuEnabled) return;
    let botIdx = 0;
    const capped = Math.min(8, targetTotal);
    while (this.players.length < capped && botIdx < BOT_NAMES.length) {
      this.addPlayer(`bot_${botIdx + 1}`, BOT_NAMES[botIdx], true, false);
      botIdx++;
    }
  }
  updateRoomSettings(opts) {
    if (opts.stageId) this.stageId = opts.stageId;
    if (typeof opts.isPublic === "boolean") this.isPublic = opts.isPublic;
    if (typeof opts.cpuEnabled === "boolean") {
      this.cpuEnabled = opts.cpuEnabled;
      this.fillBots(4);
    }
    if (opts.mode) this.mode = opts.mode;
  }
  toggleReady(playerId) {
    if (this.readyPlayerIds.has(playerId)) {
      this.readyPlayerIds.delete(playerId);
    } else {
      this.readyPlayerIds.add(playerId);
    }
  }
  setRuleProgress(count) {
    this.ruleProgressCount = Math.max(0, Math.min(10, Math.round(count)));
  }
  setRules(rules) {
    this.rules = rules.slice(0, 10).map((r, i) => ({ ...r, id: i + 1 }));
    this.ruleProgressCount = this.rules.length;
  }
  returnToLobby() {
    this.stage = createLobbyBlueprint();
    this.phase = "lobby";
    this.recentViolations = [];
    const spawn = this.stage.startSpawn;
    this.players.forEach((p, idx) => {
      const offsetX = idx % 4 * 65;
      p.x = spawn.x + offsetX;
      p.y = spawn.y;
      p.vx = 0;
      p.vy = 0;
      p.h = PLAYER_H;
      p.facing = 1;
      p.isSpectator = false;
      p.eliminated = false;
      p.finished = false;
      p.finishTime = null;
      p.violations = 0;
      p.coins = 0;
      p.collectedCoinIds = [];
      p.checkpointId = 0;
      p.checkpointX = spawn.x + offsetX;
      p.checkpointY = spawn.y;
      p.graceTimer = GRACE_DURATION;
    });
  }
  startMatch(mode, customRules, stageId, partyPlacements) {
    this.mode = mode;
    if (stageId) this.stageId = stageId;
    this.partyPlacements = partyPlacements ? [...partyPlacements] : [];
    this.stage = createStageBlueprint(this.stageId, this.partyPlacements);
    this.tick = 0;
    this.simTime = 0;
    this.timeRemaining = MATCH_DURATION_SEC;
    this.recentViolations = [];
    this.resetViolationCounts();
    if (customRules && customRules.length > 0) {
      this.setRules(customRules);
    } else if (this.rules.length < 10) {
      this.setRules(generateBalancedRuleSet("\u30EB\u30FC\u30EB\u30E1\u30FC\u30AB\u30FC"));
    }
    const spawn = this.stage.startSpawn;
    this.players.forEach((p, idx) => {
      const offsetX = idx % 4 * 32;
      p.x = spawn.x + offsetX;
      p.y = spawn.y;
      p.vx = 0;
      p.vy = 0;
      p.h = PLAYER_H;
      p.facing = 1;
      p.onGround = false;
      p.onWall = 0;
      p.onLadder = false;
      p.onIce = false;
      p.crouching = false;
      p.dashing = false;
      p.dashTimer = 0;
      p.dashCooldown = 0;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      p.wallKickLockTimer = 0;
      p.graceTimer = GRACE_DURATION;
      p.respawnFlashTimer = 0;
      p.checkpointId = 0;
      p.checkpointX = spawn.x + offsetX;
      p.checkpointY = spawn.y;
      p.coins = 0;
      p.collectedCoinIds = [];
      p.violations = 0;
      p.eliminated = false;
      p.finished = false;
      p.finishTime = null;
      p.currentFloorColor = "neutral";
      p.lastNonNeutralColor = "neutral";
      p.consecutiveJumps = 0;
      p.airInitialDir = 0;
      p.idleTime = 0;
      p.timeSinceJump = 99;
      p.warpCooldown = 0;
    });
    this.phase = "playing";
  }
  setInput(playerId, input) {
    this.inputs.set(playerId, { ...input });
  }
  step(dt) {
    const clampedDt = Math.min(dt, 0.05);
    this.tick++;
    this.simTime += clampedDt;
    this.updateStageGimmicks(clampedDt);
    if (this.phase === "playing") {
      this.timeRemaining = Math.max(0, this.timeRemaining - clampedDt);
      if (this.timeRemaining <= 0) {
        this.phase = "gameover";
        return;
      }
    }
    const prevXMap = /* @__PURE__ */ new Map();
    for (const p of this.players) {
      prevXMap.set(p.id, p.x);
    }
    for (const p of this.players) {
      if (p.isSpectator || p.eliminated || p.finished) continue;
      const input = p.isBot ? this.computeBotInput(p, clampedDt) : this.getPlayerInput(p.id);
      this.stepPlayer(p, input, clampedDt, prevXMap);
    }
    for (const inp of this.inputs.values()) {
      inp.jumpJustPressed = false;
      inp.dashJustPressed = false;
    }
    const now = this.simTime;
    this.recentViolations = this.recentViolations.filter((v) => now - v.timestamp < 4);
    if (this.phase === "playing") {
      const challengers = this.players.filter((p) => !p.isSpectator);
      if (challengers.length > 0) {
        const finishedCount = challengers.filter((p) => p.finished).length;
        const aliveCount = challengers.filter((p) => !p.eliminated).length;
        if (this.mode === "CLASSIC" || this.mode === "AI_CHALLENGE" || this.mode === "CHAOS" || this.mode === "RULE_MASTER") {
          const humanChallengers = challengers.filter((p) => !p.isBot);
          const allHumansDone = humanChallengers.length > 0 && humanChallengers.every((p) => p.finished || p.eliminated);
          if (allHumansDone || finishedCount === challengers.length) {
            this.phase = "gameover";
          }
        } else if (this.mode === "SURVIVAL") {
          if (finishedCount > 0 || aliveCount <= 0) {
            this.phase = "gameover";
          }
        } else if (this.mode === "COOP") {
          if (finishedCount === challengers.length) {
            this.phase = "gameover";
          }
        }
      }
    }
  }
  getPlayerInput(playerId) {
    return this.inputs.get(playerId) ?? {
      left: false,
      right: false,
      up: false,
      down: false,
      jump: false,
      jumpJustPressed: false,
      dash: false,
      dashJustPressed: false,
      crouch: false
    };
  }
  updateStageGimmicks(dt) {
    for (const plat2 of this.stage.platforms) {
      plat2.prevX = plat2.currX;
      plat2.prevY = plat2.currY;
      if (plat2.kind === "moving") {
        const phase = (plat2.phase ?? 0) + this.simTime * (plat2.moveSpeed ?? 1.4);
        const offset = Math.sin(phase) * (plat2.moveRange ?? 70);
        if (plat2.moveAxis === "y") {
          plat2.currY = plat2.y + offset;
        } else {
          plat2.currX = plat2.x + offset;
        }
      } else if (plat2.kind === "disappearing") {
        const cycle = (this.simTime + (plat2.phase ?? 0)) % 4.2;
        plat2.active = cycle < 2.75;
      } else if (plat2.kind === "rotating") {
        plat2.angle = Math.sin(this.simTime * (plat2.moveSpeed ?? 1.4)) * 0.34;
      } else if (plat2.kind === "falling") {
        if (plat2.fallState === "shaking") {
          plat2.fallTimer = (plat2.fallTimer ?? 0) + dt;
          if (plat2.fallTimer >= 0.52) {
            plat2.fallState = "fallen";
            plat2.active = false;
            plat2.fallTimer = 0;
          }
        } else if (plat2.fallState === "fallen") {
          plat2.fallTimer = (plat2.fallTimer ?? 0) + dt;
          if (plat2.fallTimer >= 2.8) {
            plat2.fallState = "idle";
            plat2.active = true;
            plat2.fallTimer = 0;
          }
        }
      }
    }
    for (const saw of this.stage.saws) {
      saw.angle += dt * 7.5;
      if (saw.moveRange && saw.moveSpeed) {
        const offset = Math.sin((saw.phase ?? 0) + this.simTime * saw.moveSpeed) * saw.moveRange;
        if (saw.moveAxis === "y") {
          saw.currX = saw.x;
          saw.currY = saw.y + offset;
        } else {
          saw.currX = saw.x + offset;
          saw.currY = saw.y;
        }
      } else {
        saw.currX = saw.x;
        saw.currY = saw.y;
      }
    }
    for (const sw of this.stage.switches) {
      let isPressed = false;
      for (const p of this.players) {
        if (p.isSpectator || p.eliminated) continue;
        if (p.x + p.w / 2 > sw.x && p.x - p.w / 2 < sw.x + sw.w && p.y >= sw.y - 6 && p.y <= sw.y + sw.h + 12) {
          isPressed = true;
          break;
        }
      }
      if (!isPressed) {
        for (const c of this.stage.crates) {
          if (c.x + c.w > sw.x && c.x < sw.x + sw.w && c.y + c.h >= sw.y - 4 && c.y <= sw.y + sw.h + 10) {
            isPressed = true;
            break;
          }
        }
      }
      sw.pressed = isPressed;
      for (const plat2 of this.stage.platforms) {
        if (plat2.kind === "door" && plat2.doorId === sw.doorId) {
          plat2.active = !sw.pressed;
        }
      }
    }
    for (const c of this.stage.crates) {
      c.vy += GRAVITY * dt;
      c.vx *= 0.84;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.x = Math.max(10, Math.min(WORLD_WIDTH - c.w - 10, c.x));
      for (const plat2 of this.stage.platforms) {
        if (!plat2.active || plat2.kind === "one_way_wall" || plat2.kind === "door") continue;
        if (c.x + c.w > plat2.currX && c.x < plat2.currX + plat2.w && c.y + c.h >= plat2.currY && c.y + c.h - c.vy * dt <= plat2.currY + 14) {
          c.y = plat2.currY - c.h;
          c.vy = 0;
          if (plat2.kind === "conveyor") {
            c.x += (plat2.conveyorSpeed ?? 120) * dt;
          }
        }
      }
      if (c.y > WORLD_HEIGHT + 80) {
        c.x = c.spawnX;
        c.y = c.spawnY;
        c.vx = 0;
        c.vy = 0;
      }
    }
    for (const l of this.stage.lasers) {
      const t = (this.simTime + l.phase) % l.period;
      l.active = t < l.onDuration;
      l.warning = !l.active && t > l.period - 0.65;
    }
    for (const tr of this.stage.trampolines) {
      if (tr.bounceAnim > 0) {
        tr.bounceAnim = Math.max(0, tr.bounceAnim - dt * 4.5);
      }
    }
  }
  stepPlayer(p, inp, dt, prevXMap) {
    const ctx = {};
    p.graceTimer = Math.max(0, p.graceTimer - dt);
    p.respawnFlashTimer = Math.max(0, p.respawnFlashTimer - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.wallKickLockTimer = Math.max(0, p.wallKickLockTimer - dt);
    p.warpCooldown = Math.max(0, p.warpCooldown - dt);
    p.timeSinceJump += dt;
    if (inp.jumpJustPressed) {
      p.jumpBufferTimer = 0.15;
    } else {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }
    const overlappingLadder = this.stage.ladders.find(
      (l) => p.x > l.x - 6 && p.x < l.x + l.w + 6 && p.y > l.y + 4 && p.y - p.h < l.y + l.h
    );
    if (overlappingLadder && (inp.up || inp.down && !p.onGround)) {
      p.onLadder = true;
      p.dashing = false;
    } else if (!overlappingLadder) {
      p.onLadder = false;
    }
    p.crouching = p.onGround && inp.crouch && !p.onLadder;
    p.h = p.crouching ? CROUCH_H : PLAYER_H;
    const moveDir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    if (moveDir !== 0 && p.wallKickLockTimer <= 0) {
      const prevFacing = p.facing;
      p.facing = moveDir > 0 ? 1 : -1;
      if (!p.onGround && !p.onLadder) {
        if (p.airInitialDir === 0) {
          p.airInitialDir = p.facing;
        } else if (p.airInitialDir !== p.facing && prevFacing !== p.facing) {
          ctx.justChangedAirDir = true;
        }
      }
    }
    if (inp.dashJustPressed && p.dashCooldown <= 0 && !p.onLadder) {
      p.dashing = true;
      p.dashTimer = 0.16;
      p.dashCooldown = 0.44;
      p.vx = p.facing * DASH_SPEED;
      p.vy = Math.min(p.vy, 0);
      ctx.justDashed = true;
      this.callbacks.onDash?.(p.id);
    }
    if (p.dashing) {
      p.dashTimer -= dt;
      if (p.dashTimer <= 0) {
        p.dashing = false;
        p.vx *= 0.68;
      }
    }
    if (p.onLadder) {
      p.vx = moveDir * MOVE_SPEED * 0.65;
      p.vy = ((inp.down ? 1 : 0) - (inp.up ? 1 : 0)) * LADDER_SPEED;
      if (p.jumpBufferTimer > 0) {
        p.onLadder = false;
        p.vy = JUMP_VEL * 0.9;
        p.jumpBufferTimer = 0;
        p.timeSinceJump = 0;
        p.consecutiveJumps++;
        ctx.justJumped = true;
        this.callbacks.onJump?.(p.id);
      }
    } else if (!p.dashing) {
      if (p.wallKickLockTimer <= 0) {
        const targetVx = p.crouching ? moveDir * MOVE_SPEED * 0.42 : moveDir * MOVE_SPEED;
        const accel = p.onIce ? 3.5 : p.onGround ? 24 : 15;
        p.vx += (targetVx - p.vx) * Math.min(1, accel * dt);
      }
      if (!inp.jump && p.vy < -220) {
        p.vy *= 0.78;
      }
      const grav = p.vy > 0 ? GRAVITY * FALL_GRAVITY_MULT : GRAVITY;
      p.vy += grav * dt;
      if (p.onWall !== 0 && p.vy > 130) {
        p.vy = 130;
      }
      if (p.vy > 860) p.vy = 860;
    }
    if (p.onGround) {
      p.coyoteTimer = 0.13;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }
    if (p.jumpBufferTimer > 0 && !p.onLadder) {
      if (p.coyoteTimer > 0) {
        p.vy = JUMP_VEL;
        p.onGround = false;
        p.coyoteTimer = 0;
        p.jumpBufferTimer = 0;
        p.timeSinceJump = 0;
        p.airInitialDir = moveDir !== 0 ? moveDir > 0 ? 1 : -1 : 0;
        p.consecutiveJumps++;
        ctx.justJumped = true;
        this.callbacks.onJump?.(p.id);
      } else if (p.onWall !== 0) {
        p.vy = WALL_KICK_VY;
        p.vx = -p.onWall * WALL_KICK_VX;
        p.facing = p.onWall === 1 ? -1 : 1;
        p.wallKickLockTimer = 0.11;
        p.jumpBufferTimer = 0;
        p.timeSinceJump = 0;
        p.airInitialDir = p.facing;
        p.consecutiveJumps++;
        ctx.justJumped = true;
        ctx.justWallKicked = true;
        this.callbacks.onJump?.(p.id);
      }
    }
    const prevX = p.x;
    const prevY = p.y;
    const wasOnGround = p.onGround;
    p.x += p.vx * dt;
    p.x = Math.max(PLAYER_W / 2, Math.min(WORLD_WIDTH - PLAYER_W / 2, p.x));
    p.onWall = 0;
    for (const plat2 of this.stage.platforms) {
      if (!plat2.active) continue;
      const pLeft = p.x - p.w / 2;
      const pRight = p.x + p.w / 2;
      const pTop = p.y - p.h;
      const pBot = p.y;
      if (pBot > plat2.currY + 8 && pTop < plat2.currY + plat2.h - 4) {
        if (plat2.kind === "one_way_wall") {
          if (plat2.oneWayDir === 1 && p.vx < 0 && prevX - p.w / 2 >= plat2.currX + plat2.w - 6 && pLeft < plat2.currX + plat2.w) {
            p.x = plat2.currX + plat2.w + p.w / 2;
            p.vx = 0;
          } else if (plat2.oneWayDir === -1 && p.vx > 0 && prevX + p.w / 2 <= plat2.currX + 6 && pRight > plat2.currX) {
            p.x = plat2.currX - p.w / 2;
            p.vx = 0;
          }
          continue;
        }
        if (pRight > plat2.currX && pLeft < plat2.currX + plat2.w) {
          if (prevX <= plat2.currX) {
            p.x = plat2.currX - p.w / 2;
            p.vx = 0;
            if (!p.onGround) p.onWall = 1;
          } else if (prevX >= plat2.currX + plat2.w) {
            p.x = plat2.currX + plat2.w + p.w / 2;
            p.vx = 0;
            if (!p.onGround) p.onWall = -1;
          }
        }
      }
    }
    for (const c of this.stage.crates) {
      const pLeft = p.x - p.w / 2;
      const pRight = p.x + p.w / 2;
      const pTop = p.y - p.h;
      const pBot = p.y;
      if (pRight > c.x && pLeft < c.x + c.w && pBot > c.y + 8 && pTop < c.y + c.h) {
        if (prevX < c.x) {
          c.vx = Math.max(c.vx, 150);
          p.x = c.x - p.w / 2;
        } else if (prevX > c.x + c.w) {
          c.vx = Math.min(c.vx, -150);
          p.x = c.x + c.w + p.w / 2;
        }
      }
    }
    p.y += p.vy * dt;
    p.onGround = false;
    p.onIce = false;
    let landedColor = null;
    for (const plat2 of this.stage.platforms) {
      if (!plat2.active || plat2.kind === "one_way_wall") continue;
      const pLeft = p.x - p.w / 2 + 3;
      const pRight = p.x + p.w / 2 - 3;
      if (pRight > plat2.currX && pLeft < plat2.currX + plat2.w) {
        const surfaceY = plat2.kind === "rotating" ? plat2.currY + (p.x - (plat2.currX + plat2.w / 2)) * Math.tan(plat2.angle) : plat2.currY;
        if (p.vy >= 0 && prevY <= surfaceY + 14 && p.y >= surfaceY) {
          p.y = surfaceY;
          p.vy = 0;
          p.onGround = true;
          p.airInitialDir = 0;
          p.currentFloorColor = plat2.color;
          landedColor = plat2.color;
          if (plat2.kind === "moving") {
            p.x += plat2.currX - plat2.prevX;
            p.y += plat2.currY - plat2.prevY;
          } else if (plat2.kind === "conveyor") {
            p.x += (plat2.conveyorSpeed ?? 120) * dt;
          } else if (plat2.kind === "rotating") {
            p.x += Math.sin(plat2.angle) * 210 * dt;
          } else if (plat2.kind === "ice") {
            p.onIce = true;
          } else if (plat2.kind === "falling" && plat2.fallState === "idle") {
            plat2.fallState = "shaking";
            plat2.fallTimer = 0;
          }
        } else if (p.vy < 0 && prevY - p.h >= plat2.currY + plat2.h - 12 && p.y - p.h < plat2.currY + plat2.h) {
          p.y = plat2.currY + plat2.h + p.h;
          p.vy = 0;
        }
      }
    }
    for (const c of this.stage.crates) {
      if (p.vy >= 0 && p.x + p.w / 2 > c.x + 2 && p.x - p.w / 2 < c.x + c.w - 2 && prevY <= c.y + 12 && p.y >= c.y) {
        p.y = c.y;
        p.vy = 0;
        p.onGround = true;
        p.currentFloorColor = "neutral";
      }
    }
    if (p.onGround && !wasOnGround && landedColor) {
      ctx.justLandedColor = landedColor;
      ctx.previousNonNeutralColor = p.lastNonNeutralColor;
      if (landedColor !== "neutral") {
        p.lastNonNeutralColor = landedColor;
      }
    }
    if (p.onGround && p.timeSinceJump > 0.72) {
      p.consecutiveJumps = 0;
    }
    const movedDist = Math.hypot(p.x - prevX, p.y - prevY);
    if (movedDist < 0.7 && p.onGround) {
      p.idleTime += dt;
    } else {
      p.idleTime = 0;
    }
    for (const tr of this.stage.trampolines) {
      if (p.x + p.w / 2 > tr.x && p.x - p.w / 2 < tr.x + tr.w && p.y >= tr.y && p.y <= tr.y + tr.h + 10 && p.vy >= -40) {
        p.vy = -tr.power;
        p.onGround = false;
        tr.bounceAnim = 1;
        ctx.justUsedTrampoline = true;
        this.callbacks.onBounce?.(p.id);
      }
    }
    if (p.warpCooldown <= 0) {
      for (const w of this.stage.warps) {
        if (Math.hypot(p.x - w.x, p.y - p.h / 2 - w.y) < 30) {
          p.x = w.targetX;
          p.y = w.targetY;
          p.vy = -140;
          p.warpCooldown = 1.4;
          ctx.justWarped = true;
          this.callbacks.onWarp?.(p.id);
          break;
        }
      }
    }
    for (const coin of this.stage.coins) {
      if (p.collectedCoinIds.includes(coin.id)) continue;
      if (Math.hypot(p.x - coin.x, p.y - p.h / 2 - coin.y) < coin.r + 20) {
        p.collectedCoinIds.push(coin.id);
        p.coins++;
        ctx.justCollectedCoin = true;
        this.callbacks.onCoin?.(p.id, coin.id);
      }
    }
    for (const cp of this.stage.checkpoints) {
      if (cp.id > p.checkpointId && Math.hypot(p.x - cp.x, p.y - cp.y) < 48) {
        p.checkpointId = cp.id;
        p.checkpointX = cp.x;
        p.checkpointY = cp.y - 4;
        this.callbacks.onCheckpoint?.(p.id, cp.id);
      }
    }
    const myPrevX = prevXMap.get(p.id) ?? prevX;
    for (const other of this.players) {
      if (other.id === p.id || other.isSpectator || other.eliminated || other.finished) continue;
      const otherPrevX = prevXMap.get(other.id) ?? other.x;
      if (Math.abs(p.y - other.y) < 95 && myPrevX < otherPrevX - 4 && p.x > other.x + 4) {
        ctx.justOvertakenPlayer = true;
        break;
      }
    }
    let hitHazard = p.y > WORLD_HEIGHT + 45;
    if (!hitHazard) {
      for (const sp of this.stage.spikes) {
        if (p.x + p.w / 2 > sp.x + 4 && p.x - p.w / 2 < sp.x + sp.w - 4 && p.y > sp.y + 4 && p.y - p.h < sp.y + sp.h) {
          hitHazard = true;
          break;
        }
      }
    }
    if (!hitHazard) {
      for (const saw of this.stage.saws) {
        const cx = Math.max(p.x - p.w / 2, Math.min(saw.currX, p.x + p.w / 2));
        const cy = Math.max(p.y - p.h, Math.min(saw.currY, p.y));
        if (Math.hypot(saw.currX - cx, saw.currY - cy) < saw.r - 3) {
          hitHazard = true;
          break;
        }
      }
    }
    if (!hitHazard) {
      for (const l of this.stage.lasers) {
        if (!l.active) continue;
        const minX = Math.min(l.x1, l.x2) - 6;
        const maxX = Math.max(l.x1, l.x2) + 6;
        const minY = Math.min(l.y1, l.y2);
        const maxY = Math.max(l.y1, l.y2);
        if (p.x + p.w / 2 > minX && p.x - p.w / 2 < maxX && p.y > minY && p.y - p.h < maxY) {
          hitHazard = true;
          break;
        }
      }
    }
    if (hitHazard) {
      this.respawnPlayer(p);
      return;
    }
    if (this.phase === "playing") {
      const violated = evaluateRulesForPlayer(p, this.players, this.rules, ctx);
      if (violated.length > 0) {
        this.triggerViolation(p, violated);
        return;
      }
    }
    const g = this.stage.goal;
    if (this.phase === "playing" && p.x + p.w / 2 > g.x && p.x - p.w / 2 < g.x + g.w && p.y > g.y && p.y - p.h < g.y + g.h) {
      p.finished = true;
      p.finishTime = MATCH_DURATION_SEC - this.timeRemaining;
      p.vx = 0;
      p.vy = 0;
      this.callbacks.onGoal?.(p.id);
    }
  }
  triggerViolation(p, ruleNumbers) {
    p.violations++;
    for (const num of ruleNumbers) {
      this.ruleViolationCounts[num] = (this.ruleViolationCounts[num] ?? 0) + 1;
    }
    const ev = {
      id: this.violationSeq++,
      playerId: p.id,
      playerName: p.name,
      ruleNumbers,
      x: p.x,
      y: p.y - p.h / 2,
      timestamp: this.simTime
    };
    this.recentViolations.push(ev);
    this.callbacks.onViolation?.(ev);
    if (this.mode === "SURVIVAL" && p.violations >= 3) {
      p.eliminated = true;
      p.vx = 0;
      p.vy = 0;
    } else {
      this.respawnPlayer(p);
    }
  }
  respawnPlayer(p) {
    p.x = p.checkpointX;
    p.y = p.checkpointY;
    p.vx = 0;
    p.vy = 0;
    p.dashing = false;
    p.onLadder = false;
    p.graceTimer = GRACE_DURATION;
    p.respawnFlashTimer = 0.7;
    p.idleTime = 0;
    p.consecutiveJumps = 0;
    p.airInitialDir = 0;
    p.timeSinceJump = 99;
    p.currentFloorColor = "neutral";
    p.lastNonNeutralColor = "neutral";
  }
  computeBotInput(p, dt) {
    const inp = {
      left: false,
      right: false,
      up: false,
      down: false,
      jump: false,
      jumpJustPressed: false,
      dash: false,
      dashJustPressed: false,
      crouch: false
    };
    p.botJumpTimer -= dt;
    if (this.phase !== "playing") {
      const patrolMin = 380;
      const patrolMax = 1210;
      if (p.x < patrolMin) p.botRoute = 1;
      else if (p.x > patrolMax) p.botRoute = 0;
      if (p.botRoute === 1) inp.right = true;
      else inp.left = true;
      if (p.botJumpTimer <= 0 && (p.onGround || p.onWall !== 0)) {
        inp.jump = true;
        inp.jumpJustPressed = true;
        p.botJumpTimer = 0.85 + Math.random() * 1.1;
      }
      if (p.dashCooldown <= 0 && Math.random() < 8e-3) {
        inp.dash = true;
        inp.dashJustPressed = true;
      }
      return inp;
    }
    const targetX = this.stage.goal.x + 30;
    if (p.x < targetX - 10) inp.right = true;
    else inp.left = true;
    const nearLadder = this.stage.ladders.find(
      (l) => Math.abs(p.x - (l.x + l.w / 2)) < 28 && p.y > l.y + 12 && p.y <= l.y + l.h + 15
    );
    if (nearLadder && (p.botRoute === 2 || p.x > 1310)) {
      inp.up = true;
      inp.right = false;
    }
    if (p.botJumpTimer <= 0 && (p.onGround || p.onWall !== 0)) {
      inp.jump = true;
      inp.jumpJustPressed = true;
      p.botJumpTimer = 0.65 + Math.random() * 0.6;
    }
    if (p.dashCooldown <= 0 && Math.random() < 0.015) {
      inp.dash = true;
      inp.dashJustPressed = true;
    }
    return inp;
  }
  getSnapshot(forPlayerId) {
    const canSeeRules = this.phase === "gameover" || this.mode === "RULE_MASTER" && Boolean(forPlayerId && this.players.find((p) => p.id === forPlayerId)?.isSpectator);
    return {
      tick: this.tick,
      timeRemaining: this.timeRemaining,
      matchDuration: MATCH_DURATION_SEC,
      mode: this.mode,
      phase: this.phase,
      stageId: this.stageId,
      roomCode: this.roomCode,
      isOnline: this.isOnline,
      isPublic: this.isPublic,
      cpuEnabled: this.cpuEnabled,
      hostId: this.hostId,
      ruleMakerId: this.ruleMakerId,
      ruleCount: this.rules.length,
      ruleProgressCount: this.ruleProgressCount,
      readyPlayerIds: Array.from(this.readyPlayerIds),
      partyPlacements: [...this.partyPlacements],
      players: this.players.map((p) => ({
        ...p,
        collectedCoinIds: [...p.collectedCoinIds]
      })),
      platforms: this.stage.platforms.map((pl) => ({
        id: pl.id,
        currX: pl.currX,
        currY: pl.currY,
        angle: pl.angle,
        active: pl.active,
        fallState: pl.fallState
      })),
      saws: this.stage.saws.map((s) => ({
        id: s.id,
        currX: s.currX,
        currY: s.currY,
        angle: s.angle
      })),
      lasers: this.stage.lasers.map((l) => ({
        id: l.id,
        active: l.active,
        warning: l.warning
      })),
      switches: this.stage.switches.map((s) => ({
        id: s.id,
        pressed: s.pressed
      })),
      crates: this.stage.crates.map((c) => ({
        id: c.id,
        x: c.x,
        y: c.y
      })),
      trampolines: this.stage.trampolines.map((t) => ({
        id: t.id,
        bounceAnim: t.bounceAnim
      })),
      recentViolations: [...this.recentViolations],
      ruleViolationCounts: { ...this.ruleViolationCounts },
      revealedRules: canSeeRules ? this.rules.map((r) => ({ ...r })) : null
    };
  }
};
export {
  GameSimulation,
  PRESET_RULE_POOL,
  STAGE_CATALOG,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  createLobbyBlueprint,
  createStageBlueprint,
  evaluateRulesForPlayer,
  generateBalancedRuleSet,
  parseJapaneseRule
};
