(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-XhOouk/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-XhOouk/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim(), 1);

  // src/shared/stageData.ts
  var WORLD_WIDTH = 1600;
  var WORLD_HEIGHT = 900;
  var COLOR_PALETTE = {
    red: { fill: 16731482, border: 10033947, label: "\u8D64", css: "#ff4d5a" },
    blue: { fill: 3900150, border: 1920728, label: "\u9752", css: "#3b82f6" },
    yellow: { fill: 16436245, border: 10576391, label: "\u9EC4", css: "#facc15" },
    green: { fill: 2278750, border: 1409085, label: "\u7DD1", css: "#22c55e" },
    purple: { fill: 11032055, border: 7020968, label: "\u7D2B", css: "#a855f7" },
    white: { fill: 16777215, border: 6583435, label: "\u767D", css: "#ffffff" },
    black: { fill: 3359061, border: 988970, label: "\u9ED2", css: "#334155" },
    neutral: { fill: 8702998, border: 4153874, label: "\u6A19\u6E96", css: "#84cc16" }
  };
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

  // src/net/clientNet.ts
  var ClientNet = class {
    localSim;
    isOnline = false;
    localPlayerId = "local_player";
    localPlayerName = "P1";
    roomCode = "POP01";
    latestSnapshot;
    ws = null;
    reconnectTimer = null;
    events;
    lastSentInputTime = 0;
    constructor(events = {}) {
      this.events = events;
      this.localSim = new GameSimulation({
        onViolation: (ev) => this.events.onViolation?.(ev),
        onCheckpoint: (pid, cp) => this.events.onCheckpoint?.(pid, cp),
        onCoin: (pid, cid) => this.events.onCoin?.(pid, cid),
        onBounce: (pid) => this.events.onBounce?.(pid),
        onWarp: (pid) => this.events.onWarp?.(pid),
        onGoal: (pid) => this.events.onGoal?.(pid),
        onJump: (pid) => this.events.onJump?.(pid),
        onDash: (pid) => this.events.onDash?.(pid)
      });
      try {
        const params = new URLSearchParams(window.location.search);
        const urlRoom = params.get("room");
        if (urlRoom) {
          this.roomCode = urlRoom.toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 10) || "POP01";
        }
      } catch {
      }
      this.localSim.roomCode = this.roomCode;
      this.localSim.addPlayer(this.localPlayerId, this.localPlayerName, false, false);
      this.localSim.fillBots(4);
      this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
    }
    async tryConnectOnline(roomCode = this.roomCode, nickname = this.localPlayerName) {
      this.localPlayerName = (nickname || "P1").slice(0, 12);
      this.roomCode = (roomCode || "POP01").toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 10) || "POP01";
      this.localSim.roomCode = this.roomCode;
      const localP = this.localSim.players.find((p) => p.id === this.localPlayerId);
      if (localP) localP.name = this.localPlayerName;
      const hasBackend = Boolean(window.__NR_SERVER__);
      if (!hasBackend) {
        this.isOnline = false;
        this.events.onConnectionChange?.(false, this.roomCode);
        return false;
      }
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.close();
      }
      this.openWebSocket();
      return true;
    }
    openWebSocket() {
      if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
        return;
      }
      const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
      const url = `${proto}//${window.location.host}/ws`;
      try {
        const ws = new WebSocket(url);
        this.ws = ws;
        ws.onopen = () => {
          this.isOnline = true;
          ws.send(
            JSON.stringify({
              type: "join",
              roomCode: this.roomCode,
              name: this.localPlayerName,
              playerId: this.localPlayerId
            })
          );
          this.events.onConnectionChange?.(true, this.roomCode);
        };
        ws.onmessage = (evt) => {
          try {
            const msg = JSON.parse(evt.data);
            if (msg.type === "welcome") {
              this.localPlayerId = msg.playerId;
              this.roomCode = msg.roomCode;
              this.events.onConnectionChange?.(true, this.roomCode);
            } else if (msg.type === "snapshot") {
              this.latestSnapshot = msg.snapshot;
              this.latestSnapshot.isOnline = true;
              this.events.onSnapshot?.(this.latestSnapshot);
            } else if (msg.type === "violation") {
              this.events.onViolation?.(msg.event);
            } else if (msg.type === "sfx") {
              if (msg.sfx === "goal") this.events.onGoal?.(msg.playerId);
              if (msg.sfx === "checkpoint") this.events.onCheckpoint?.(msg.playerId, 1);
              if (msg.sfx === "coin") this.events.onCoin?.(msg.playerId, 1);
              if (msg.sfx === "bounce") this.events.onBounce?.(msg.playerId);
              if (msg.sfx === "warp") this.events.onWarp?.(msg.playerId);
            }
          } catch {
          }
        };
        ws.onclose = () => {
          if (this.isOnline) {
            this.isOnline = false;
            this.events.onConnectionChange?.(false, this.roomCode);
            if (this.reconnectTimer === null) {
              this.reconnectTimer = window.setTimeout(() => {
                this.reconnectTimer = null;
                this.openWebSocket();
              }, 2500);
            }
          }
        };
        ws.onerror = () => {
          ws.close();
        };
      } catch {
        this.isOnline = false;
      }
    }
    sendInput(input) {
      this.localSim.setInput(this.localPlayerId, input);
      if (this.isOnline && this.ws?.readyState === WebSocket.OPEN) {
        const now = performance.now();
        if (input.jumpJustPressed || input.dashJustPressed || now - this.lastSentInputTime > 32) {
          this.lastSentInputTime = now;
          this.ws.send(JSON.stringify({ type: "input", input }));
        }
      }
    }
    updateRoomSettings(opts) {
      this.localSim.updateRoomSettings(opts);
      if (this.isOnline && this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: "update_room_settings", ...opts }));
      } else {
        this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
        this.events.onSnapshot?.(this.latestSnapshot);
      }
    }
    toggleReady() {
      this.localSim.toggleReady(this.localPlayerId);
      if (this.isOnline && this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: "toggle_ready" }));
      } else {
        this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
        this.events.onSnapshot?.(this.latestSnapshot);
      }
    }
    setRuleProgress(count) {
      this.localSim.setRuleProgress(count);
      if (this.isOnline && this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: "set_rule_progress", count }));
      } else {
        this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
        this.events.onSnapshot?.(this.latestSnapshot);
      }
    }
    returnToLobby() {
      if (this.isOnline && this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: "return_lobby" }));
        return;
      }
      this.localSim.returnToLobby();
      this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
      this.events.onSnapshot?.(this.latestSnapshot);
    }
    startMatch(mode, customRules, nickname, roomCode, stageId) {
      if (nickname) this.localPlayerName = nickname;
      if (roomCode) this.roomCode = roomCode;
      if (this.isOnline && this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(
          JSON.stringify({
            type: "start_match",
            mode,
            rules: customRules,
            name: this.localPlayerName,
            stageId: stageId ?? this.latestSnapshot.stageId
          })
        );
        return;
      }
      this.localSim.roomCode = this.roomCode;
      const isSpectator = mode === "RULE_MASTER";
      const existing = this.localSim.players.find((p) => p.id === this.localPlayerId);
      if (existing) {
        existing.name = this.localPlayerName;
        existing.isSpectator = isSpectator;
      } else {
        this.localSim.addPlayer(this.localPlayerId, this.localPlayerName, false, isSpectator);
      }
      if (this.localSim.cpuEnabled) {
        this.localSim.fillBots(4);
      }
      this.localSim.startMatch(mode, customRules, stageId ?? this.localSim.stageId);
      this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
      this.events.onSnapshot?.(this.latestSnapshot);
    }
    async parseRuleWithServerOrLocal(text, existing) {
      if (this.isOnline) {
        try {
          const res = await fetch("/api/rules/parse", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, existing })
          });
          if (res.ok) {
            return await res.json();
          }
        } catch {
        }
      }
      return parseJapaneseRule(text, existing);
    }
    async generateRulesWithServerOrLocal(authorName) {
      if (this.isOnline) {
        try {
          const res = await fetch("/api/rules/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ authorName })
          });
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data?.rules) && data.rules.length > 0) {
              return data.rules;
            }
          }
        } catch {
        }
      }
      return generateBalancedRuleSet(authorName);
    }
    stepLocal(dt) {
      if (!this.isOnline) {
        this.localSim.step(dt);
        this.latestSnapshot = this.localSim.getSnapshot(this.localPlayerId);
      }
      return this.latestSnapshot;
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim(), 1);
  var IDLE_SCALE = 0.27;
  var RUN_SCALE = 0.34;
  var GameScene = class extends import_phaser.default.Scene {
    net;
    onToggleNotebook;
    onSnapshotUpdate;
    onLobbyOpenRuleMaker;
    onLobbyClickStart;
    blueprint = createLobbyBlueprint();
    currentBlueprintKey = "";
    stageGraphics;
    fxGraphics;
    bgImage;
    // Lobby world decorations & interactive labels
    lobbyLayer;
    lobbyRuleProgressText;
    playerVisuals = /* @__PURE__ */ new Map();
    coinSprites = /* @__PURE__ */ new Map();
    checkpointSprites = /* @__PURE__ */ new Map();
    trampolineSprites = /* @__PURE__ */ new Map();
    crateSprites = /* @__PURE__ */ new Map();
    goalSprite;
    keys;
    prevJumpDown = false;
    prevDashDown = false;
    prevGamepadJump = false;
    prevGamepadDash = false;
    redFlashAlpha = 0;
    numberFragments = [];
    dustPuffs = [];
    isPaused = false;
    isTypingInDom = false;
    elapsed = 0;
    constructor() {
      super("GameScene");
    }
    init(data) {
      this.net = data.net;
      this.onToggleNotebook = data.onToggleNotebook;
      this.onSnapshotUpdate = data.onSnapshotUpdate;
      this.onLobbyOpenRuleMaker = data.onLobbyOpenRuleMaker;
      this.onLobbyClickStart = data.onLobbyClickStart;
      this.isPaused = false;
      this.redFlashAlpha = 0;
      this.numberFragments = [];
      this.dustPuffs = [];
      this.playerVisuals.clear();
      this.coinSprites.clear();
      this.checkpointSprites.clear();
      this.trampolineSprites.clear();
      this.crateSprites.clear();
      this.currentBlueprintKey = "";
    }
    preload() {
      this.load.image("cartoon_bg", "assets/backgrounds/cartoon_sky_bg.png");
      this.load.image("animal_idle", "assets/sprites/animal_runner.png");
      this.load.spritesheet("animal_run", "assets/sprites/animal_runner_run_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("goal_gate", "assets/sprites/goal_gate.png");
      this.load.spritesheet("checkpoint", "assets/sprites/checkpoint_beacon_2x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("lab_coin", "assets/sprites/lab_coin.png");
      this.load.image("spring_pad", "assets/sprites/spring_pad.png");
      this.load.image("lab_crate", "assets/sprites/lab_crate.png");
    }
    create() {
      this.bgImage = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, "cartoon_bg");
      this.bgImage.setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT);
      this.bgImage.setDepth(0);
      if (!this.anims.exists("animal_run_loop")) {
        this.anims.create({
          key: "animal_run_loop",
          frames: this.anims.generateFrameNumbers("animal_run", { start: 0, end: 23 }),
          frameRate: 18,
          repeat: -1
        });
      }
      this.stageGraphics = this.add.graphics();
      this.stageGraphics.setDepth(10);
      this.lobbyLayer = this.add.container(0, 0);
      this.lobbyLayer.setDepth(11);
      this.buildLobbyDecorations();
      this.fxGraphics = this.add.graphics();
      this.fxGraphics.setDepth(32);
      this.syncStageBlueprint(this.net.latestSnapshot);
      if (this.input.keyboard) {
        this.keys = {
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A, false),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D, false),
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W, false),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S, false),
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT, false),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT, false),
          up: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP, false),
          down: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN, false),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE, false),
          shift: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT, false)
        };
      }
      const onKeyDown = (e) => {
        const tag = e.target?.tagName;
        this.isTypingInDom = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
        if (e.key === "Tab") {
          e.preventDefault();
          this.onToggleNotebook?.();
        }
      };
      const onFocusIn = (e) => {
        const tag = e.target?.tagName;
        this.isTypingInDom = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      };
      const onFocusOut = () => {
        this.isTypingInDom = false;
      };
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("focusin", onFocusIn);
      window.addEventListener("focusout", onFocusOut);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("focusin", onFocusIn);
        window.removeEventListener("focusout", onFocusOut);
        this.scale.off("resize", this.updateCameraFit, this);
      });
      this.scale.on("resize", this.updateCameraFit, this);
      this.updateCameraFit();
    }
    buildLobbyDecorations() {
      this.lobbyLayer.removeAll(true);
      const slogan = this.add.text(WORLD_WIDTH / 2, 838, "THERE ARE NO RULES.", {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: "42px",
        fontStyle: "bold",
        color: "#fffbeb",
        stroke: "#3f2e18",
        strokeThickness: 7,
        letterSpacing: 4
      });
      slogan.setOrigin(0.5, 0.5);
      this.lobbyLayer.add(slogan);
      const rmHit = this.add.rectangle(165, 650, 220, 240, 0, 1e-3).setInteractive({ useHandCursor: true });
      rmHit.on("pointerdown", () => this.onLobbyOpenRuleMaker?.());
      this.lobbyLayer.add(rmHit);
      const rmTitle = this.add.text(165, 588, "RULE MAKER", {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#1e293b",
        strokeThickness: 6
      });
      rmTitle.setOrigin(0.5, 0.5);
      this.lobbyLayer.add(rmTitle);
      const rmSub = this.add.text(165, 618, "\u30EB\u30FC\u30EB\u4F5C\u6210\u5BA4", {
        fontFamily: "'Chakra Petch', 'Hiragino Kaku Gothic ProN', sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fef08a",
        stroke: "#1e293b",
        strokeThickness: 4
      });
      rmSub.setOrigin(0.5, 0.5);
      this.lobbyLayer.add(rmSub);
      const rmProg = this.add.text(165, 668, "0 / 10", {
        fontFamily: "'Space Mono', monospace",
        fontSize: "32px",
        fontStyle: "bold",
        color: "#0f172a",
        backgroundColor: "#fef08a",
        padding: { x: 14, y: 4 }
      });
      rmProg.setOrigin(0.5, 0.5);
      this.lobbyRuleProgressText = rmProg;
      this.lobbyLayer.add(rmProg);
      const practiceSign = this.add.text(800, 265, "PRACTICE AREA  \u2014  \u7DF4\u7FD2\u30A2\u30B9\u30EC\u30C1\u30C3\u30AF", {
        fontFamily: "'Chakra Petch', 'Hiragino Kaku Gothic ProN', sans-serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#ffffff",
        backgroundColor: "rgba(15, 23, 42, 0.72)",
        padding: { x: 18, y: 7 }
      });
      practiceSign.setOrigin(0.5, 0.5);
      this.lobbyLayer.add(practiceSign);
      const startHit = this.add.rectangle(1445, 665, 190, 220, 0, 1e-3).setInteractive({ useHandCursor: true });
      startHit.on("pointerdown", () => this.onLobbyClickStart?.());
      this.lobbyLayer.add(startHit);
      const startTitle = this.add.text(1445, 595, "START", {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: "36px",
        fontStyle: "bold",
        color: "#fef08a",
        stroke: "#991b1b",
        strokeThickness: 7
      });
      startTitle.setOrigin(0.5, 0.5);
      this.lobbyLayer.add(startTitle);
      const startSub = this.add.text(1445, 636, "\u8A66\u5408\u958B\u59CB\u30B2\u30FC\u30C8", {
        fontFamily: "'Chakra Petch', 'Hiragino Kaku Gothic ProN', sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#1e293b",
        strokeThickness: 4
      });
      startSub.setOrigin(0.5, 0.5);
      this.lobbyLayer.add(startSub);
    }
    syncStageBlueprint(snap) {
      const isLobby = snap.phase === "lobby" || snap.phase === "rule_editor";
      const key = isLobby ? "LOBBY" : `STAGE_${snap.stageId}_${snap.partyPlacements.map((p) => `${p.slotId}:${p.partType}`).join(",")}`;
      if (key === this.currentBlueprintKey) return;
      this.currentBlueprintKey = key;
      for (const sp of this.coinSprites.values()) sp.destroy();
      for (const sp of this.checkpointSprites.values()) sp.destroy();
      for (const sp of this.trampolineSprites.values()) sp.destroy();
      for (const sp of this.crateSprites.values()) sp.destroy();
      this.coinSprites.clear();
      this.checkpointSprites.clear();
      this.trampolineSprites.clear();
      this.crateSprites.clear();
      this.goalSprite?.destroy();
      this.goalSprite = void 0;
      this.blueprint = isLobby ? createLobbyBlueprint() : createStageBlueprint(snap.stageId, snap.partyPlacements);
      this.lobbyLayer.setVisible(isLobby);
      if (!isLobby) {
        const g = this.blueprint.goal;
        this.goalSprite = this.add.image(g.x + g.w / 2, g.y + g.h, "goal_gate");
        this.goalSprite.setOrigin(0.5, 1);
        this.goalSprite.setScale(0.35);
        this.goalSprite.setDepth(12);
      }
      for (const cp of this.blueprint.checkpoints) {
        const sp = this.add.sprite(cp.x, cp.y, "checkpoint", 0);
        sp.setOrigin(0.5, 1);
        sp.setScale(0.17);
        sp.setDepth(12);
        this.checkpointSprites.set(cp.id, sp);
      }
      for (const tr of this.blueprint.trampolines) {
        const sp = this.add.image(tr.x + tr.w / 2, tr.y + tr.h, "spring_pad");
        sp.setOrigin(0.5, 1);
        sp.setScale(0.2);
        sp.setDepth(13);
        this.trampolineSprites.set(tr.id, sp);
      }
      for (const cr of this.blueprint.crates) {
        const sp = this.add.image(cr.x + cr.w / 2, cr.y + cr.h / 2, "lab_crate");
        sp.setDisplaySize(cr.w, cr.h);
        sp.setDepth(14);
        this.crateSprites.set(cr.id, sp);
      }
      for (const coin of this.blueprint.coins) {
        const sp = this.add.image(coin.x, coin.y, "lab_coin");
        sp.setScale(0.125);
        sp.setDepth(15);
        this.coinSprites.set(coin.id, sp);
      }
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    /**
     * Comical Failure Animation: dissolves the character into flying NUMBER FRAGMENTS
     * (e.g., "04", "07") plus bright cartoon smoke puffs!
     */
    triggerViolationEffect(ev) {
      const isLocal = ev.playerId === this.net.localPlayerId;
      if (isLocal) {
        this.redFlashAlpha = 0.32;
        this.cameras.main.shake(180, 7e-3);
      }
      const nums = ev.ruleNumbers.map((n) => String(n).padStart(2, "0"));
      const count = 14;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const spd = 95 + Math.random() * 195;
        const label = nums[i % nums.length];
        const txt = this.add.text(ev.x, ev.y, label, {
          fontFamily: "'Space Mono', monospace",
          fontSize: `${18 + Math.floor(Math.random() * 14)}px`,
          fontStyle: "bold",
          color: i % 2 === 0 ? "#ffffff" : "#fef08a",
          stroke: "#dc2626",
          strokeThickness: 5
        });
        txt.setOrigin(0.5, 0.5);
        txt.setDepth(35);
        this.numberFragments.push({
          textObj: txt,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 110,
          vr: (Math.random() - 0.5) * 8,
          life: 0.9 + Math.random() * 0.35,
          maxLife: 1.25
        });
      }
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 40 + Math.random() * 120;
        this.dustPuffs.push({
          x: ev.x,
          y: ev.y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 30,
          r: 8 + Math.random() * 10,
          color: i % 2 === 0 ? 16777215 : 16557477,
          life: 0.55,
          maxLife: 0.55
        });
      }
    }
    spawnDust(x, y, color = 16777215, count = 4) {
      for (let i = 0; i < count; i++) {
        this.dustPuffs.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y - 4,
          vx: (Math.random() - 0.5) * 85,
          vy: -25 - Math.random() * 55,
          r: 5 + Math.random() * 5,
          color,
          life: 0.34,
          maxLife: 0.34
        });
      }
    }
    stepDeterministic(seconds) {
      const stepSize = 1 / 60;
      let remaining = seconds;
      while (remaining > 1e-4) {
        const dt = Math.min(stepSize, remaining);
        const snap = this.net.stepLocal(dt);
        this.onSnapshotUpdate?.(snap);
        remaining -= dt;
      }
      this.renderSnapshot(this.net.latestSnapshot, 0.016);
    }
    updateCameraFit() {
      const cam = this.cameras.main;
      if (!cam) return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      const topHudReserve = Math.min(50, vh * 0.09);
      const availH = Math.max(200, vh - topHudReserve);
      const zoom = Math.min(vw / WORLD_WIDTH, availH / WORLD_HEIGHT);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - topHudReserve / 2 / zoom);
    }
    readPlayerInput() {
      if (this.isTypingInDom || !this.keys) {
        return {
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
      let left = this.keys.a.isDown || this.keys.left.isDown;
      let right = this.keys.d.isDown || this.keys.right.isDown;
      let up = this.keys.w.isDown || this.keys.up.isDown;
      let down = this.keys.s.isDown || this.keys.down.isDown;
      const jump = this.keys.space.isDown;
      const dash = this.keys.shift.isDown;
      let gpJump = false;
      let gpDash = false;
      try {
        const pads = navigator.getGamepads?.() ?? [];
        for (const pad of pads) {
          if (!pad) continue;
          if (pad.axes[0] < -0.35 || pad.buttons[14]?.pressed) left = true;
          if (pad.axes[0] > 0.35 || pad.buttons[15]?.pressed) right = true;
          if (pad.axes[1] < -0.35 || pad.buttons[12]?.pressed) up = true;
          if (pad.axes[1] > 0.35 || pad.buttons[13]?.pressed) down = true;
          if (pad.buttons[0]?.pressed) gpJump = true;
          if (pad.buttons[1]?.pressed || pad.buttons[2]?.pressed || pad.buttons[5]?.pressed) gpDash = true;
        }
      } catch {
      }
      const jumpNow = jump || gpJump;
      const dashNow = dash || gpDash;
      const jumpJustPressed = jump && !this.prevJumpDown || gpJump && !this.prevGamepadJump;
      const dashJustPressed = dash && !this.prevDashDown || gpDash && !this.prevGamepadDash;
      this.prevJumpDown = jump;
      this.prevDashDown = dash;
      this.prevGamepadJump = gpJump;
      this.prevGamepadDash = gpDash;
      return {
        left,
        right,
        up,
        down,
        jump: jumpNow,
        jumpJustPressed,
        dash: dashNow,
        dashJustPressed,
        crouch: down
      };
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.elapsed += dt;
      if (!this.isPaused) {
        const snapPhase = this.net.latestSnapshot.phase;
        if (snapPhase === "playing" || snapPhase === "lobby") {
          const inp = this.readPlayerInput();
          this.net.sendInput(inp);
        }
        const snap = this.net.stepLocal(dt);
        this.onSnapshotUpdate?.(snap);
      }
      this.renderSnapshot(this.net.latestSnapshot, dt);
    }
    renderSnapshot(snap, dt) {
      this.syncStageBlueprint(snap);
      const g = this.stageGraphics;
      g.clear();
      const sunPulse = 1 + Math.sin(this.elapsed * 2.2) * 0.05;
      g.fillStyle(16707722, 0.35);
      g.fillCircle(1455, 118, 64 * sunPulse);
      g.fillStyle(16638023, 1);
      g.fillCircle(1455, 118, 44);
      g.lineStyle(4, 16096779, 1);
      g.strokeCircle(1455, 118, 44);
      if (this.blueprint.isLobby) {
        this.drawLobbyStructures(g, snap);
      }
      const platMap = new Map(snap.platforms.map((p) => [p.id, p]));
      const sawMap = new Map(snap.saws.map((s) => [s.id, s]));
      const laserMap = new Map(snap.lasers.map((l) => [l.id, l]));
      const swMap = new Map(snap.switches.map((s) => [s.id, s]));
      for (const plat2 of this.blueprint.platforms) {
        if (plat2.kind === "moving" && plat2.moveRange) {
          const cx = plat2.x + plat2.w / 2;
          const cy = plat2.y + plat2.h / 2;
          g.lineStyle(5, 3359061, 0.45);
          if (plat2.moveAxis === "y") {
            g.lineBetween(cx, cy - plat2.moveRange, cx, cy + plat2.moveRange);
            g.fillStyle(4674921, 0.8);
            g.fillCircle(cx, cy - plat2.moveRange, 6);
            g.fillCircle(cx, cy + plat2.moveRange, 6);
          } else {
            g.lineBetween(cx - plat2.moveRange, cy, cx + plat2.moveRange, cy);
            g.fillStyle(4674921, 0.8);
            g.fillCircle(cx - plat2.moveRange, cy, 6);
            g.fillCircle(cx + plat2.moveRange, cy, 6);
          }
        }
      }
      for (const lad of this.blueprint.ladders) {
        g.lineStyle(5, 9584654, 1);
        g.lineBetween(lad.x + 5, lad.y, lad.x + 5, lad.y + lad.h);
        g.lineBetween(lad.x + lad.w - 5, lad.y, lad.x + lad.w - 5, lad.y + lad.h);
        g.lineStyle(4, 16498468, 1);
        for (let ry = lad.y + 14; ry < lad.y + lad.h; ry += 20) {
          g.lineBetween(lad.x + 5, ry, lad.x + lad.w - 5, ry);
        }
      }
      for (const plat2 of this.blueprint.platforms) {
        if (plat2.id === "lobby_ground") continue;
        const dyn = platMap.get(plat2.id);
        const x = dyn ? dyn.currX : plat2.x;
        const y = dyn ? dyn.currY : plat2.y;
        const active = dyn ? dyn.active : plat2.active;
        const angle = dyn ? dyn.angle : 0;
        const fallState = dyn ? dyn.fallState : "idle";
        const pal = COLOR_PALETTE[plat2.color];
        if (!active) {
          g.lineStyle(3, pal.fill, 0.38);
          g.strokeRoundedRect(x, y, plat2.w, plat2.h, 7);
          continue;
        }
        const shakeX = fallState === "shaking" ? (Math.random() - 0.5) * 6 : 0;
        const drawX = x + shakeX;
        const drawY = y;
        if (plat2.kind === "one_way_wall") {
          g.fillStyle(3718648, 0.45);
          g.fillRoundedRect(drawX, drawY, plat2.w, plat2.h, 5);
          g.lineStyle(3, 165063, 1);
          g.strokeRoundedRect(drawX, drawY, plat2.w, plat2.h, 5);
          const midY = drawY + plat2.h / 2;
          g.lineStyle(3.5, 16777215, 1);
          g.lineBetween(drawX + 4, midY - 10, drawX + plat2.w - 3, midY);
          g.lineBetween(drawX + plat2.w - 3, midY, drawX + 4, midY + 10);
          continue;
        }
        if (plat2.kind === "rotating") {
          const cx = drawX + plat2.w / 2;
          const cy = drawY + plat2.h / 2;
          const hw = plat2.w / 2;
          const hh = plat2.h / 2;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          const pts = [
            new import_phaser.default.Math.Vector2(cx + (-hw * cos - -hh * sin), cy + (-hw * sin + -hh * cos)),
            new import_phaser.default.Math.Vector2(cx + (hw * cos - -hh * sin), cy + (hw * sin + -hh * cos)),
            new import_phaser.default.Math.Vector2(cx + (hw * cos - hh * sin), cy + (hw * sin + hh * cos)),
            new import_phaser.default.Math.Vector2(cx + (-hw * cos - hh * sin), cy + (-hw * sin + hh * cos))
          ];
          g.fillStyle(pal.fill, 1);
          g.fillPoints(pts, true);
          g.lineStyle(3.5, 1976635, 1);
          g.strokePoints(pts, true);
          g.fillStyle(16707722, 1);
          g.fillCircle(cx, cy, 8);
          g.lineStyle(2.5, 1976635, 1);
          g.strokeCircle(cx, cy, 8);
          continue;
        }
        g.fillStyle(988970, 0.18);
        g.fillRoundedRect(drawX + 3, drawY + 5, plat2.w, plat2.h, 7);
        let alpha = 1;
        if (plat2.kind === "disappearing") {
          const cycle = (this.elapsed + (plat2.phase ?? 0)) % 4.2;
          if (cycle > 2.15 && cycle < 2.75) {
            alpha = Math.sin(this.elapsed * 32) > 0 ? 1 : 0.45;
          }
        }
        g.fillStyle(pal.fill, alpha);
        g.fillRoundedRect(drawX, drawY, plat2.w, plat2.h, 7);
        g.fillStyle(16777215, plat2.color === "black" ? 0.18 : 0.38);
        g.fillRoundedRect(drawX + 4, drawY + 3, plat2.w - 8, 6, 3);
        g.lineStyle(3.5, 1976635, 1);
        g.strokeRoundedRect(drawX, drawY, plat2.w, plat2.h, 7);
        if (plat2.kind === "conveyor") {
          const dir = (plat2.conveyorSpeed ?? 120) >= 0 ? 1 : -1;
          const scroll = (this.elapsed * 75 * dir % 24 + 24) % 24;
          g.lineStyle(3, 1976635, 0.85);
          for (let cx = drawX + 10 + scroll; cx < drawX + plat2.w - 10; cx += 24) {
            g.lineBetween(cx - 5 * dir, drawY + 7, cx + 4 * dir, drawY + plat2.h / 2);
            g.lineBetween(cx + 4 * dir, drawY + plat2.h / 2, cx - 5 * dir, drawY + plat2.h - 7);
          }
        } else if (plat2.kind === "ice") {
          g.fillStyle(12248829, 0.8);
          g.fillRoundedRect(drawX + 3, drawY + 2, plat2.w - 6, 10, 4);
          g.lineStyle(2.5, 16777215, 0.95);
          g.lineBetween(drawX + 14, drawY + 15, drawX + 38, drawY + 7);
          g.lineBetween(drawX + 68, drawY + 16, drawX + 94, drawY + 7);
        } else if (plat2.kind === "moving") {
          g.fillStyle(16777215, 0.9);
          g.fillCircle(drawX + 12, drawY + plat2.h / 2, 4.5);
          g.fillCircle(drawX + plat2.w - 12, drawY + plat2.h / 2, 4.5);
        } else if (plat2.kind === "falling") {
          g.lineStyle(2.5, 1976635, 0.75);
          g.lineBetween(drawX + plat2.w * 0.35, drawY + 2, drawX + plat2.w * 0.42, drawY + plat2.h - 2);
          g.lineBetween(drawX + plat2.w * 0.65, drawY + 2, drawX + plat2.w * 0.58, drawY + plat2.h - 2);
        } else if (plat2.kind === "door") {
          g.lineStyle(3, 16707722, 0.95);
          for (let dy = drawY + 12; dy < drawY + plat2.h - 8; dy += 18) {
            g.lineBetween(drawX + 4, dy, drawX + plat2.w - 4, dy + 8);
          }
        }
      }
      if (!this.blueprint.isLobby) {
        g.lineStyle(3, 16777215, 0.55);
        for (let wy = 560; wy >= 420; wy -= 45) {
          g.lineBetween(1478, wy, 1492, wy - 14);
          g.lineBetween(1492, wy - 14, 1506, wy);
        }
      }
      for (const saw of this.blueprint.saws) {
        const dyn = sawMap.get(saw.id);
        const sx = dyn ? dyn.currX : saw.x;
        const sy = dyn ? dyn.currY : saw.y;
        const ang = dyn ? dyn.angle : 0;
        if (saw.moveRange) {
          g.lineStyle(4, 3359061, 0.4);
          if (saw.moveAxis === "y") {
            g.lineBetween(saw.x, saw.y - saw.moveRange, saw.x, saw.y + saw.moveRange);
          } else {
            g.lineBetween(saw.x - saw.moveRange, saw.y, saw.x + saw.moveRange, saw.y);
          }
        }
        const teeth = 10;
        const pts = [];
        for (let i = 0; i < teeth * 2; i++) {
          const a = ang + i * Math.PI / teeth;
          const rad = i % 2 === 0 ? saw.r + 5 : saw.r - 4;
          pts.push(new import_phaser.default.Math.Vector2(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad));
        }
        g.fillStyle(14870768, 1);
        g.fillPoints(pts, true);
        g.lineStyle(3, 1976635, 1);
        g.strokePoints(pts, true);
        g.fillStyle(15680580, 1);
        g.fillCircle(sx, sy, saw.r * 0.42);
        g.lineStyle(2.5, 1976635, 1);
        g.strokeCircle(sx, sy, saw.r * 0.42);
      }
      for (const sp of this.blueprint.spikes) {
        const teeth = Math.max(3, Math.floor(sp.w / 15));
        const tw = sp.w / teeth;
        g.fillStyle(15857145, 1);
        g.lineStyle(2.5, 1976635, 1);
        for (let i = 0; i < teeth; i++) {
          const sx = sp.x + i * tw;
          g.fillTriangle(sx, sp.y + sp.h, sx + tw / 2, sp.y, sx + tw, sp.y + sp.h);
          g.strokeTriangle(sx, sp.y + sp.h, sx + tw / 2, sp.y, sx + tw, sp.y + sp.h);
        }
      }
      for (const l of this.blueprint.lasers) {
        const dyn = laserMap.get(l.id);
        const active = dyn ? dyn.active : l.active;
        const warning = dyn ? dyn.warning : l.warning;
        g.fillStyle(4674921, 1);
        g.lineStyle(2.5, 988970, 1);
        g.fillCircle(l.x1, l.y1, 9);
        g.strokeCircle(l.x1, l.y1, 9);
        g.fillCircle(l.x2, l.y2, 9);
        g.strokeCircle(l.x2, l.y2, 9);
        if (active) {
          g.lineStyle(10, 15680580, 0.35);
          g.lineBetween(l.x1, l.y1, l.x2, l.y2);
          g.lineStyle(4.5, 16722517, 1);
          g.lineBetween(l.x1, l.y1, l.x2, l.y2);
          g.lineStyle(1.5, 16777215, 0.95);
          g.lineBetween(l.x1, l.y1, l.x2, l.y2);
        } else if (warning) {
          const blink = Math.sin(this.elapsed * 28) > 0 ? 0.85 : 0.25;
          g.lineStyle(2.5, 16347926, blink);
          g.lineBetween(l.x1, l.y1, l.x2, l.y2);
        }
      }
      for (const w of this.blueprint.warps) {
        const pulse = 1 + Math.sin(this.elapsed * 5) * 0.12;
        g.fillStyle(w.colorHex, 0.28);
        g.fillCircle(w.x, w.y, 26 * pulse);
        g.lineStyle(4, w.colorHex, 1);
        g.strokeCircle(w.x, w.y, 20 * pulse);
        g.lineStyle(2.5, 16777215, 0.9);
        g.strokeCircle(w.x, w.y, 11);
        g.lineStyle(2.5, w.colorHex, 0.65);
        g.strokeCircle(w.targetX, w.targetY, 14);
      }
      for (const sw of this.blueprint.switches) {
        const dyn = swMap.get(sw.id);
        const pressed = dyn ? dyn.pressed : sw.pressed;
        g.fillStyle(pressed ? 2278750 : 15680580, 1);
        g.lineStyle(2.5, 1976635, 1);
        const h = pressed ? 5 : sw.h;
        g.fillRoundedRect(sw.x, sw.y + (sw.h - h), sw.w, h, 4);
        g.strokeRoundedRect(sw.x, sw.y + (sw.h - h), sw.w, h, 4);
      }
      for (const tr of snap.trampolines) {
        const sp = this.trampolineSprites.get(tr.id);
        if (sp) {
          const stretch = 1 + tr.bounceAnim * 0.35;
          sp.setScale(0.2 / Math.sqrt(stretch), 0.2 * stretch);
        }
      }
      for (const cr of snap.crates) {
        const sp = this.crateSprites.get(cr.id);
        if (sp) sp.setPosition(cr.x + 20, cr.y + 20);
      }
      const localPlayer = snap.players.find((p) => p.id === this.net.localPlayerId);
      const activeCpId = localPlayer?.checkpointId ?? 0;
      for (const [cpId, sp] of this.checkpointSprites.entries()) {
        sp.setFrame(activeCpId >= cpId ? 1 : 0);
      }
      const collectedByLocal = new Set(localPlayer?.collectedCoinIds ?? []);
      for (const [coinId, sp] of this.coinSprites.entries()) {
        const visible = !collectedByLocal.has(coinId);
        sp.setVisible(visible);
        if (visible) {
          sp.setScale(0.125 * (0.85 + Math.abs(Math.cos(this.elapsed * 3.2 + coinId)) * 0.25), 0.125);
        }
      }
      const activeIds = /* @__PURE__ */ new Set();
      snap.players.forEach((p, idx) => {
        if (p.isSpectator) return;
        activeIds.add(p.id);
        let vis = this.playerVisuals.get(p.id);
        if (!vis) {
          const sprite = this.add.sprite(p.x, p.y, "animal_idle");
          sprite.setOrigin(0.5, 1);
          sprite.setScale(IDLE_SCALE);
          sprite.setDepth(20);
          if (p.colorHex !== 16777215) {
            sprite.setTint(p.colorHex);
          }
          const isMe = p.id === this.net.localPlayerId;
          const nameText = this.add.text(p.x, p.y - 72, p.name, {
            fontFamily: "'Chakra Petch', 'Hiragino Kaku Gothic ProN', sans-serif",
            fontSize: "14px",
            fontStyle: "bold",
            color: isMe ? "#0f172a" : "#ffffff",
            backgroundColor: isMe ? "#fef08a" : "rgba(15, 23, 42, 0.82)",
            padding: { x: 6, y: 2 }
          });
          nameText.setOrigin(0.5, 1);
          nameText.setDepth(24);
          const badgeText = this.add.text(p.x, p.y - 96, "", {
            fontFamily: "'Space Mono', monospace",
            fontSize: "14px",
            fontStyle: "bold",
            color: "#ffffff",
            backgroundColor: "#dc2626",
            padding: { x: 6, y: 2 }
          });
          badgeText.setOrigin(0.5, 1);
          badgeText.setDepth(26);
          badgeText.setVisible(false);
          vis = {
            sprite,
            nameText,
            badgeText,
            smoothX: p.x,
            smoothY: p.y,
            squashX: 1,
            squashY: 1,
            wasOnGround: p.onGround,
            wasDashing: p.dashing
          };
          this.playerVisuals.set(p.id, vis);
        }
        const dist = Math.hypot(p.x - vis.smoothX, p.y - vis.smoothY);
        if (dist > 140) {
          vis.smoothX = p.x;
          vis.smoothY = p.y;
        } else {
          const lerp = Math.min(1, dt * 24);
          vis.smoothX += (p.x - vis.smoothX) * lerp;
          vis.smoothY += (p.y - vis.smoothY) * lerp;
        }
        this.updatePlayerVisual(vis, p, idx, snap, dt);
      });
      for (const [pid, vis] of this.playerVisuals.entries()) {
        if (!activeIds.has(pid)) {
          vis.sprite.destroy();
          vis.nameText.destroy();
          vis.badgeText.destroy();
          this.playerVisuals.delete(pid);
        }
      }
      const fx = this.fxGraphics;
      fx.clear();
      if (localPlayer && !localPlayer.isSpectator && !localPlayer.eliminated) {
        const lvis = this.playerVisuals.get(localPlayer.id);
        if (lvis) {
          fx.lineStyle(3, 959977, 0.85);
          fx.strokeEllipse(lvis.smoothX, lvis.smoothY - 2, 46, 12);
        }
      }
      for (let i = this.dustPuffs.length - 1; i >= 0; i--) {
        const pt = this.dustPuffs[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) {
          this.dustPuffs.splice(i, 1);
          continue;
        }
        const a = Math.max(0, pt.life / pt.maxLife);
        fx.fillStyle(pt.color, a * 0.85);
        fx.fillCircle(pt.x, pt.y, pt.r * a);
      }
      for (let i = this.numberFragments.length - 1; i >= 0; i--) {
        const nf = this.numberFragments[i];
        nf.textObj.x += nf.vx * dt;
        nf.textObj.y += nf.vy * dt;
        nf.vy += 420 * dt;
        nf.textObj.rotation += nf.vr * dt;
        nf.life -= dt;
        if (nf.life <= 0) {
          nf.textObj.destroy();
          this.numberFragments.splice(i, 1);
          continue;
        }
        nf.textObj.setAlpha(Math.min(1, nf.life / nf.maxLife * 1.4));
      }
      if (this.redFlashAlpha > 0) {
        this.redFlashAlpha = Math.max(0, this.redFlashAlpha - dt * 1.5);
        fx.fillStyle(15680580, this.redFlashAlpha);
        fx.fillRect(-100, -100, WORLD_WIDTH + 200, WORLD_HEIGHT + 200);
      }
    }
    drawLobbyStructures(g, snap) {
      g.fillStyle(11817737, 1);
      g.fillRect(0, 795, WORLD_WIDTH, 110);
      g.fillStyle(9584654, 1);
      g.fillRect(0, 868, WORLD_WIDTH, 36);
      g.fillStyle(4906624, 1);
      g.fillRect(0, 775, WORLD_WIDTH, 24);
      g.fillStyle(8843180, 0.8);
      g.fillRect(0, 775, WORLD_WIDTH, 8);
      g.lineStyle(4, 1976635, 1);
      g.lineBetween(0, 775, WORLD_WIDTH, 775);
      g.fillStyle(6514417, 1);
      g.fillRoundedRect(55, 555, 220, 220, 14);
      g.lineStyle(4.5, 1976635, 1);
      g.strokeRoundedRect(55, 555, 220, 220, 14);
      g.fillStyle(16007006, 1);
      g.fillTriangle(35, 560, 165, 488, 295, 560);
      g.lineStyle(4.5, 1976635, 1);
      g.strokeTriangle(35, 560, 165, 488, 295, 560);
      g.fillStyle(1976635, 0.85);
      g.fillRoundedRect(128, 705, 74, 70, 8);
      g.lineStyle(3, 16707722, 1);
      g.strokeRoundedRect(128, 705, 74, 70, 8);
      if (this.lobbyRuleProgressText) {
        this.lobbyRuleProgressText.setText(`${snap.ruleProgressCount} / 10`);
      }
      g.fillStyle(15680580, 1);
      g.fillRoundedRect(1360, 565, 24, 210, 6);
      g.fillRoundedRect(1506, 565, 24, 210, 6);
      g.fillStyle(16347926, 1);
      g.fillRoundedRect(1345, 558, 200, 95, 14);
      g.lineStyle(4.5, 1976635, 1);
      g.strokeRoundedRect(1360, 565, 24, 210, 6);
      g.strokeRoundedRect(1506, 565, 24, 210, 6);
      g.strokeRoundedRect(1345, 558, 200, 95, 14);
      const pulse = 0.28 + Math.sin(this.elapsed * 4) * 0.1;
      g.fillStyle(16707722, pulse);
      g.fillRect(1386, 655, 118, 120);
    }
    updatePlayerVisual(vis, p, idx, snap, dt) {
      const sp = vis.sprite;
      sp.setPosition(vis.smoothX, vis.smoothY);
      sp.setFlipX(p.facing < 0);
      if (vis.wasOnGround && !p.onGround && p.vy < -100) {
        vis.squashX = 0.82;
        vis.squashY = 1.24;
        this.spawnDust(vis.smoothX, vis.smoothY, 16777215, 5);
      } else if (!vis.wasOnGround && p.onGround) {
        vis.squashX = 1.24;
        vis.squashY = 0.78;
        this.spawnDust(vis.smoothX, vis.smoothY, 14870768, 4);
      }
      if (!vis.wasDashing && p.dashing) {
        vis.squashX = 1.3;
        vis.squashY = 0.8;
        this.spawnDust(vis.smoothX, vis.smoothY - 22, 3718648, 6);
      }
      vis.wasOnGround = p.onGround;
      vis.wasDashing = p.dashing;
      vis.squashX += (1 - vis.squashX) * Math.min(1, dt * 14);
      vis.squashY += (1 - vis.squashY) * Math.min(1, dt * 14);
      const speed = Math.abs(p.vx);
      let baseScale = IDLE_SCALE;
      if (!p.onGround && !p.onLadder) {
        if (sp.anims.isPlaying) sp.anims.stop();
        sp.setTexture("animal_run", 6);
        baseScale = RUN_SCALE;
      } else if (speed > 26) {
        if (sp.anims.currentAnim?.key !== "animal_run_loop") {
          sp.play("animal_run_loop", true);
        }
        sp.anims.timeScale = import_phaser.default.Math.Clamp(speed / 230, 0.75, 1.55);
        baseScale = RUN_SCALE;
      } else {
        if (sp.anims.isPlaying) sp.anims.stop();
        sp.setTexture("animal_idle");
        baseScale = IDLE_SCALE;
      }
      const crouchMult = p.crouching ? 0.68 : 1;
      sp.setScale(baseScale * vis.squashX, baseScale * vis.squashY * crouchMult);
      sp.setRotation(p.dashing ? p.facing * 0.14 : p.vx / 320 * 0.06);
      if (p.eliminated) {
        sp.setAlpha(0.28);
      } else if (p.finished) {
        sp.setAlpha(0.8);
      } else if (p.graceTimer > 0 && snap.phase === "playing") {
        sp.setAlpha(0.55 + Math.sin(this.elapsed * 26) * 0.3);
      } else {
        sp.setAlpha(1);
      }
      const isReady = snap.phase === "lobby" && snap.readyPlayerIds.includes(p.id);
      const statusSuffix = p.finished ? " \u2605GOAL" : p.eliminated ? " \u2715\u8131\u843D" : isReady ? " \u2713" : "";
      const pTag = `P${idx + 1}`;
      const prefix = p.isBot || p.name.startsWith(pTag) ? "" : `${pTag} `;
      vis.nameText.setPosition(vis.smoothX, vis.smoothY - (p.crouching ? 50 : 72));
      vis.nameText.setText(`${prefix}${p.name}${statusSuffix}`);
      const latestForPlayer = [...snap.recentViolations].reverse().find((v) => v.playerId === p.id);
      if (latestForPlayer && snap.phase === "playing") {
        const nums = latestForPlayer.ruleNumbers.map((n) => `RULE ${String(n).padStart(2, "0")}`).join(" & ");
        vis.badgeText.setText(nums);
        vis.badgeText.setPosition(vis.smoothX, vis.smoothY - 98);
        vis.badgeText.setVisible(true);
      } else {
        vis.badgeText.setVisible(false);
      }
    }
  };

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  var Platform = {
    async loadData(key, defaultValue) {
      try {
        if (window.pillowfort?.storage) {
          const res = await Promise.race([
            window.pillowfort.storage.get(key, defaultValue),
            new Promise((resolve) => setTimeout(() => resolve(defaultValue), 600))
          ]);
          return res ?? defaultValue;
        }
        const raw = window.localStorage.getItem(`norules_${key}`);
        if (raw !== null) {
          return JSON.parse(raw);
        }
      } catch {
        if (memoryFallback.has(key)) {
          return memoryFallback.get(key);
        }
      }
      return defaultValue;
    },
    async saveData(key, value) {
      memoryFallback.set(key, value);
      try {
        if (window.pillowfort?.storage) {
          await window.pillowfort.storage.set(key, value);
          return;
        }
        window.localStorage.setItem(`norules_${key}`, JSON.stringify(value));
      } catch {
      }
    },
    setTouchControls(active) {
      try {
        if (!window.pillowfort?.gamepad) return;
        if (!active) {
          window.pillowfort.gamepad.setControls(null);
          return;
        }
        window.pillowfort.gamepad.setControls({
          dpad: "wasd",
          a: { label: "\u30B8\u30E3\u30F3\u30D7", key: "Space" },
          b: { label: "\u30C0\u30C3\u30B7\u30E5", key: "Shift" },
          x: { label: "\u3057\u3083\u304C\u3080", key: "S" }
        });
      } catch {
      }
    }
  };

  // src/audio/soundManager.ts
  var SFX_PATHS = {
    jump: "assets/audio/sfx_jump.wav",
    dash: "assets/audio/sfx_dash.wav",
    coin: "assets/audio/sfx_coin.wav",
    checkpoint: "assets/audio/sfx_checkpoint.wav",
    violation: "assets/audio/sfx_violation.wav",
    bounce: "assets/audio/sfx_bounce.wav",
    warp: "assets/audio/sfx_warp.wav",
    goal: "assets/audio/sfx_goal.wav",
    click: "assets/audio/sfx_click.wav"
  };
  var SoundManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    unlocked = false;
    muted = false;
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {
            });
          }
          this.preloadSfx();
        }
        this.bgmEl = new Audio("assets/audio/bgm_lab.mp3");
        this.bgmEl.loop = true;
        this.bgmEl.volume = 0.28;
        if (!this.muted) {
          this.bgmEl.play().catch(() => {
          });
        }
      } catch {
      }
    }
    async preloadSfx() {
      if (!this.ctx) return;
      for (const [key, url] of Object.entries(SFX_PATHS)) {
        try {
          const res = await fetch(url);
          if (!res.ok) continue;
          const arr = await res.arrayBuffer();
          const buf = await this.ctx.decodeAudioData(arr);
          this.buffers.set(key, buf);
        } catch {
        }
      }
    }
    setMuted(mute) {
      this.muted = mute;
      if (this.bgmEl) {
        if (mute) {
          this.bgmEl.pause();
        } else if (this.unlocked) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    play(key, volume = 0.55) {
      if (this.muted || !this.ctx) return;
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
  };
  var soundManager = new SoundManager();

  // src/ui/ruleLab.ts
  var CONF_META = {
    unknown: { label: "\u4E0D\u660E", cls: "conf-unknown" },
    investigating: { label: "\u8ABF\u67FB\u4E2D", cls: "conf-investigating" },
    likely: { label: "\u307B\u307C\u78BA\u5B9A", cls: "conf-likely" },
    confirmed: { label: "\u78BA\u5B9A", cls: "conf-confirmed" }
  };
  var CONF_ORDER = ["unknown", "investigating", "likely", "confirmed"];
  var RuleLabController = class {
    pages = {};
    activeRuleId = 1;
    isOpen = false;
    currentStageId = "sky_athletic";
    recorder;
    container;
    onClose;
    // Lightweight replay state
    activeClipIndex = 0;
    playhead = 0;
    // frame index (float)
    playing = false;
    playbackSpeed = 1;
    rafId = null;
    lastRafTime = 0;
    constructor(recorder, container, onClose) {
      this.recorder = recorder;
      this.container = container;
      this.onClose = onClose;
      this.resetAll();
      this.render();
    }
    resetAll() {
      for (let i = 1; i <= 10; i++) {
        this.pages[i] = {
          ruleId: i,
          confidence: "unknown",
          notes: "",
          hypotheses: []
        };
      }
      this.activeRuleId = 1;
      this.activeClipIndex = 0;
      this.playhead = 0;
      this.playing = false;
    }
    open(ruleId) {
      if (ruleId && ruleId >= 1 && ruleId <= 10) {
        this.activeRuleId = ruleId;
        this.activeClipIndex = 0;
        this.playhead = 0;
        this.playing = false;
      }
      this.isOpen = true;
      this.container.classList.remove("hidden");
      this.render();
      this.startReplayLoop();
    }
    close() {
      this.isOpen = false;
      this.playing = false;
      this.container.classList.add("hidden");
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.onClose?.();
    }
    notifyNewViolation(ruleNumbers) {
      if (!this.isOpen) return;
      if (ruleNumbers.includes(this.activeRuleId)) {
        this.activeClipIndex = 0;
        this.playhead = 0;
        this.render();
      } else {
        this.updateTabBadgesOnly();
      }
    }
    updateTabBadgesOnly() {
      for (let i = 1; i <= 10; i++) {
        const btn = this.container.querySelector(`.rl-tab[data-rule="${i}"]`);
        if (!btn) continue;
        const cnt = this.recorder.clipsByRule.get(i)?.length ?? 0;
        btn.classList.toggle("has-viol", cnt > 0);
      }
    }
    getActiveClip() {
      const clips = this.recorder.clipsByRule.get(this.activeRuleId) ?? [];
      if (clips.length === 0) return null;
      const idx = Math.max(0, Math.min(clips.length - 1, this.activeClipIndex));
      return clips[idx];
    }
    startReplayLoop() {
      if (this.rafId !== null) cancelAnimationFrame(this.rafId);
      this.lastRafTime = performance.now();
      const tick = (now) => {
        if (!this.isOpen) return;
        const dt = Math.min((now - this.lastRafTime) / 1e3, 0.1);
        this.lastRafTime = now;
        const clip = this.getActiveClip();
        if (clip && clip.frames.length > 0) {
          if (this.playing) {
            this.playhead += dt * 15 * this.playbackSpeed;
            if (this.playhead >= clip.frames.length - 1) {
              this.playhead = clip.frames.length - 1;
              this.playing = false;
            }
            const slider = this.container.querySelector("#rl-seek");
            if (slider) slider.value = String(Math.round(this.playhead));
          }
          this.drawReplayFrame(clip, Math.round(this.playhead));
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    drawReplayFrame(clip, frameIdx) {
      const canvas = this.container.querySelector("#rl-replay-canvas");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      const sx = w / WORLD_WIDTH;
      const sy = h / WORLD_HEIGHT;
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(0, 0, w, h);
      const bp = createStageBlueprint(this.currentStageId);
      for (const pl of bp.platforms) {
        const css = COLOR_PALETTE[pl.color]?.css ?? "#64748b";
        ctx.fillStyle = css;
        ctx.fillRect(pl.x * sx, pl.y * sy, Math.max(2, pl.w * sx), Math.max(2, pl.h * sy));
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 0.8;
        ctx.strokeRect(pl.x * sx, pl.y * sy, Math.max(2, pl.w * sx), Math.max(2, pl.h * sy));
      }
      const idx = Math.max(0, Math.min(clip.frames.length - 1, frameIdx));
      const frame = clip.frames[idx];
      if (!frame) return;
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= idx; i++) {
        const f = clip.frames[i];
        if (i === 0) ctx.moveTo(f.x * sx, (f.y - 20) * sy);
        else ctx.lineTo(f.x * sx, (f.y - 20) * sy);
      }
      ctx.stroke();
      for (const np of frame.nearbyPlayers) {
        ctx.fillStyle = "#6366f1";
        ctx.beginPath();
        ctx.arc(np.x * sx, (np.y - 22) * sy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      const px = frame.x * sx;
      const py = (frame.y - 22) * sy;
      ctx.fillStyle = "#fef08a";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#0f172a";
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + frame.facing * 9, py);
      ctx.stroke();
      const isViolationMoment = idx >= clip.frames.length - 2;
      if (isViolationMoment) {
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(clip.x * sx, clip.y * sy, 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#dc2626";
        ctx.font = 'bold 11px "Space Mono", monospace';
        ctx.fillText(`\u{1F4A5} RULE ${String(clip.ruleNumber).padStart(2, "0")}`, Math.max(4, Math.min(w - 86, clip.x * sx - 32)), Math.max(14, clip.y * sy - 14));
      }
      const infoEl = this.container.querySelector("#rl-frame-info");
      if (infoEl) {
        const colLabel = COLOR_PALETTE[frame.floorColor]?.label ?? "\u6A19\u6E96";
        const acts = [];
        if (!frame.onGround) acts.push("\u7A7A\u4E2D");
        if (frame.dashing) acts.push("\u30C0\u30C3\u30B7\u30E5");
        if (frame.crouching) acts.push("\u3057\u3083\u304C\u307F");
        if (frame.onLadder) acts.push("\u306F\u3057\u3054");
        if (frame.onIce) acts.push("\u6C37");
        if (acts.length === 0) acts.push("\u5730\u4E0A");
        infoEl.textContent = `t=${frame.t.toFixed(1)}s | \u5E8A:${colLabel} | ${acts.join("\u30FB")} | \u9023\u7D9AJ:${frame.consecutiveJumps} | \u30B3\u30A4\u30F3:${frame.coins}`;
      }
    }
    render() {
      const page = this.pages[this.activeRuleId];
      const clips = this.recorder.clipsByRule.get(this.activeRuleId) ?? [];
      const stats = this.recorder.analyzeRuleObservations(this.activeRuleId);
      const activeClip = this.getActiveClip();
      const maxFrame = activeClip ? Math.max(0, activeClip.frames.length - 1) : 0;
      this.container.innerHTML = `
      <div class="rl-header">
        <div>
          <h3>\u{1F4D3} RULE LAB (\u500B\u4EBA\u63A8\u7406\u30CE\u30FC\u30C8)</h3>
          <div class="rl-sub">\u8A66\u5408\u306F\u4E00\u6642\u505C\u6B62\u3057\u307E\u305B\u3093\u30FB\u4ED6\u30D7\u30EC\u30A4\u30E4\u30FC\u306B\u306F\u975E\u516C\u958B</div>
        </div>
        <button class="nr-btn-sm" id="rl-close">\u2715 \u9589\u3058\u308B</button>
      </div>

      <div class="rl-tabs">
        ${Array.from({ length: 10 }, (_, i) => {
        const n = i + 1;
        const cnt = this.recorder.clipsByRule.get(n)?.length ?? 0;
        const active = n === this.activeRuleId ? "active" : "";
        const hasV = cnt > 0 ? "has-viol" : "";
        return `<button class="rl-tab ${active} ${hasV}" data-rule="${n}">${String(n).padStart(2, "0")}</button>`;
      }).join("")}
      </div>

      <div class="rl-body">
        <div class="rl-page-head">
          <div class="rl-rule-title">RULE ${String(page.ruleId).padStart(2, "0")} <span class="rl-viol-badge">\u9055\u53CD ${clips.length}\u56DE</span></div>
          <div class="rl-conf-group">
            ${CONF_ORDER.map(
        (c) => `<button class="rl-conf-btn ${CONF_META[c].cls} ${page.confidence === c ? "active" : ""}" data-conf="${c}">${CONF_META[c].label}</button>`
      ).join("")}
          </div>
        </div>

        <div class="rl-section">
          <div class="rl-sec-title">\u{1F4A1} \u4EEE\u8AAC\u30EA\u30B9\u30C8\uFF08\u8907\u6570\u8FFD\u52A0OK\uFF09</div>
          <div class="rl-hyp-list">
            ${page.hypotheses.length === 0 ? `<div class="rl-empty">\u307E\u3060\u4EEE\u8AAC\u304C\u3042\u308A\u307E\u305B\u3093</div>` : page.hypotheses.map(
        (h, idx) => `
                  <div class="rl-hyp-row">
                    <input class="rl-hyp-edit" data-hidx="${idx}" type="text" value="${this.escapeHtml(h)}" />
                    <button class="rl-del-btn" data-hdel="${idx}">\u2715</button>
                  </div>`
      ).join("")}
          </div>
          <div class="rl-hyp-add-row">
            <input id="rl-hyp-new" type="text" placeholder="\u4EEE\u8AAC\u3092\u5165\u529B\uFF08\u4F8B\uFF1A\u8D64\u3044\u5E8A\u3092\u8E0F\u3080\u3068\u30A2\u30A6\u30C8\uFF1F\uFF09" />
            <button class="nr-btn-sm nr-btn-accent" id="rl-hyp-add">\u8FFD\u52A0</button>
          </div>
        </div>

        <div class="rl-section">
          <div class="rl-sec-title">\u{1F4DD} \u81EA\u7531\u30E1\u30E2</div>
          <textarea id="rl-notes" rows="2" placeholder="\u6C17\u3065\u3044\u305F\u3053\u3068\u3092\u81EA\u7531\u306B\u30E1\u30E2\u2026">${this.escapeHtml(page.notes)}</textarea>
        </div>

        <div class="rl-section">
          <div class="rl-sec-title">\u{1F4CA} \u81EA\u52D5\u89B3\u6E2C\u307E\u3068\u3081\uFF08\u89B3\u6E2C\u30C7\u30FC\u30BF\u306E\u307F\uFF09</div>
          ${stats.length === 0 ? `<div class="rl-empty">\u3053\u306E\u756A\u53F7\u306E\u9055\u53CD\u304C\u8A18\u9332\u3055\u308C\u308B\u3068\u50BE\u5411\u304C\u8868\u793A\u3055\u308C\u307E\u3059</div>` : `<div class="rl-stats-grid">
                  ${stats.map(
        (s) => `<span class="rl-stat-chip">${s.label}\uFF1A<b>${s.count}/${s.total}\u56DE</b></span>`
      ).join("")}
                </div>`}
        </div>

        <div class="rl-section">
          <div class="rl-sec-title">\u{1F4DC} \u9055\u53CD\u5C65\u6B74\uFF08\u3053\u306E\u756A\u53F7\uFF09</div>
          ${clips.length === 0 ? `<div class="rl-empty">\u307E\u3060\u9055\u53CD\u306F\u767A\u751F\u3057\u3066\u3044\u307E\u305B\u3093</div>` : `<div class="rl-hist-list">
                  ${clips.slice(0, 5).map(
        (c) => `<div class="rl-hist-item"><b>${c.matchTime.toFixed(1)}\u79D2</b> \u2014 ${this.escapeHtml(c.playerName)}</div>`
      ).join("")}
                </div>`}
        </div>

        <div class="rl-section">
          <div class="rl-sec-title">\u{1F39E} \u9055\u53CD\u76F4\u524D5\u79D2\u30EA\u30D7\u30EC\u30A4</div>
          ${!activeClip ? `<div class="rl-empty">\u30EA\u30D7\u30EC\u30A4\u8A18\u9332\u306F\u307E\u3060\u3042\u308A\u307E\u305B\u3093</div>` : `
                <div class="rl-clip-picker">
                  ${clips.slice(0, 5).map(
        (c, idx) => `<button class="rl-clip-btn ${idx === this.activeClipIndex ? "active" : ""}" data-cidx="${idx}">#${idx + 1} ${this.escapeHtml(c.playerName)} (${c.matchTime.toFixed(0)}s)</button>`
      ).join("")}
                </div>
                <canvas id="rl-replay-canvas" width="320" height="170"></canvas>
                <div class="rl-frame-info" id="rl-frame-info"></div>
                <div class="rl-replay-controls">
                  <button class="rl-ctrl-btn" id="rl-play">\u25B6</button>
                  <button class="rl-ctrl-btn" id="rl-pause">\u23F8</button>
                  <button class="rl-ctrl-btn ${this.playbackSpeed === 0.5 ? "active" : ""}" id="rl-half">0.5x</button>
                  <button class="rl-ctrl-btn ${this.playbackSpeed === 0.25 ? "active" : ""}" id="rl-quarter">0.25x</button>
                  <button class="rl-ctrl-btn" id="rl-step-back">\u23EE</button>
                  <button class="rl-ctrl-btn" id="rl-step-fwd">\u23ED</button>
                  <input id="rl-seek" type="range" min="0" max="${maxFrame}" value="${Math.min(maxFrame, Math.round(this.playhead))}" />
                </div>
              `}
        </div>
      </div>
    `;
      this.bindRenderedEvents(activeClip);
      if (activeClip) {
        this.drawReplayFrame(activeClip, Math.min(maxFrame, Math.round(this.playhead)));
      }
    }
    bindRenderedEvents(activeClip) {
      const page = this.pages[this.activeRuleId];
      this.container.querySelector("#rl-close")?.addEventListener("click", () => this.close());
      this.container.querySelectorAll(".rl-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.activeRuleId = Number(btn.dataset.rule);
          this.activeClipIndex = 0;
          this.playhead = 0;
          this.playing = false;
          this.render();
        });
      });
      this.container.querySelectorAll(".rl-conf-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          page.confidence = btn.dataset.conf;
          this.render();
        });
      });
      const addHyp = () => {
        const inp = this.container.querySelector("#rl-hyp-new");
        const val = inp?.value.trim() ?? "";
        if (!val) return;
        page.hypotheses.push(val);
        this.render();
      };
      this.container.querySelector("#rl-hyp-add")?.addEventListener("click", addHyp);
      this.container.querySelector("#rl-hyp-new")?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") addHyp();
      });
      this.container.querySelectorAll(".rl-hyp-edit").forEach((inp) => {
        inp.addEventListener("input", () => {
          const idx = Number(inp.dataset.hidx);
          page.hypotheses[idx] = inp.value;
        });
      });
      this.container.querySelectorAll("[data-hdel]").forEach((btn) => {
        btn.addEventListener("click", () => {
          page.hypotheses.splice(Number(btn.dataset.hdel), 1);
          this.render();
        });
      });
      this.container.querySelector("#rl-notes")?.addEventListener("input", (e) => {
        page.notes = e.target.value;
      });
      this.container.querySelectorAll(".rl-clip-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.activeClipIndex = Number(btn.dataset.cidx);
          this.playhead = 0;
          this.playing = true;
          this.render();
        });
      });
      if (activeClip) {
        const maxFrame = Math.max(0, activeClip.frames.length - 1);
        this.container.querySelector("#rl-play")?.addEventListener("click", () => {
          if (this.playhead >= maxFrame) this.playhead = 0;
          this.playbackSpeed = 1;
          this.playing = true;
        });
        this.container.querySelector("#rl-pause")?.addEventListener("click", () => {
          this.playing = false;
        });
        this.container.querySelector("#rl-half")?.addEventListener("click", () => {
          this.playbackSpeed = 0.5;
          this.playing = true;
          this.render();
        });
        this.container.querySelector("#rl-quarter")?.addEventListener("click", () => {
          this.playbackSpeed = 0.25;
          this.playing = true;
          this.render();
        });
        this.container.querySelector("#rl-step-back")?.addEventListener("click", () => {
          this.playing = false;
          this.playhead = Math.max(0, Math.round(this.playhead) - 1);
          const slider = this.container.querySelector("#rl-seek");
          if (slider) slider.value = String(this.playhead);
          this.drawReplayFrame(activeClip, this.playhead);
        });
        this.container.querySelector("#rl-step-fwd")?.addEventListener("click", () => {
          this.playing = false;
          this.playhead = Math.min(maxFrame, Math.round(this.playhead) + 1);
          const slider = this.container.querySelector("#rl-seek");
          if (slider) slider.value = String(this.playhead);
          this.drawReplayFrame(activeClip, this.playhead);
        });
        this.container.querySelector("#rl-seek")?.addEventListener("input", (e) => {
          this.playing = false;
          this.playhead = Number(e.target.value);
          this.drawReplayFrame(activeClip, this.playhead);
        });
      }
    }
    getCombinedHypothesisText(ruleId) {
      const p = this.pages[ruleId];
      if (!p) return "";
      return [...p.hypotheses, p.notes].map((s) => s.trim()).filter(Boolean).join(" / ");
    }
    evaluateMatches(rules) {
      const keywords = [
        "\u8D64",
        "\u9752",
        "\u9EC4",
        "\u7DD1",
        "\u7D2B",
        "\u767D",
        "\u9ED2",
        "\u30B8\u30E3\u30F3\u30D7",
        "\u30C0\u30C3\u30B7\u30E5",
        "\u7A7A\u4E2D",
        "\u8FFD\u3044\u8D8A",
        "\u30B3\u30A4\u30F3",
        "\u5076\u6570",
        "\u5947\u6570",
        "\u982D\u4E0A",
        "\u9759\u6B62",
        "\u6B62\u307E",
        "\u58C1",
        "\u30EF\u30FC\u30D7",
        "\u6C37",
        "\u3057\u3083\u304C",
        "\u306F\u3057\u3054",
        "\u30C8\u30E9\u30F3\u30DD\u30EA\u30F3",
        "\u9023\u7D9A",
        "\u540C\u3058\u8272"
      ];
      const matchedIds = /* @__PURE__ */ new Set();
      for (const r of rules) {
        const combined = this.getCombinedHypothesisText(r.id);
        if (combined.length < 2) continue;
        for (const kw of keywords) {
          if (r.originalText.includes(kw) && combined.includes(kw)) {
            matchedIds.add(r.id);
            break;
          }
        }
      }
      return { hits: matchedIds.size, matchedIds };
    }
    escapeHtml(s) {
      return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
  };

  // src/ui/uiController.ts
  var UIController = class {
    net;
    root;
    recorder;
    ruleLab;
    screen = "title";
    selectedMode = "CLASSIC";
    nickname = "P1";
    roomCode = "POP01";
    // Free-text 10-rule slots (RULE 01..10)
    ruleInputs = Array.from({ length: 10 }, () => "");
    validatedRules = Array.from({ length: 10 }, () => null);
    ruleStatuses = Array.from(
      { length: 10 },
      () => ({ ok: false, msg: "" })
    );
    focusedRuleSlot = 0;
    titleEl;
    lobbyBarEl;
    lobbyWidgetsEl;
    stagePreviewEl;
    hudEl;
    rankListEl;
    editorEl;
    ruleLabEl;
    gameoverEl;
    violationBannerEl;
    toastEl;
    bannerTimeout = null;
    toastTimeout = null;
    lastGameoverShown = false;
    stagePreviewOpen = false;
    constructor(net, root, recorder) {
      this.net = net;
      this.root = root;
      this.recorder = recorder;
      this.roomCode = net.roomCode;
      this.buildDom();
      this.hydrateSavedProfile();
    }
    async hydrateSavedProfile() {
      const saved = await Platform.loadData("profile", {});
      if (saved?.nickname) {
        this.nickname = saved.nickname;
        const inp = this.titleEl.querySelector("#nr-nickname");
        if (inp) inp.value = this.nickname;
      }
    }
    buildDom() {
      this.root.innerHTML = "";
      this.lobbyBarEl = document.createElement("div");
      this.lobbyBarEl.className = "nr-lobby-bar hidden";
      this.lobbyBarEl.innerHTML = `
      <div class="nr-lb-left">
        <span class="nr-lb-room" id="lb-room-code">ROOM : ${this.roomCode}</span>
        <button class="nr-lb-btn" id="lb-copy-invite" title="\u62DB\u5F85URL\u3092\u30B3\u30D4\u30FC">\u{1F517} \u62DB\u5F85</button>
      </div>
      <div class="nr-lb-center">
        <button class="nr-lb-btn" id="lb-stage-btn">\u{1F5FA} \u30B9\u30C6\u30FC\u30B8</button>
        <button class="nr-lb-btn" id="lb-pub-btn">\u{1F310} \u516C\u958B</button>
        <button class="nr-lb-btn" id="lb-cpu-btn">\u{1F916} CPU:ON</button>
        <button class="nr-lb-btn nr-lb-rule-btn" id="lb-rule-btn">\u270F \u30EB\u30FC\u30EB\u4F5C\u6210 (0/10)</button>
        <button class="nr-lb-btn nr-lb-ready-btn" id="lb-ready-btn">\u2713 \u6E96\u5099OK</button>
        <button class="nr-lb-btn nr-lb-start-btn" id="lb-start-btn">\u25B6 \u8A66\u5408\u958B\u59CB</button>
      </div>
      <div class="nr-lb-right">
        <span class="nr-lb-players" id="lb-player-count">4 / 8 PLAYERS</span>
      </div>
    `;
      this.root.appendChild(this.lobbyBarEl);
      this.lobbyWidgetsEl = document.createElement("div");
      this.lobbyWidgetsEl.className = "nr-lobby-widgets hidden";
      this.lobbyWidgetsEl.innerHTML = `
      <div class="nr-lw-players" id="lw-players-box"></div>
      <div class="nr-lw-status" id="lw-status-box">RULES READY 0 / 10</div>
    `;
      this.root.appendChild(this.lobbyWidgetsEl);
      this.stagePreviewEl = document.createElement("div");
      this.stagePreviewEl.className = "nr-stage-popover hidden";
      this.stagePreviewEl.innerHTML = `
      <div class="nr-sp-head">
        <span>\u{1F5FA} \u30B9\u30C6\u30FC\u30B8\u9078\u629E</span>
        <button class="nr-btn-xs-light" id="sp-close">\u2715</button>
      </div>
      <div class="nr-sp-list">
        ${STAGE_CATALOG.map(
        (st) => `
          <button class="nr-sp-card" data-stage="${st.id}">
            <div class="nr-sp-dot" style="background:${st.badgeColor}"></div>
            <div>
              <div class="nr-sp-name">${st.name}</div>
              <div class="nr-sp-sub">${st.subtitle}</div>
            </div>
          </button>`
      ).join("")}
      </div>
    `;
      this.root.appendChild(this.stagePreviewEl);
      this.hudEl = document.createElement("div");
      this.hudEl.className = "nr-hud hidden";
      this.hudEl.innerHTML = `
      <div class="nr-hud-left">
        <div class="nr-hud-logo">NO RULES</div>
        <div class="nr-timer" id="nr-timer">05:00</div>
        <div class="nr-viol-pill" id="nr-viol-pill">\u9055\u53CD \xD70</div>
      </div>
      <div class="nr-rule-strip" id="nr-rule-strip">
        ${Array.from({ length: 10 }, (_, i) => {
        const n = i + 1;
        const pad = String(n).padStart(2, "0");
        return `<button class="nr-rule-chip" data-rule="${n}" title="RULE ${pad} \u3092RULE LAB\u3067\u958B\u304F">${pad}</button>`;
      }).join("")}
      </div>
      <div class="nr-hud-right">
        <button class="nr-btn-sm nr-btn-memo" id="nr-btn-notebook">\u{1F4D3} RULE LAB</button>
        <button class="nr-btn-sm" id="nr-btn-mute" title="\u97F3\u91CF">\u{1F50A}</button>
        <button class="nr-btn-sm" id="nr-btn-lobby" title="\u30ED\u30D3\u30FC\u3078">\u{1F3E0}</button>
      </div>
    `;
      this.root.appendChild(this.hudEl);
      this.rankListEl = document.createElement("div");
      this.rankListEl.className = "nr-live-rank hidden";
      this.root.appendChild(this.rankListEl);
      this.violationBannerEl = document.createElement("div");
      this.violationBannerEl.className = "nr-violation-banner hidden";
      this.root.appendChild(this.violationBannerEl);
      this.toastEl = document.createElement("div");
      this.toastEl.className = "nr-toast hidden";
      this.root.appendChild(this.toastEl);
      this.titleEl = document.createElement("div");
      this.titleEl.className = "nr-overlay";
      this.titleEl.innerHTML = `
      <div class="nr-title-card">
        <h1 class="nr-title-logo">NO RULES</h1>
        <p class="nr-title-sub">\u2015 \u30EB\u30FC\u30EB\u306E\u306A\u3044\u30A2\u30B9\u30EC\u30C1\u30C3\u30AF \u2015</p>
        <p class="nr-tagline">10\u500B\u306E\u96A0\u3057\u30EB\u30FC\u30EB\u3092\u63A8\u7406\u3057\u306A\u304C\u3089\u30B4\u30FC\u30EB\u3092\u76EE\u6307\u305B\uFF01</p>

        <div class="nr-lobby-inputs">
          <label class="nr-field">
            <span>\u306A\u307E\u3048</span>
            <input id="nr-nickname" type="text" maxlength="12" value="${this.nickname}" />
          </label>
          <label class="nr-field">
            <span>\u30EB\u30FC\u30E0\u30B3\u30FC\u30C9</span>
            <input id="nr-roomcode" type="text" maxlength="10" value="${this.roomCode}" />
          </label>
        </div>

        <div class="nr-cta-row">
          <button class="nr-btn-primary" id="nr-enter-lobby" aria-label="Start Play \u30ED\u30D3\u30FC\u306B\u5165\u308B">\u25B6 \u30ED\u30D3\u30FC\u306B\u5165\u308B</button>
          <button class="nr-btn-sunny" id="nr-quick-start">\u26A1 \u3059\u3050\u8A66\u5408\u958B\u59CB</button>
          <button class="nr-btn-secondary" id="nr-quick-match">\u{1F310} \u30AF\u30A4\u30C3\u30AF\u30DE\u30C3\u30C1</button>
        </div>

        <div class="nr-controls-hint">
          <span><b>A / D</b> \u79FB\u52D5</span>
          <span><b>Space</b> \u30B8\u30E3\u30F3\u30D7 / \u58C1\u30AD\u30C3\u30AF</span>
          <span><b>Shift</b> \u30C0\u30C3\u30B7\u30E5</span>
          <span><b>S</b> \u3057\u3083\u304C\u3080</span>
          <span><b>Tab</b> RULE LAB</span>
        </div>
      </div>
    `;
      this.root.appendChild(this.titleEl);
      this.editorEl = document.createElement("div");
      this.editorEl.className = "nr-overlay hidden";
      this.editorEl.innerHTML = `
      <div class="nr-modal nr-editor-modal">
        <div class="nr-modal-header">
          <div>
            <h2>\u270F \u96A0\u3057\u30EB\u30FC\u30EB\u4F5C\u6210\uFF08RULE 01\u301C10\uFF09</h2>
            <p class="nr-muted">\u81EA\u7531\u306A\u65E5\u672C\u8A9E\u306710\u500B\u306E\u30EB\u30FC\u30EB\u3092\u5165\u529B\u3002AI\u5BE9\u67FB\u3067\u5224\u5B9A\u53EF\u80FD\u6027\u3092\u30C1\u30A7\u30C3\u30AF\u3057\u307E\u3059\u3002</p>
          </div>
          <button class="nr-btn-sm" id="nr-editor-back">\u2190 \u30ED\u30D3\u30FC\u3078</button>
        </div>
        <div class="nr-editor-grid">
          <div class="nr-editor-slots" id="nr-editor-slots"></div>
          <div class="nr-editor-side">
            <div class="nr-side-card">
              <div class="nr-side-title">\u{1F50D} \u30E9\u30A4\u30D6\u30D7\u30EC\u30D3\u30E5\u30FC</div>
              <div class="nr-side-body" id="nr-editor-preview">\u5DE6\u306E\u30EB\u30FC\u30EB\u6B04\u3092\u9078\u3093\u3067\u300CAI\u5BE9\u67FB\u300D\u3092\u62BC\u3059\u3068\u5224\u5B9A\u30ED\u30B8\u30C3\u30AF\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3059\u3002</div>
            </div>
            <div class="nr-side-card">
              <div class="nr-side-title">\u{1F3AE} \u30ED\u30D3\u30FC\u5F85\u6A5F\u4E2D</div>
              <div class="nr-side-body" id="nr-editor-waiting"></div>
            </div>
          </div>
        </div>
        <div class="nr-modal-footer">
          <span class="nr-editor-count" id="nr-editor-count">\u5BE9\u67FB\u901A\u904E\uFF1A0 / 10</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="nr-btn-secondary" id="nr-rule-clear">\u{1F5D1} \u5168\u6D88\u53BB</button>
            <button class="nr-btn-sunny" id="nr-rule-autofill">\u{1F3B2} \u81EA\u52D5\u751F\u6210</button>
            <button class="nr-btn-primary" id="nr-rule-launch">\u25B6 \u30EB\u30FC\u30EB\u78BA\u5B9A\u30FB\u958B\u59CB</button>
          </div>
        </div>
      </div>
    `;
      this.root.appendChild(this.editorEl);
      this.ruleLabEl = document.createElement("div");
      this.ruleLabEl.className = "rl-panel hidden";
      this.root.appendChild(this.ruleLabEl);
      this.ruleLab = new RuleLabController(this.recorder, this.ruleLabEl, () => {
        if (this.screen === "playing" || this.screen === "lobby") {
          Platform.setTouchControls(true);
        }
      });
      this.gameoverEl = document.createElement("div");
      this.gameoverEl.className = "nr-overlay hidden";
      this.gameoverEl.innerHTML = `<div class="nr-modal nr-result-modal" id="nr-result-body"></div>`;
      this.root.appendChild(this.gameoverEl);
      this.bindEvents();
    }
    bindEvents() {
      const readInputs = () => {
        const nickEl = this.titleEl.querySelector("#nr-nickname");
        const roomEl = this.titleEl.querySelector("#nr-roomcode");
        this.nickname = (nickEl?.value.trim() || "P1").slice(0, 12);
        this.roomCode = (roomEl?.value.trim().toUpperCase() || "POP01").slice(0, 10);
        Platform.saveData("profile", { nickname: this.nickname });
      };
      this.titleEl.querySelector("#nr-enter-lobby")?.addEventListener("click", () => {
        soundManager.unlock();
        soundManager.play("click");
        readInputs();
        this.net.tryConnectOnline(this.roomCode, this.nickname).catch(() => {
        });
        this.enterLobby();
      });
      this.titleEl.querySelector("#nr-quick-start")?.addEventListener("click", () => {
        soundManager.unlock();
        soundManager.play("click");
        readInputs();
        this.startMatchNow();
      });
      this.titleEl.querySelector("#nr-quick-match")?.addEventListener("click", () => {
        soundManager.unlock();
        soundManager.play("click");
        readInputs();
        this.net.tryConnectOnline("QUICK", this.nickname).catch(() => {
        });
        this.enterLobby();
        this.showToast("\u30AF\u30A4\u30C3\u30AF\u30DE\u30C3\u30C1\u306E\u30ED\u30D3\u30FC\u306B\u53C2\u52A0\u3057\u307E\u3057\u305F\uFF01");
      });
      this.lobbyBarEl.querySelector("#lb-copy-invite")?.addEventListener("click", () => {
        soundManager.play("click");
        const url = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(this.net.roomCode)}`;
        navigator.clipboard?.writeText(url).catch(() => {
        });
        this.showToast(`\u62DB\u5F85URL\u3092\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F\uFF01 (ROOM: ${this.net.roomCode})`);
      });
      this.lobbyBarEl.querySelector("#lb-stage-btn")?.addEventListener("click", () => {
        soundManager.play("click");
        this.stagePreviewOpen = !this.stagePreviewOpen;
        this.stagePreviewEl.classList.toggle("hidden", !this.stagePreviewOpen);
      });
      this.stagePreviewEl.querySelector("#sp-close")?.addEventListener("click", () => {
        this.stagePreviewOpen = false;
        this.stagePreviewEl.classList.add("hidden");
      });
      this.stagePreviewEl.querySelectorAll(".nr-sp-card").forEach((card) => {
        card.addEventListener("click", () => {
          soundManager.play("click");
          const stId = card.dataset.stage;
          this.net.updateRoomSettings({ stageId: stId });
          this.stagePreviewOpen = false;
          this.stagePreviewEl.classList.add("hidden");
          const meta = STAGE_CATALOG.find((s) => s.id === stId);
          if (meta) this.showToast(`\u30B9\u30C6\u30FC\u30B8\u3092\u300C${meta.name}\u300D\u306B\u5909\u66F4\u3057\u307E\u3057\u305F`);
        });
      });
      this.lobbyBarEl.querySelector("#lb-pub-btn")?.addEventListener("click", () => {
        soundManager.play("click");
        this.net.updateRoomSettings({ isPublic: !this.net.latestSnapshot.isPublic });
      });
      this.lobbyBarEl.querySelector("#lb-cpu-btn")?.addEventListener("click", () => {
        soundManager.play("click");
        this.net.updateRoomSettings({ cpuEnabled: !this.net.latestSnapshot.cpuEnabled });
      });
      this.lobbyBarEl.querySelector("#lb-rule-btn")?.addEventListener("click", () => {
        soundManager.play("click");
        this.openRuleEditor();
      });
      this.lobbyBarEl.querySelector("#lb-ready-btn")?.addEventListener("click", () => {
        soundManager.play("click");
        this.net.toggleReady();
      });
      this.lobbyBarEl.querySelector("#lb-start-btn")?.addEventListener("click", () => {
        soundManager.play("click");
        const readyRules = this.validatedRules.filter((r) => r !== null);
        this.startMatchNow(readyRules.length === 10 ? readyRules : void 0);
      });
      this.hudEl.querySelector("#nr-btn-notebook")?.addEventListener("click", () => {
        soundManager.play("click");
        this.toggleNotebook();
      });
      this.hudEl.querySelectorAll(".nr-rule-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          soundManager.play("click");
          const rId = Number(chip.dataset.rule);
          this.ruleLab.open(rId);
          Platform.setTouchControls(false);
        });
      });
      this.hudEl.querySelector("#nr-btn-mute")?.addEventListener("click", (e) => {
        const muted = soundManager.toggleMute();
        e.currentTarget.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
      this.hudEl.querySelector("#nr-btn-lobby")?.addEventListener("click", () => {
        soundManager.play("click");
        this.returnToLobby();
      });
      this.editorEl.querySelector("#nr-editor-back")?.addEventListener("click", () => {
        soundManager.play("click");
        this.enterLobby();
      });
      this.editorEl.querySelector("#nr-rule-clear")?.addEventListener("click", () => {
        soundManager.play("click");
        this.ruleInputs = Array.from({ length: 10 }, () => "");
        this.validatedRules = Array.from({ length: 10 }, () => null);
        this.ruleStatuses = Array.from({ length: 10 }, () => ({ ok: false, msg: "" }));
        this.syncRuleProgressToRoom();
        this.renderRuleEditorSlots();
      });
      this.editorEl.querySelector("#nr-rule-autofill")?.addEventListener("click", async () => {
        soundManager.play("click");
        const generated = await this.net.generateRulesWithServerOrLocal(this.nickname);
        let genIdx = 0;
        for (let i = 0; i < 10; i++) {
          if (!this.validatedRules[i]) {
            while (genIdx < generated.length && this.validatedRules.some((r) => r && r.originalText === generated[genIdx].originalText)) {
              genIdx++;
            }
            if (genIdx < generated.length) {
              const r = { ...generated[genIdx], id: i + 1 };
              this.validatedRules[i] = r;
              this.ruleInputs[i] = r.originalText;
              this.ruleStatuses[i] = { ok: true, msg: "OK", summary: r.originalText };
              genIdx++;
            }
          }
        }
        this.syncRuleProgressToRoom();
        this.renderRuleEditorSlots();
      });
      this.editorEl.querySelector("#nr-rule-launch")?.addEventListener("click", async () => {
        soundManager.play("click");
        for (let i = 0; i < 10; i++) {
          if (this.ruleInputs[i].trim() && !this.validatedRules[i]) {
            await this.validateSingleRuleSlot(i);
          }
        }
        const validList = this.validatedRules.filter((r) => r !== null);
        if (validList.length < 10) {
          this.showToast(`\u3042\u3068 ${10 - validList.length} \u500B\u306E\u30EB\u30FC\u30EB\u3092\u5165\u529B\uFF08\u307E\u305F\u306F\u81EA\u52D5\u751F\u6210\uFF09\u3057\u3066\u304F\u3060\u3055\u3044\uFF01`);
          this.renderRuleEditorSlots();
          return;
        }
        this.startMatchNow(validList.map((r, idx) => ({ ...r, id: idx + 1 })));
      });
    }
    renderRuleEditorSlots() {
      const container = this.editorEl.querySelector("#nr-editor-slots");
      if (!container) return;
      container.innerHTML = Array.from({ length: 10 }, (_, i) => {
        const pad = String(i + 1).padStart(2, "0");
        const st = this.ruleStatuses[i];
        const statusCls = st.msg ? st.ok ? "ok" : "err" : "";
        return `
        <div class="nr-slot-row ${i === this.focusedRuleSlot ? "focused" : ""}">
          <span class="nr-rule-badge">RULE ${pad}</span>
          <input class="nr-slot-input" data-slot="${i}" type="text"
            value="${this.escapeHtml(this.ruleInputs[i])}"
            placeholder="\u4F8B\uFF1A\u8D64\u3044\u5E8A\u3092\u8E0F\u3093\u3067\u306F\u3044\u3051\u306A\u3044 / 3\u56DE\u9023\u7D9A\u30B8\u30E3\u30F3\u30D7\u7981\u6B62" />
          <button class="nr-btn-xs-check" data-check="${i}">AI\u5BE9\u67FB</button>
          <span class="nr-slot-status ${statusCls}">${this.escapeHtml(st.msg)}</span>
        </div>
      `;
      }).join("");
      container.querySelectorAll(".nr-slot-input").forEach((inp) => {
        inp.addEventListener("focus", () => {
          this.focusedRuleSlot = Number(inp.dataset.slot);
          this.updateEditorPreview();
        });
        inp.addEventListener("input", () => {
          const idx = Number(inp.dataset.slot);
          this.ruleInputs[idx] = inp.value;
          this.validatedRules[idx] = null;
          this.ruleStatuses[idx] = { ok: false, msg: "" };
          this.syncRuleProgressToRoom();
          this.updateEditorPreview();
        });
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            this.validateSingleRuleSlot(Number(inp.dataset.slot));
          }
        });
      });
      container.querySelectorAll("[data-check]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.check);
          this.focusedRuleSlot = idx;
          this.validateSingleRuleSlot(idx);
        });
      });
      const validCount = this.validatedRules.filter(Boolean).length;
      const cntEl = this.editorEl.querySelector("#nr-editor-count");
      if (cntEl) cntEl.textContent = `\u5BE9\u67FB\u901A\u904E\uFF1A${validCount} / 10`;
      this.updateEditorPreview();
    }
    updateEditorPreview() {
      const prevEl = this.editorEl.querySelector("#nr-editor-preview");
      if (prevEl) {
        const i = this.focusedRuleSlot;
        const pad = String(i + 1).padStart(2, "0");
        const r = this.validatedRules[i];
        const st = this.ruleStatuses[i];
        if (r) {
          prevEl.innerHTML = `<div class="nr-prev-ok"><b>RULE ${pad} \u5BE9\u67FBOK</b><br>${this.escapeHtml(st.summary || r.originalText)}</div>`;
        } else if (st.msg) {
          prevEl.innerHTML = `<div class="nr-prev-err"><b>RULE ${pad} \u8981\u4FEE\u6B63</b><br>${this.escapeHtml(st.msg)}</div>`;
        } else {
          prevEl.textContent = `RULE ${pad} \u3092\u5165\u529B\u3057\u3066\u300CAI\u5BE9\u67FB\u300D\u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044\u3002`;
        }
      }
      const waitEl = this.editorEl.querySelector("#nr-editor-waiting");
      if (waitEl) {
        const players = this.net.latestSnapshot.players;
        waitEl.innerHTML = players.map((p) => `<span class="nr-wait-chip">${this.escapeHtml(p.name)}</span>`).join("");
      }
    }
    async validateSingleRuleSlot(idx) {
      const text = (this.ruleInputs[idx] ?? "").trim();
      if (!text) {
        this.validatedRules[idx] = null;
        this.ruleStatuses[idx] = { ok: false, msg: "\u8981\u4FEE\u6B63: \u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044" };
        this.syncRuleProgressToRoom();
        this.renderRuleEditorSlots();
        return;
      }
      const others = this.validatedRules.filter(
        (r, i) => r !== null && i !== idx
      );
      const res = await this.net.parseRuleWithServerOrLocal(text, others);
      if (!res.valid || !res.rule) {
        this.validatedRules[idx] = null;
        this.ruleStatuses[idx] = {
          ok: false,
          msg: res.reason || "\u8981\u4FEE\u6B63\uFF1A\u5225\u306E\u8868\u73FE\u306B\u8A00\u3044\u63DB\u3048\u3066\u304F\u3060\u3055\u3044\u3002"
        };
      } else {
        this.validatedRules[idx] = {
          id: idx + 1,
          authorName: this.nickname,
          ...res.rule
        };
        this.ruleStatuses[idx] = {
          ok: true,
          msg: "OK",
          summary: res.normalizedSummary || text
        };
      }
      this.syncRuleProgressToRoom();
      this.renderRuleEditorSlots();
    }
    syncRuleProgressToRoom() {
      const count = this.validatedRules.filter(Boolean).length;
      this.net.setRuleProgress(count);
    }
    enterLobby() {
      this.screen = "lobby";
      this.lastGameoverShown = false;
      this.ruleLab.close();
      this.titleEl.classList.add("hidden");
      this.editorEl.classList.add("hidden");
      this.hudEl.classList.add("hidden");
      this.rankListEl.classList.add("hidden");
      this.gameoverEl.classList.add("hidden");
      this.violationBannerEl.classList.add("hidden");
      this.lobbyBarEl.classList.remove("hidden");
      this.lobbyWidgetsEl.classList.remove("hidden");
      Platform.setTouchControls(true);
    }
    returnToLobby() {
      this.net.returnToLobby();
      this.enterLobby();
    }
    openRuleEditor() {
      this.screen = "rule_editor";
      this.titleEl.classList.add("hidden");
      this.stagePreviewEl.classList.add("hidden");
      this.stagePreviewOpen = false;
      this.editorEl.classList.remove("hidden");
      this.renderRuleEditorSlots();
      Platform.setTouchControls(false);
    }
    startMatchNow(rules) {
      this.screen = "playing";
      this.lastGameoverShown = false;
      this.recorder.reset();
      this.ruleLab.resetAll();
      this.ruleLab.close();
      this.titleEl.classList.add("hidden");
      this.lobbyBarEl.classList.add("hidden");
      this.lobbyWidgetsEl.classList.add("hidden");
      this.stagePreviewEl.classList.add("hidden");
      this.editorEl.classList.add("hidden");
      this.gameoverEl.classList.add("hidden");
      this.hudEl.classList.remove("hidden");
      this.rankListEl.classList.remove("hidden");
      Platform.setTouchControls(true);
      this.net.startMatch(
        this.selectedMode,
        rules,
        this.nickname,
        this.roomCode,
        this.net.latestSnapshot.stageId
      );
    }
    toggleNotebook(force) {
      if (this.screen !== "playing" && this.screen !== "gameover") return;
      const wantOpen = force !== void 0 ? force : !this.ruleLab.isOpen;
      if (wantOpen) {
        this.ruleLab.open();
        Platform.setTouchControls(false);
      } else {
        this.ruleLab.close();
      }
    }
    showToast(msg) {
      this.toastEl.textContent = msg;
      this.toastEl.classList.remove("hidden");
      if (this.toastTimeout !== null) window.clearTimeout(this.toastTimeout);
      this.toastTimeout = window.setTimeout(() => {
        this.toastEl.classList.add("hidden");
      }, 2600);
    }
    onViolation(ev) {
      this.recorder.captureViolation(ev, this.net.latestSnapshot);
      this.ruleLab.notifyNewViolation(ev.ruleNumbers);
      for (const num of ev.ruleNumbers) {
        const chip = this.hudEl.querySelector(`.nr-rule-chip[data-rule="${num}"]`);
        if (chip) {
          chip.classList.remove("flash");
          void chip.offsetWidth;
          chip.classList.add("flash");
        }
      }
      const ruleStr = ev.ruleNumbers.map((n) => `\u25B2 RULE ${String(n).padStart(2, "0")}`).join(" & ");
      this.violationBannerEl.innerHTML = `
      <div class="nr-vb-code">${ruleStr}</div>
      <div class="nr-vb-who">${this.escapeHtml(ev.playerName)}</div>
    `;
      this.violationBannerEl.classList.remove("hidden");
      if (this.bannerTimeout !== null) window.clearTimeout(this.bannerTimeout);
      this.bannerTimeout = window.setTimeout(() => {
        this.violationBannerEl.classList.add("hidden");
      }, 1600);
    }
    updateFromSnapshot(snap) {
      this.ruleLab.currentStageId = snap.stageId;
      if (snap.phase === "playing") {
        this.recorder.recordSnapshot(snap);
      }
      if (snap.phase === "playing" && this.screen === "lobby") {
        this.screen = "playing";
        this.lobbyBarEl.classList.add("hidden");
        this.lobbyWidgetsEl.classList.add("hidden");
        this.stagePreviewEl.classList.add("hidden");
        this.hudEl.classList.remove("hidden");
        this.rankListEl.classList.remove("hidden");
      }
      if (this.screen === "lobby" || this.screen === "rule_editor") {
        const roomEl = this.lobbyBarEl.querySelector("#lb-room-code");
        if (roomEl) roomEl.textContent = `ROOM : ${snap.roomCode}`;
        const cntEl = this.lobbyBarEl.querySelector("#lb-player-count");
        if (cntEl) cntEl.textContent = `${snap.players.length} / 8 PLAYERS`;
        const pubEl = this.lobbyBarEl.querySelector("#lb-pub-btn");
        if (pubEl) pubEl.textContent = snap.isPublic ? "\u{1F310} \u516C\u958B" : "\u{1F512} \u975E\u516C\u958B";
        const cpuEl = this.lobbyBarEl.querySelector("#lb-cpu-btn");
        if (cpuEl) cpuEl.textContent = snap.cpuEnabled ? "\u{1F916} CPU:ON" : "\u{1F916} CPU:OFF";
        const ruleBtn = this.lobbyBarEl.querySelector("#lb-rule-btn");
        if (ruleBtn) ruleBtn.textContent = `\u270F \u30EB\u30FC\u30EB\u4F5C\u6210 (${snap.ruleProgressCount}/10)`;
        const readyBtn = this.lobbyBarEl.querySelector("#lb-ready-btn");
        if (readyBtn) {
          const amReady = snap.readyPlayerIds.includes(this.net.localPlayerId);
          readyBtn.classList.toggle("is-ready", amReady);
          readyBtn.textContent = amReady ? "\u2713 \u6E96\u5099\u5B8C\u4E86" : "\u6E96\u5099OK";
        }
        const stMeta = STAGE_CATALOG.find((s) => s.id === snap.stageId);
        const stBtn = this.lobbyBarEl.querySelector("#lb-stage-btn");
        if (stBtn && stMeta) stBtn.textContent = `\u{1F5FA} ${stMeta.name}`;
        const playersBox = this.lobbyWidgetsEl.querySelector("#lw-players-box");
        if (playersBox) {
          playersBox.innerHTML = `<div class="nr-lw-title">PLAYERS</div>` + snap.players.slice(0, 8).map((p) => {
            const rdy = snap.readyPlayerIds.includes(p.id) ? "\u2713" : "\u2026";
            return `<div class="nr-lw-row"><span>${this.escapeHtml(p.name)}</span><b>${rdy}</b></div>`;
          }).join("");
        }
        const statusBox = this.lobbyWidgetsEl.querySelector("#lw-status-box");
        if (statusBox) {
          statusBox.textContent = `RULES READY ${snap.ruleProgressCount} / 10`;
        }
        this.stagePreviewEl.querySelectorAll(".nr-sp-card").forEach((c) => {
          c.classList.toggle("active", c.dataset.stage === snap.stageId);
        });
      }
      if (this.screen === "playing") {
        const sec = Math.ceil(snap.timeRemaining);
        const mm = String(Math.floor(sec / 60)).padStart(2, "0");
        const ss = String(sec % 60).padStart(2, "0");
        const timerEl = this.hudEl.querySelector("#nr-timer");
        if (timerEl) timerEl.textContent = `${mm}:${ss}`;
        const me = snap.players.find((p) => p.id === this.net.localPlayerId);
        const violEl = this.hudEl.querySelector("#nr-viol-pill");
        if (violEl && me) violEl.textContent = `\u9055\u53CD \xD7${me.violations}`;
        for (let i = 1; i <= 10; i++) {
          const chip = this.hudEl.querySelector(`.nr-rule-chip[data-rule="${i}"]`);
          if (chip) {
            chip.classList.toggle("triggered", (snap.ruleViolationCounts[i] ?? 0) > 0);
          }
        }
        const ranked = [...snap.players].filter((p) => !p.isSpectator).sort((a, b) => {
          if (a.finished && !b.finished) return -1;
          if (!a.finished && b.finished) return 1;
          return b.x - a.x;
        }).slice(0, 4);
        this.rankListEl.innerHTML = ranked.map(
          (p, idx) => `<div class="nr-lr-row ${p.id === this.net.localPlayerId ? "me" : ""}"><span>${idx + 1}</span><span>${this.escapeHtml(p.name)}</span></div>`
        ).join("");
        if (snap.phase === "gameover" && !this.lastGameoverShown) {
          this.lastGameoverShown = true;
          this.showGameOver(snap);
        }
      }
    }
    showGameOver(snap) {
      this.screen = "gameover";
      this.rankListEl.classList.add("hidden");
      this.gameoverEl.classList.remove("hidden");
      Platform.setTouchControls(false);
      const ranked = [...snap.players].filter((p) => !p.isSpectator).sort((a, b) => {
        if (a.finished && !b.finished) return -1;
        if (!a.finished && b.finished) return 1;
        if (a.finished && b.finished) return (a.finishTime ?? 999) - (b.finishTime ?? 999);
        if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
        return b.x - a.x;
      });
      const rules = snap.revealedRules ?? [];
      const { hits, matchedIds } = this.ruleLab.evaluateMatches(rules);
      const accuracyPct = rules.length > 0 ? Math.round(hits / rules.length * 100) : 0;
      const mostViolPlayer = [...ranked].sort((a, b) => b.violations - a.violations)[0];
      const fastestPlayer = ranked[0];
      const top5Rules = rules.map((r) => ({ rule: r, count: snap.ruleViolationCounts[r.id] ?? 0 })).sort((a, b) => b.count - a.count).slice(0, 5);
      const topTrickRule = top5Rules[0];
      const podiumOrder = [1, 0, 2, 3].filter((idx) => idx < ranked.length);
      const podiumHeights = [100, 74, 58, 44];
      const ruleCardsHtml = rules.map((r) => {
        const hyp = this.ruleLab.getCombinedHypothesisText(r.id);
        const matched = matchedIds.has(r.id);
        const cnt = snap.ruleViolationCounts[r.id] ?? 0;
        return `
          <div class="nr-exposed-row ${matched ? "hit" : ""}">
            <div class="nr-exposed-num">RULE ${String(r.id).padStart(2, "0")}</div>
            <div class="nr-exposed-main">
              <div class="nr-exposed-text">${this.escapeHtml(r.originalText)}</div>
              <div class="nr-exposed-note">\u3042\u306A\u305F\u306E\u4EEE\u8AAC: ${hyp ? this.escapeHtml(hyp) : "\uFF08\u672A\u8A18\u5165\uFF09"} ${matched ? "\u2705 \u7684\u4E2D!" : ""}</div>
            </div>
            <div class="nr-exposed-cnt">\u9055\u53CD ${cnt}\u56DE</div>
          </div>`;
      }).join("");
      const body = this.gameoverEl.querySelector("#nr-result-body");
      body.innerHTML = `
      <div class="nr-modal-header">
        <div>
          <h2>\u{1F513} RULE EXPOSED \u2014 \u516810\u30EB\u30FC\u30EB\u516C\u958B\uFF01</h2>
          <p class="nr-muted">\u63A8\u7406\u7684\u4E2D\u7387 <b>${accuracyPct}%</b> (${hits}/${rules.length})</p>
        </div>
        <div class="nr-hit-badge">\u7684\u4E2D ${accuracyPct}%</div>
      </div>

      <div class="nr-podium">
        ${podiumOrder.map((rankIdx) => {
        const p = ranked[rankIdx];
        const h = podiumHeights[rankIdx] ?? 44;
        return `
              <div class="nr-podium-col rank-${rankIdx + 1}">
                <div class="nr-pod-name">${this.escapeHtml(p.name)}</div>
                <div class="nr-pod-bar" style="height:${h}px"><span>${rankIdx + 1}\u4F4D</span></div>
              </div>`;
      }).join("")}
      </div>

      <div class="nr-awards-grid">
        <div class="nr-award-card"><span>\u{1F575}\uFE0F \u540D\u63A2\u5075\u8CDE</span><b>${this.escapeHtml(this.nickname)} (${accuracyPct}%)</b></div>
        <div class="nr-award-card"><span>\u26A1 \u6700\u901F\u30E9\u30F3\u30CA\u30FC</span><b>${this.escapeHtml(fastestPlayer?.name ?? "\u2014")}</b></div>
        <div class="nr-award-card"><span>\u{1F4A5} \u6700\u591A\u9055\u53CD\u8CDE</span><b>${this.escapeHtml(mostViolPlayer?.name ?? "\u2014")} (${mostViolPlayer?.violations ?? 0}\u56DE)</b></div>
        <div class="nr-award-card"><span>\u{1F3AD} \u6700\u5F37\u30C8\u30E9\u30C3\u30D7</span><b>RULE ${String(topTrickRule?.rule.id ?? 1).padStart(2, "0")} (${topTrickRule?.count ?? 0}\u56DE)</b></div>
      </div>

      <div class="nr-top5-box">
        <div class="nr-top5-title">\u{1F525} \u9055\u53CD\u6570 TOP 5 \u30EB\u30FC\u30EB</div>
        <div class="nr-top5-row">
          ${top5Rules.map(
        (item) => `<span class="nr-top5-chip">RULE ${String(item.rule.id).padStart(2, "0")} (${item.count}\u56DE)</span>`
      ).join("")}
        </div>
      </div>

      <div class="nr-exposed-list">${ruleCardsHtml}</div>

      <div class="nr-modal-footer">
        <button class="nr-btn-secondary" id="nr-res-lab">\u{1F4D3} RULE LAB\u3092\u898B\u308B</button>
        <button class="nr-btn-secondary" id="nr-res-lobby">\u{1F3E0} \u30ED\u30D3\u30FC\u3078\u623B\u308B</button>
        <button class="nr-btn-primary" id="nr-res-replay">\u25B6 \u3082\u3046\u4E00\u5EA6</button>
      </div>
    `;
      body.querySelector("#nr-res-lab")?.addEventListener("click", () => {
        soundManager.play("click");
        this.ruleLab.open();
      });
      body.querySelector("#nr-res-lobby")?.addEventListener("click", () => {
        soundManager.play("click");
        this.returnToLobby();
      });
      body.querySelector("#nr-res-replay")?.addEventListener("click", () => {
        soundManager.play("click");
        this.startMatchNow();
      });
    }
    escapeHtml(s) {
      return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
  };

  // src/game/replayRecorder.ts
  var MAX_BUFFER_SECONDS = 5.2;
  var SAMPLE_INTERVAL_TICKS = 2;
  var MAX_CLIPS_PER_RULE = 10;
  var ReplayRecorder = class {
    buffers = /* @__PURE__ */ new Map();
    clipsByRule = /* @__PURE__ */ new Map();
    lastSampleTick = -1;
    constructor() {
      this.reset();
    }
    reset() {
      this.buffers.clear();
      this.clipsByRule.clear();
      for (let i = 1; i <= 10; i++) {
        this.clipsByRule.set(i, []);
      }
      this.lastSampleTick = -1;
    }
    recordSnapshot(snap) {
      if (snap.phase !== "playing") return;
      if (snap.tick === this.lastSampleTick) return;
      if (this.lastSampleTick >= 0 && snap.tick - this.lastSampleTick < SAMPLE_INTERVAL_TICKS) {
        return;
      }
      this.lastSampleTick = snap.tick;
      const elapsed = snap.matchDuration - snap.timeRemaining;
      const activePlayers = snap.players.filter((p) => !p.isSpectator && !p.eliminated);
      for (const p of activePlayers) {
        let buf = this.buffers.get(p.id);
        if (!buf) {
          buf = [];
          this.buffers.set(p.id, buf);
        }
        const nearby = [];
        for (const other of activePlayers) {
          if (other.id === p.id) continue;
          if (Math.hypot(other.x - p.x, other.y - p.y) < 160) {
            nearby.push({ x: other.x, y: other.y, name: other.name });
          }
        }
        buf.push({
          t: elapsed,
          x: p.x,
          y: p.y,
          vx: p.vx,
          vy: p.vy,
          facing: p.facing,
          onGround: p.onGround,
          onWall: p.onWall,
          onLadder: p.onLadder,
          onIce: p.onIce,
          dashing: p.dashing,
          crouching: p.crouching,
          consecutiveJumps: p.consecutiveJumps,
          floorColor: p.currentFloorColor,
          coins: p.coins,
          idleTime: p.idleTime,
          nearbyPlayers: nearby
        });
        while (buf.length > 0 && elapsed - buf[0].t > MAX_BUFFER_SECONDS) {
          buf.shift();
        }
        if (buf.length > 160) {
          buf.splice(0, buf.length - 160);
        }
      }
    }
    captureViolation(ev, snap) {
      const rawBuf = this.buffers.get(ev.playerId) ?? [];
      const frames = rawBuf.map((f) => ({
        ...f,
        nearbyPlayers: f.nearbyPlayers.map((np) => ({ ...np }))
      }));
      const matchTime = snap.matchDuration - snap.timeRemaining;
      for (const ruleNum of ev.ruleNumbers) {
        const list = this.clipsByRule.get(ruleNum) ?? [];
        list.unshift({
          id: ev.id,
          ruleNumber: ruleNum,
          playerId: ev.playerId,
          playerName: ev.playerName,
          matchTime,
          x: ev.x,
          y: ev.y,
          frames
        });
        if (list.length > MAX_CLIPS_PER_RULE) list.pop();
        this.clipsByRule.set(ruleNum, list);
      }
    }
    /**
     * Pure observation-only statistical summary for a rule number.
     * NEVER peeks at or reveals actual hidden rules—computes strictly from recorded frames!
     */
    analyzeRuleObservations(ruleNum) {
      const clips = this.clipsByRule.get(ruleNum) ?? [];
      if (clips.length === 0) return [];
      const total = clips.length;
      let airborne = 0;
      let dashing = 0;
      let crouching = 0;
      let onLadder = 0;
      let onIce = 0;
      let multiJump = 0;
      let airTurn = 0;
      let nearPlayer = 0;
      let evenCoins = 0;
      let oddCoins = 0;
      let idle = 0;
      const colorCounts = /* @__PURE__ */ new Map();
      for (const clip of clips) {
        const last = clip.frames[clip.frames.length - 1];
        if (!last) continue;
        if (!last.onGround) airborne++;
        if (last.dashing) dashing++;
        if (last.crouching) crouching++;
        if (last.onLadder) onLadder++;
        if (last.onIce) onIce++;
        if (last.consecutiveJumps >= 2) multiJump++;
        if (last.nearbyPlayers.length > 0) nearPlayer++;
        if (last.coins > 0 && last.coins % 2 === 0) evenCoins++;
        if (last.coins % 2 === 1) oddCoins++;
        if (last.idleTime >= 2.5) idle++;
        if (last.onGround && last.floorColor !== "neutral") {
          colorCounts.set(last.floorColor, (colorCounts.get(last.floorColor) ?? 0) + 1);
        }
        const recentAir = clip.frames.filter((f) => last.t - f.t < 1.2 && !f.onGround);
        let sawPos = false;
        let sawNeg = false;
        for (const f of recentAir) {
          if (f.vx > 30) sawPos = true;
          if (f.vx < -30) sawNeg = true;
        }
        if (sawPos && sawNeg) airTurn++;
      }
      const stats = [];
      if (airborne > 0) stats.push({ label: "\u7A7A\u4E2D\u3067\u306E\u9055\u53CD", count: airborne, total });
      if (airTurn > 0) stats.push({ label: "\u7A7A\u4E2D\u3067\u65B9\u5411\u8EE2\u63DB\u3042\u308A", count: airTurn, total });
      if (dashing > 0) stats.push({ label: "\u30C0\u30C3\u30B7\u30E5\u4E2D", count: dashing, total });
      if (multiJump > 0) stats.push({ label: "\u9023\u7D9A\u30B8\u30E3\u30F3\u30D7\u4E2D", count: multiJump, total });
      if (crouching > 0) stats.push({ label: "\u3057\u3083\u304C\u307F\u4E2D", count: crouching, total });
      if (onLadder > 0) stats.push({ label: "\u306F\u3057\u3054\u4E2D", count: onLadder, total });
      if (onIce > 0) stats.push({ label: "\u6C37\u306E\u5E8A\u306E\u4E0A", count: onIce, total });
      if (nearPlayer > 0) stats.push({ label: "\u4ED6\u30D7\u30EC\u30A4\u30E4\u30FC\u306E\u8FD1\u304F", count: nearPlayer, total });
      if (evenCoins > 0) stats.push({ label: "\u30B3\u30A4\u30F3\u5076\u6570\u679A\u6240\u6301", count: evenCoins, total });
      if (oddCoins > 0) stats.push({ label: "\u30B3\u30A4\u30F3\u5947\u6570\u679A\u6240\u6301", count: oddCoins, total });
      if (idle > 0) stats.push({ label: "\u76F4\u524D\u306B\u7ACB\u3061\u6B62\u307E\u308A", count: idle, total });
      for (const [col, cnt] of colorCounts.entries()) {
        const label = COLOR_PALETTE[col]?.label ?? col;
        stats.push({ label: `${label}\u3044\u5E8A\u306E\u4E0A`, count: cnt, total });
      }
      stats.sort((a, b) => b.count - a.count);
      return stats.slice(0, 6);
    }
  };

  // src/main.ts
  var gameSceneRef = null;
  var uiRef = null;
  var netRef = null;
  async function boot() {
    try {
      await Promise.race([
        document.fonts?.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const uiRoot = document.getElementById("ui-root");
    if (!uiRoot) return;
    const recorder = new ReplayRecorder();
    const net = new ClientNet({
      onViolation: (ev) => {
        soundManager.play("violation", 0.65);
        gameSceneRef?.triggerViolationEffect(ev);
        uiRef?.onViolation(ev);
      },
      onCheckpoint: (pid) => {
        if (pid === net.localPlayerId) soundManager.play("checkpoint", 0.55);
      },
      onCoin: (pid) => {
        if (pid === net.localPlayerId) soundManager.play("coin", 0.5);
      },
      onBounce: (pid) => {
        if (pid === net.localPlayerId) soundManager.play("bounce", 0.55);
      },
      onWarp: (pid) => {
        if (pid === net.localPlayerId) soundManager.play("warp", 0.55);
      },
      onGoal: (pid) => {
        if (pid === net.localPlayerId) soundManager.play("goal", 0.7);
      },
      onJump: (pid) => {
        if (pid === net.localPlayerId) soundManager.play("jump", 0.42);
      },
      onDash: (pid) => {
        if (pid === net.localPlayerId) soundManager.play("dash", 0.48);
      }
    });
    netRef = net;
    const ui = new UIController(net, uiRoot, recorder);
    uiRef = ui;
    const scene = new GameScene();
    gameSceneRef = scene;
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#7dd3fc",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.CENTER_BOTH
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    phaserGame.scene.start("GameScene", {
      net,
      onToggleNotebook: () => ui.toggleNotebook(),
      onLobbyOpenRuleMaker: () => {
        if (ui.screen === "lobby") {
          soundManager.play("click");
          ui.openRuleEditor();
        }
      },
      onLobbyClickStart: () => {
        if (ui.screen === "lobby") {
          soundManager.play("click");
          ui.startMatchNow();
        }
      },
      onSnapshotUpdate: (snap) => {
        ui.updateFromSnapshot(snap);
        syncWindowGameHandle();
      }
    });
    net.tryConnectOnline(ui.roomCode, ui.nickname).catch(() => {
    });
    const unlockOnce = () => {
      soundManager.unlock();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce);
    window.addEventListener("keydown", unlockOnce);
    window.game = {
      state: {
        screen: "title",
        score: 0,
        lives: 3,
        mode: "CLASSIC",
        stageId: "sky_athletic",
        roomCode: ui.roomCode,
        isOnline: false,
        timeRemaining: 300,
        violations: 0,
        player: null
      },
      sim(seconds) {
        gameSceneRef?.stepDeterministic(seconds);
        syncWindowGameHandle();
      },
      pause() {
        gameSceneRef?.setPaused(true);
      },
      resume() {
        gameSceneRef?.setPaused(false);
      },
      enterLobby() {
        uiRef?.enterLobby();
        syncWindowGameHandle();
      },
      startQuickMatch(mode) {
        if (mode && uiRef) uiRef.selectedMode = mode;
        uiRef?.startMatchNow();
        syncWindowGameHandle();
      },
      openNotebook() {
        uiRef?.toggleNotebook(true);
      }
    };
    syncWindowGameHandle();
  }
  function syncWindowGameHandle() {
    if (!window.game || !netRef || !uiRef) return;
    const snap = netRef.latestSnapshot;
    const me = snap.players.find((p) => p.id === netRef.localPlayerId);
    window.game.state = {
      screen: uiRef.screen,
      score: me ? me.coins * 100 + (me.finished ? 1e3 : 0) : 0,
      lives: snap.mode === "SURVIVAL" && me ? Math.max(0, 3 - me.violations) : 3,
      mode: snap.mode,
      stageId: snap.stageId,
      roomCode: snap.roomCode,
      isOnline: snap.isOnline,
      timeRemaining: Math.round(snap.timeRemaining),
      violations: me?.violations ?? 0,
      player: me ? { x: Math.round(me.x), y: Math.round(me.y), coins: me.coins, finished: me.finished } : null
    };
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVhoT291ay9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zaGFyZWQvc3RhZ2VEYXRhLnRzIiwgIi4uL3NyYy9zaGFyZWQvcnVsZUVuZ2luZS50cyIsICIuLi9zcmMvc2hhcmVkL3J1bGVQYXJzZXIudHMiLCAiLi4vc3JjL3NoYXJlZC9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy9uZXQvY2xpZW50TmV0LnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvYXVkaW8vc291bmRNYW5hZ2VyLnRzIiwgIi4uL3NyYy91aS9ydWxlTGFiLnRzIiwgIi4uL3NyYy91aS91aUNvbnRyb2xsZXIudHMiLCAiLi4vc3JjL2dhbWUvcmVwbGF5UmVjb3JkZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBHYW1lTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgQ2xpZW50TmV0IH0gZnJvbSAnLi9uZXQvY2xpZW50TmV0JztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5pbXBvcnQgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuL3VpL3VpQ29udHJvbGxlcic7XG5pbXBvcnQgeyBSZXBsYXlSZWNvcmRlciB9IGZyb20gJy4vZ2FtZS9yZXBsYXlSZWNvcmRlcic7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5cbmxldCBnYW1lU2NlbmVSZWY6IEdhbWVTY2VuZSB8IG51bGwgPSBudWxsO1xubGV0IHVpUmVmOiBVSUNvbnRyb2xsZXIgfCBudWxsID0gbnVsbDtcbmxldCBuZXRSZWY6IENsaWVudE5ldCB8IG51bGwgPSBudWxsO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cz8ucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gQ29udGludWUgZXZlbiBpZiBmb250IEFQSSB1bmF2YWlsYWJsZVxuICB9XG5cbiAgY29uc3QgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKTtcbiAgaWYgKCF1aVJvb3QpIHJldHVybjtcblxuICBjb25zdCByZWNvcmRlciA9IG5ldyBSZXBsYXlSZWNvcmRlcigpO1xuXG4gIGNvbnN0IG5ldCA9IG5ldyBDbGllbnROZXQoe1xuICAgIG9uVmlvbGF0aW9uOiAoZXYpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCd2aW9sYXRpb24nLCAwLjY1KTtcbiAgICAgIGdhbWVTY2VuZVJlZj8udHJpZ2dlclZpb2xhdGlvbkVmZmVjdChldik7XG4gICAgICB1aVJlZj8ub25WaW9sYXRpb24oZXYpO1xuICAgIH0sXG4gICAgb25DaGVja3BvaW50OiAocGlkKSA9PiB7XG4gICAgICBpZiAocGlkID09PSBuZXQubG9jYWxQbGF5ZXJJZCkgc291bmRNYW5hZ2VyLnBsYXkoJ2NoZWNrcG9pbnQnLCAwLjU1KTtcbiAgICB9LFxuICAgIG9uQ29pbjogKHBpZCkgPT4ge1xuICAgICAgaWYgKHBpZCA9PT0gbmV0LmxvY2FsUGxheWVySWQpIHNvdW5kTWFuYWdlci5wbGF5KCdjb2luJywgMC41KTtcbiAgICB9LFxuICAgIG9uQm91bmNlOiAocGlkKSA9PiB7XG4gICAgICBpZiAocGlkID09PSBuZXQubG9jYWxQbGF5ZXJJZCkgc291bmRNYW5hZ2VyLnBsYXkoJ2JvdW5jZScsIDAuNTUpO1xuICAgIH0sXG4gICAgb25XYXJwOiAocGlkKSA9PiB7XG4gICAgICBpZiAocGlkID09PSBuZXQubG9jYWxQbGF5ZXJJZCkgc291bmRNYW5hZ2VyLnBsYXkoJ3dhcnAnLCAwLjU1KTtcbiAgICB9LFxuICAgIG9uR29hbDogKHBpZCkgPT4ge1xuICAgICAgaWYgKHBpZCA9PT0gbmV0LmxvY2FsUGxheWVySWQpIHNvdW5kTWFuYWdlci5wbGF5KCdnb2FsJywgMC43KTtcbiAgICB9LFxuICAgIG9uSnVtcDogKHBpZCkgPT4ge1xuICAgICAgaWYgKHBpZCA9PT0gbmV0LmxvY2FsUGxheWVySWQpIHNvdW5kTWFuYWdlci5wbGF5KCdqdW1wJywgMC40Mik7XG4gICAgfSxcbiAgICBvbkRhc2g6IChwaWQpID0+IHtcbiAgICAgIGlmIChwaWQgPT09IG5ldC5sb2NhbFBsYXllcklkKSBzb3VuZE1hbmFnZXIucGxheSgnZGFzaCcsIDAuNDgpO1xuICAgIH0sXG4gIH0pO1xuICBuZXRSZWYgPSBuZXQ7XG5cbiAgY29uc3QgdWkgPSBuZXcgVUlDb250cm9sbGVyKG5ldCwgdWlSb290LCByZWNvcmRlcik7XG4gIHVpUmVmID0gdWk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgR2FtZVNjZW5lKCk7XG4gIGdhbWVTY2VuZVJlZiA9IHNjZW5lO1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzdkZDNmYycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuQ0VOVEVSX0JPVEgsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICBwaGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICBwaGFzZXJHYW1lLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnLCB7XG4gICAgbmV0LFxuICAgIG9uVG9nZ2xlTm90ZWJvb2s6ICgpID0+IHVpLnRvZ2dsZU5vdGVib29rKCksXG4gICAgb25Mb2JieU9wZW5SdWxlTWFrZXI6ICgpID0+IHtcbiAgICAgIGlmICh1aS5zY3JlZW4gPT09ICdsb2JieScpIHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHVpLm9wZW5SdWxlRWRpdG9yKCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBvbkxvYmJ5Q2xpY2tTdGFydDogKCkgPT4ge1xuICAgICAgaWYgKHVpLnNjcmVlbiA9PT0gJ2xvYmJ5Jykge1xuICAgICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgICAgdWkuc3RhcnRNYXRjaE5vdygpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25TbmFwc2hvdFVwZGF0ZTogKHNuYXA6IHR5cGVvZiBuZXQubGF0ZXN0U25hcHNob3QpID0+IHtcbiAgICAgIHVpLnVwZGF0ZUZyb21TbmFwc2hvdChzbmFwKTtcbiAgICAgIHN5bmNXaW5kb3dHYW1lSGFuZGxlKCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgbmV0LnRyeUNvbm5lY3RPbmxpbmUodWkucm9vbUNvZGUsIHVpLm5pY2tuYW1lKS5jYXRjaCgoKSA9PiB7fSk7XG5cbiAgY29uc3QgdW5sb2NrT25jZSA9ICgpID0+IHtcbiAgICBzb3VuZE1hbmFnZXIudW5sb2NrKCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrT25jZSk7XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBtb2RlOiAnQ0xBU1NJQycsXG4gICAgICBzdGFnZUlkOiAnc2t5X2F0aGxldGljJyxcbiAgICAgIHJvb21Db2RlOiB1aS5yb29tQ29kZSxcbiAgICAgIGlzT25saW5lOiBmYWxzZSxcbiAgICAgIHRpbWVSZW1haW5pbmc6IDMwMCxcbiAgICAgIHZpb2xhdGlvbnM6IDAsXG4gICAgICBwbGF5ZXI6IG51bGwsXG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBnYW1lU2NlbmVSZWY/LnN0ZXBEZXRlcm1pbmlzdGljKHNlY29uZHMpO1xuICAgICAgc3luY1dpbmRvd0dhbWVIYW5kbGUoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZVNjZW5lUmVmPy5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lU2NlbmVSZWY/LnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBlbnRlckxvYmJ5KCkge1xuICAgICAgdWlSZWY/LmVudGVyTG9iYnkoKTtcbiAgICAgIHN5bmNXaW5kb3dHYW1lSGFuZGxlKCk7XG4gICAgfSxcbiAgICBzdGFydFF1aWNrTWF0Y2gobW9kZT86IEdhbWVNb2RlKSB7XG4gICAgICBpZiAobW9kZSAmJiB1aVJlZikgdWlSZWYuc2VsZWN0ZWRNb2RlID0gbW9kZTtcbiAgICAgIHVpUmVmPy5zdGFydE1hdGNoTm93KCk7XG4gICAgICBzeW5jV2luZG93R2FtZUhhbmRsZSgpO1xuICAgIH0sXG4gICAgb3Blbk5vdGVib29rKCkge1xuICAgICAgdWlSZWY/LnRvZ2dsZU5vdGVib29rKHRydWUpO1xuICAgIH0sXG4gIH07XG4gIHN5bmNXaW5kb3dHYW1lSGFuZGxlKCk7XG59XG5cbmZ1bmN0aW9uIHN5bmNXaW5kb3dHYW1lSGFuZGxlKCk6IHZvaWQge1xuICBpZiAoIXdpbmRvdy5nYW1lIHx8ICFuZXRSZWYgfHwgIXVpUmVmKSByZXR1cm47XG4gIGNvbnN0IHNuYXAgPSBuZXRSZWYubGF0ZXN0U25hcHNob3Q7XG4gIGNvbnN0IG1lID0gc25hcC5wbGF5ZXJzLmZpbmQoKHApID0+IHAuaWQgPT09IG5ldFJlZiEubG9jYWxQbGF5ZXJJZCk7XG4gIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgIHNjcmVlbjogdWlSZWYuc2NyZWVuLFxuICAgIHNjb3JlOiBtZSA/IG1lLmNvaW5zICogMTAwICsgKG1lLmZpbmlzaGVkID8gMTAwMCA6IDApIDogMCxcbiAgICBsaXZlczogc25hcC5tb2RlID09PSAnU1VSVklWQUwnICYmIG1lID8gTWF0aC5tYXgoMCwgMyAtIG1lLnZpb2xhdGlvbnMpIDogMyxcbiAgICBtb2RlOiBzbmFwLm1vZGUsXG4gICAgc3RhZ2VJZDogc25hcC5zdGFnZUlkLFxuICAgIHJvb21Db2RlOiBzbmFwLnJvb21Db2RlLFxuICAgIGlzT25saW5lOiBzbmFwLmlzT25saW5lLFxuICAgIHRpbWVSZW1haW5pbmc6IE1hdGgucm91bmQoc25hcC50aW1lUmVtYWluaW5nKSxcbiAgICB2aW9sYXRpb25zOiBtZT8udmlvbGF0aW9ucyA/PyAwLFxuICAgIHBsYXllcjogbWVcbiAgICAgID8geyB4OiBNYXRoLnJvdW5kKG1lLngpLCB5OiBNYXRoLnJvdW5kKG1lLnkpLCBjb2luczogbWUuY29pbnMsIGZpbmlzaGVkOiBtZS5maW5pc2hlZCB9XG4gICAgICA6IG51bGwsXG4gIH07XG59XG5cbmJvb3QoKTtcbiIsICJpbXBvcnQgdHlwZSB7XG4gIEZsb29yQ29sb3IsXG4gIFBhcnR5UGFydFBsYWNlbWVudCxcbiAgUGFydHlQYXJ0U2xvdCxcbiAgUGFydHlQYXJ0VHlwZSxcbiAgU3RhZ2VDaGVja3BvaW50LFxuICBTdGFnZUNvaW4sXG4gIFN0YWdlQ3JhdGUsXG4gIFN0YWdlR29hbCxcbiAgU3RhZ2VJZCxcbiAgU3RhZ2VMYWRkZXIsXG4gIFN0YWdlTGFzZXIsXG4gIFN0YWdlUGxhdGZvcm0sXG4gIFN0YWdlU2F3LFxuICBTdGFnZVNwaWtlLFxuICBTdGFnZVN3aXRjaCxcbiAgU3RhZ2VUcmFtcG9saW5lLFxuICBTdGFnZVdhcnAsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1dJRFRIID0gMTYwMDtcbmV4cG9ydCBjb25zdCBXT1JMRF9IRUlHSFQgPSA5MDA7XG5cbmV4cG9ydCBjb25zdCBDT0xPUl9QQUxFVFRFOiBSZWNvcmQ8XG4gIEZsb29yQ29sb3IsXG4gIHsgZmlsbDogbnVtYmVyOyBib3JkZXI6IG51bWJlcjsgbGFiZWw6IHN0cmluZzsgY3NzOiBzdHJpbmcgfVxuPiA9IHtcbiAgcmVkOiB7IGZpbGw6IDB4ZmY0ZDVhLCBib3JkZXI6IDB4OTkxYjFiLCBsYWJlbDogJ1x1OEQ2NCcsIGNzczogJyNmZjRkNWEnIH0sXG4gIGJsdWU6IHsgZmlsbDogMHgzYjgyZjYsIGJvcmRlcjogMHgxZDRlZDgsIGxhYmVsOiAnXHU5NzUyJywgY3NzOiAnIzNiODJmNicgfSxcbiAgeWVsbG93OiB7IGZpbGw6IDB4ZmFjYzE1LCBib3JkZXI6IDB4YTE2MjA3LCBsYWJlbDogJ1x1OUVDNCcsIGNzczogJyNmYWNjMTUnIH0sXG4gIGdyZWVuOiB7IGZpbGw6IDB4MjJjNTVlLCBib3JkZXI6IDB4MTU4MDNkLCBsYWJlbDogJ1x1N0REMScsIGNzczogJyMyMmM1NWUnIH0sXG4gIHB1cnBsZTogeyBmaWxsOiAweGE4NTVmNywgYm9yZGVyOiAweDZiMjFhOCwgbGFiZWw6ICdcdTdEMkInLCBjc3M6ICcjYTg1NWY3JyB9LFxuICB3aGl0ZTogeyBmaWxsOiAweGZmZmZmZiwgYm9yZGVyOiAweDY0NzQ4YiwgbGFiZWw6ICdcdTc2N0QnLCBjc3M6ICcjZmZmZmZmJyB9LFxuICBibGFjazogeyBmaWxsOiAweDMzNDE1NSwgYm9yZGVyOiAweDBmMTcyYSwgbGFiZWw6ICdcdTlFRDInLCBjc3M6ICcjMzM0MTU1JyB9LFxuICBuZXV0cmFsOiB7IGZpbGw6IDB4ODRjYzE2LCBib3JkZXI6IDB4M2Y2MjEyLCBsYWJlbDogJ1x1NkExOVx1NkU5NicsIGNzczogJyM4NGNjMTYnIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFN0YWdlQ2F0YWxvZ0VudHJ5IHtcbiAgaWQ6IFN0YWdlSWQ7XG4gIG5hbWU6IHN0cmluZztcbiAgc3VidGl0bGU6IHN0cmluZztcbiAgYmFkZ2VDb2xvcjogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgU1RBR0VfQ0FUQUxPRzogU3RhZ2VDYXRhbG9nRW50cnlbXSA9IFtcbiAge1xuICAgIGlkOiAnc2t5X2F0aGxldGljJyxcbiAgICBuYW1lOiAnXHUzMEI5XHUzMEFCXHUzMEE0XHUzMEZCXHUzMEEyXHUzMEI5XHUzMEVDXHUzMEMxXHUzMEMzXHUzMEFGJyxcbiAgICBzdWJ0aXRsZTogJ1x1NzM4Qlx1OTA1MzNcdTMwRUJcdTMwRkNcdTMwQzhcdUZGMDFcdTMwRDBcdTMwQ0RcdTMwRkJcdTMwQjNcdTMwRjNcdTMwRDlcdTMwQTJcdTMwRkJcdTU4QzFcdTMwQURcdTMwQzNcdTMwQUZcdTZFODBcdThGMDknLFxuICAgIGJhZGdlQ29sb3I6ICcjMzhiZGY4JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ2Vhcl9jYXN0bGUnLFxuICAgIG5hbWU6ICdcdTMwQUZcdTMwRUJcdTMwQUZcdTMwRUJcdTMwRkJcdTMwQkZcdTMwRUZcdTMwRkMnLFxuICAgIHN1YnRpdGxlOiAnXHU1NkRFXHU4RUUyXHUzMEQwXHUzMEZDXHVGRjA2XHUzMEE4XHUzMEVDXHUzMEQ5XHUzMEZDXHUzMEJGXHUzMEZDXHUzMDRDXHU1OTFBXHUzMDQ0XHU3QTdBXHU0RTJEXHUzMEIzXHUzMEZDXHUzMEI5JyxcbiAgICBiYWRnZUNvbG9yOiAnI2Y1OWUwYicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BhbmljX2NpcmN1aXQnLFxuICAgIG5hbWU6ICdcdTMwQzRcdTMwRUJcdTMwQzRcdTMwRUJcdTMwRkJcdTMwQjVcdTMwRkNcdTMwQURcdTMwQzNcdTMwQzgnLFxuICAgIHN1YnRpdGxlOiAnXHU2QzM3XHUzMDZFXHU1RThBXHUzMEZCXHU3MEI5XHU2RUM1XHUzMEQ2XHUzMEVEXHUzMEMzXHUzMEFGXHUzMEZCXHUzMEVGXHUzMEZDXHUzMEQ3XHUzMDY3XHUzMEI5XHUzMEQ0XHUzMEZDXHUzMEM5XHU1MkREXHU4Q0EwJyxcbiAgICBiYWRnZUNvbG9yOiAnI2VjNDg5OScsXG4gIH0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIFBhcnR5UGFydE1ldGEge1xuICB0eXBlOiBQYXJ0eVBhcnRUeXBlO1xuICBpY29uOiBzdHJpbmc7XG4gIG5hbWU6IHN0cmluZztcbiAgZGVzYzogc3RyaW5nO1xuICB0YWc6ICdcdTMwQzhcdTMwRTlcdTMwQzNcdTMwRDcnIHwgJ1x1MzBBRVx1MzBERlx1MzBDM1x1MzBBRicgfCAnXHUzMEEyXHUzMEI3XHUzMEI5XHUzMEM4Jztcbn1cblxuZXhwb3J0IGNvbnN0IFBBUlRZX1BBUlRfQ0FUQUxPRzogUGFydHlQYXJ0TWV0YVtdID0gW1xuICB7XG4gICAgdHlwZTogJ3NhdycsXG4gICAgaWNvbjogJ1x1MjY5OVx1RkUwRicsXG4gICAgbmFtZTogJ1x1NTZERVx1OEVFMlx1MzBDRVx1MzBCM1x1MzBBRVx1MzBFQScsXG4gICAgZGVzYzogJ1x1NUY4MFx1NUZBOVx1MzA1OVx1MzA4Qlx1NkI2Rlx1OEVDQVx1MzBBQlx1MzBDM1x1MzBCRlx1MzBGQ1x1MzA5Mlx1OTE0RFx1N0Y2RVx1RkYwMVx1NUY1M1x1MzA1Rlx1MzA4Qlx1MzA2OFx1MzBDMVx1MzBBN1x1MzBDM1x1MzBBRlx1MzBERFx1MzBBNFx1MzBGM1x1MzBDOFx1MzA3OCcsXG4gICAgdGFnOiAnXHUzMEM4XHUzMEU5XHUzMEMzXHUzMEQ3JyxcbiAgfSxcbiAge1xuICAgIHR5cGU6ICd0cmFtcG9saW5lJyxcbiAgICBpY29uOiAnXHVEODNEXHVERkUwJyxcbiAgICBuYW1lOiAnXHUzMENGXHUzMEE0XHUzMEQxXHUzMEZDXHUzMEI5XHUzMEQ3XHUzMEVBXHUzMEYzXHUzMEIwJyxcbiAgICBkZXNjOiAnXHU1OTI3XHU4REYzXHU4RThEXHUzMDY3XHUzMDREXHUzMDhCXHUzMEQwXHUzMENEXHU1M0YwXHUzMDkyXHU4QTJEXHU3RjZFXHVGRjAxXHU0RTBBXHU2QkI1XHUzMEVCXHUzMEZDXHUzMEM4XHUzMDc4XHUzMDZFXHU4RkQxXHU5MDUzXHUzMDZCJyxcbiAgICB0YWc6ICdcdTMwQTJcdTMwQjdcdTMwQjlcdTMwQzgnLFxuICB9LFxuICB7XG4gICAgdHlwZTogJ2NvbnZleW9yJyxcbiAgICBpY29uOiAnXHUyM0U5JyxcbiAgICBuYW1lOiAnXHUzMEJGXHUzMEZDXHUzMERDXHUzMEIzXHUzMEYzXHUzMEQ5XHUzMEEyJyxcbiAgICBkZXNjOiAnXHU5QUQ4XHU5MDFGXHUzMEQ5XHUzMEVCXHUzMEM4XHUzMEIzXHUzMEYzXHUzMEQ5XHUzMEEyXHUzMDkyXHU4QTJEXHU3RjZFXHVGRjAxXHU0RTAwXHU2QzE3XHUzMDZCXHU1MkEwXHU5MDFGXHUzMDY3XHUzMDREXHUzMDhCJyxcbiAgICB0YWc6ICdcdTMwQUVcdTMwREZcdTMwQzNcdTMwQUYnLFxuICB9LFxuICB7XG4gICAgdHlwZTogJ2ljZV9icmlkZ2UnLFxuICAgIGljb246ICdcdTI3NDRcdUZFMEYnLFxuICAgIG5hbWU6ICdcdTZDMzdcdTMwNkVcdTMwQjlcdTMwRTlcdTMwQTRcdTMwQzBcdTMwRkMnLFxuICAgIGRlc2M6ICdcdTMwQzRcdTMwRUJcdTMwQzRcdTMwRUJcdTZFRDFcdTMwOEJcdTZDMzdcdTMwNkVcdThEQjNcdTU4MzRcdTMwOTJcdThBMkRcdTdGNkVcdUZGMDFcdTUyRTJcdTMwNDRcdTMwODhcdTMwNEZcdTk4REJcdTMwNzNcdTUxRkFcdTMwNUJcdTMwOEInLFxuICAgIHRhZzogJ1x1MzBBRVx1MzBERlx1MzBDM1x1MzBBRicsXG4gIH0sXG4gIHtcbiAgICB0eXBlOiAnZGlzYXBwZWFyaW5nJyxcbiAgICBpY29uOiAnXHUyNzI4JyxcbiAgICBuYW1lOiAnXHU3MEI5XHU2RUM1XHUzMEQ2XHUzMEVEXHUzMEMzXHUzMEFGJyxcbiAgICBkZXNjOiAnXHU0RTAwXHU1QjlBXHU1NDY4XHU2NzFGXHUzMDY3XHU2RDg4XHUzMDQ4XHUzMDhCXHUzMEI5XHUzMEVBXHUzMEVCXHU2RTgwXHU3MEI5XHUzMDZFXHU4REIzXHU1ODM0XHUzMDkyXHU4RkZEXHU1MkEwJyxcbiAgICB0YWc6ICdcdTMwQUVcdTMwREZcdTMwQzNcdTMwQUYnLFxuICB9LFxuICB7XG4gICAgdHlwZTogJ2NyYXRlJyxcbiAgICBpY29uOiAnXHVEODNEXHVEQ0U2JyxcbiAgICBuYW1lOiAnXHUzMDRBXHU1MkE5XHUzMDUxXHU2NzI4XHU3QkIxJyxcbiAgICBkZXNjOiAnXHU2MkJDXHUzMDU3XHUzMDY2XHU1MkQ1XHUzMDRCXHUzMDVCXHUzMDhCXHU2NzI4XHU3QkIxXHUzMDkyXHU2Mjk1XHU0RTBCXHVGRjAxXHU4REIzXHU1ODM0XHUzMDZCXHUzMDgyXHU1OUE4XHU1QkIzXHUzMDZCXHUzMDgyXHU0RjdGXHUzMDQ4XHUzMDhCJyxcbiAgICB0YWc6ICdcdTMwQTJcdTMwQjdcdTMwQjlcdTMwQzgnLFxuICB9LFxuICB7XG4gICAgdHlwZTogJ2xhc2VyJyxcbiAgICBpY29uOiAnXHUyNkExJyxcbiAgICBuYW1lOiAnXHUzMEQxXHUzMEVCXHUzMEI5XHUzMEVDXHUzMEZDXHUzMEI2XHUzMEZDJyxcbiAgICBkZXNjOiAnXHU1NDY4XHU2NzFGXHU3Njg0XHUzMDZCXHU3MTY3XHU1QzA0XHUzMDU1XHUzMDhDXHUzMDhCXHU5QUQ4XHU1NzI3XHUzMEQzXHUzMEZDXHUzMEUwXHUzMEM4XHUzMEU5XHUzMEMzXHUzMEQ3XHUzMDkyXHU4QTJEXHU3RjZFJyxcbiAgICB0YWc6ICdcdTMwQzhcdTMwRTlcdTMwQzNcdTMwRDcnLFxuICB9LFxuICB7XG4gICAgdHlwZTogJ3dhcnAnLFxuICAgIGljb246ICdcdUQ4M0NcdURGMDAnLFxuICAgIG5hbWU6ICdcdTMwRUZcdTMwRkNcdTMwRDdcdTMwRERcdTMwRkNcdTMwQkZcdTMwRUInLFxuICAgIGRlc2M6ICdcdTRFMEFcdTZCQjVcdTMwRUJcdTMwRkNcdTMwQzhcdTMwNzhcdTRFMDBcdTZDMTdcdTMwNkJcdTk4REJcdTMwNzlcdTMwOEJcdTc5RDhcdTVCQzZcdTMwRUZcdTMwRkNcdTMwRDdcdTMwOTJcdThBMkRcdTdGNkUnLFxuICAgIHRhZzogJ1x1MzBBMlx1MzBCN1x1MzBCOVx1MzBDOCcsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgUEFSVFlfU0xPVFM6IFBhcnR5UGFydFNsb3RbXSA9IFtcbiAgeyBpZDogJ3Nsb3RfbG93XzEnLCBsYWJlbDogJ1x1NEUwQlx1NkJCNVx1MzBGQlx1NTI0RFx1NTM0QScsIHg6IDQ3MCwgeTogNzE1LCByb3V0ZTogJ2xvd2VyJyB9LFxuICB7IGlkOiAnc2xvdF9sb3dfMicsIGxhYmVsOiAnXHU0RTBCXHU2QkI1XHUzMEZCXHU1RjhDXHU1MzRBJywgeDogMTAzMCwgeTogNjc1LCByb3V0ZTogJ2xvd2VyJyB9LFxuICB7IGlkOiAnc2xvdF9taWRfMScsIGxhYmVsOiAnXHU0RTJEXHU2QkI1XHUzMEZCXHU1MjREXHU1MzRBJywgeDogNDEwLCB5OiA1MzAsIHJvdXRlOiAnbWlkJyB9LFxuICB7IGlkOiAnc2xvdF9taWRfMicsIGxhYmVsOiAnXHU0RTJEXHU2QkI1XHUzMEZCXHU1RjhDXHU1MzRBJywgeDogMTA0MCwgeTogNDcwLCByb3V0ZTogJ21pZCcgfSxcbiAgeyBpZDogJ3Nsb3RfdXBfMScsIGxhYmVsOiAnXHU0RTBBXHU2QkI1XHUzMEZCXHU1MjREXHU1MzRBJywgeDogNDc1LCB5OiAzMTUsIHJvdXRlOiAndXBwZXInIH0sXG4gIHsgaWQ6ICdzbG90X3VwXzInLCBsYWJlbDogJ1x1NEUwQVx1NkJCNVx1MzBGQlx1NUY4Q1x1NTM0QScsIHg6IDEwMTUsIHk6IDI2NSwgcm91dGU6ICd1cHBlcicgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZVJhbmRvbVBhcnR5UGxhY2VtZW50cyhjb3VudCA9IDMpOiBQYXJ0eVBhcnRQbGFjZW1lbnRbXSB7XG4gIGNvbnN0IHNodWZmbGVkU2xvdHMgPSBbLi4uUEFSVFlfU0xPVFNdLnNvcnQoKCkgPT4gTWF0aC5yYW5kb20oKSAtIDAuNSkuc2xpY2UoMCwgY291bnQpO1xuICBjb25zdCBwYXJ0UG9vbDogUGFydHlQYXJ0VHlwZVtdID0gW1xuICAgICdzYXcnLFxuICAgICd0cmFtcG9saW5lJyxcbiAgICAnY29udmV5b3InLFxuICAgICdpY2VfYnJpZGdlJyxcbiAgICAnZGlzYXBwZWFyaW5nJyxcbiAgICAnY3JhdGUnLFxuICAgICd3YXJwJyxcbiAgXTtcbiAgY29uc3Qgc2h1ZmZsZWRQYXJ0cyA9IFsuLi5wYXJ0UG9vbF0uc29ydCgoKSA9PiBNYXRoLnJhbmRvbSgpIC0gMC41KTtcbiAgcmV0dXJuIHNodWZmbGVkU2xvdHMubWFwKChzbG90LCBpZHgpID0+ICh7XG4gICAgc2xvdElkOiBzbG90LmlkLFxuICAgIHBhcnRUeXBlOiBzaHVmZmxlZFBhcnRzW2lkeCAlIHNodWZmbGVkUGFydHMubGVuZ3RoXSxcbiAgICBwbGFjZWRCeTogJ1x1MzBCM1x1MzBGQ1x1MzBCOVx1NTkwOVx1NTMxNicsXG4gIH0pKTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTdGFnZUJsdWVwcmludCB7XG4gIGlzTG9iYnk/OiBib29sZWFuO1xuICBzdGFydFNwYXduOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH07XG4gIHBsYXRmb3JtczogU3RhZ2VQbGF0Zm9ybVtdO1xuICB0cmFtcG9saW5lczogU3RhZ2VUcmFtcG9saW5lW107XG4gIHNwaWtlczogU3RhZ2VTcGlrZVtdO1xuICBzYXdzOiBTdGFnZVNhd1tdO1xuICBsYXNlcnM6IFN0YWdlTGFzZXJbXTtcbiAgbGFkZGVyczogU3RhZ2VMYWRkZXJbXTtcbiAgY29pbnM6IFN0YWdlQ29pbltdO1xuICB3YXJwczogU3RhZ2VXYXJwW107XG4gIHN3aXRjaGVzOiBTdGFnZVN3aXRjaFtdO1xuICBjcmF0ZXM6IFN0YWdlQ3JhdGVbXTtcbiAgY2hlY2twb2ludHM6IFN0YWdlQ2hlY2twb2ludFtdO1xuICBnb2FsOiBTdGFnZUdvYWw7XG59XG5cbmZ1bmN0aW9uIHBsYXQoXG4gIGlkOiBzdHJpbmcsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlcixcbiAgY29sb3I6IEZsb29yQ29sb3IsXG4gIGtpbmQ6IFN0YWdlUGxhdGZvcm1bJ2tpbmQnXSA9ICdzdGF0aWMnLFxuICBleHRyYTogUGFydGlhbDxTdGFnZVBsYXRmb3JtPiA9IHt9XG4pOiBTdGFnZVBsYXRmb3JtIHtcbiAgcmV0dXJuIHtcbiAgICBpZCxcbiAgICB4LFxuICAgIHksXG4gICAgdyxcbiAgICBoLFxuICAgIGNvbG9yLFxuICAgIGtpbmQsXG4gICAgY3Vyclg6IHgsXG4gICAgY3Vyclk6IHksXG4gICAgcHJldlg6IHgsXG4gICAgcHJldlk6IHksXG4gICAgYW5nbGU6IDAsXG4gICAgYWN0aXZlOiB0cnVlLFxuICAgIGZhbGxTdGF0ZTogJ2lkbGUnLFxuICAgIGZhbGxUaW1lcjogMCxcbiAgICAuLi5leHRyYSxcbiAgfTtcbn1cblxuLyoqXG4gKiBQbGF5YWJsZSAyRCBTaWRlLVNjcm9sbGluZyBQb3AgQ2FydG9vbiBMb2JieTpcbiAqIC0gTGVmdDogUlVMRSBNQUtFUiBidWlsZGluZyAoc2hvd3MgcnVsZSBwcm9ncmVzcyBYIC8gMTApXG4gKiAtIENlbnRlcjogUFJBQ1RJQ0UgQVJFQSAoY29sb3JlZCBwbGF0Zm9ybXMsIHRyYW1wb2xpbmUsIG1vdmluZyBwbGF0Zm9ybSwgd2FsbC1raWNrIHdhbGwsIGRhc2ggbGFuZSlcbiAqIC0gUmlnaHQ6IFNUQVJUIGdhdGUgKGhvc3QgdHJpZ2dlcnMgbWF0Y2ggc3RhcnQpXG4gKiAtIEJvdHRvbTogRnVsbCBncmFzcy9lYXJ0aCBncm91bmQgd2l0aCBcIlRIRVJFIEFSRSBOTyBSVUxFUy5cIlxuICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlTG9iYnlCbHVlcHJpbnQoKTogU3RhZ2VCbHVlcHJpbnQge1xuICBjb25zdCBwbGF0Zm9ybXM6IFN0YWdlUGxhdGZvcm1bXSA9IFtcbiAgICAvLyBGdWxsLXdpZHRoIGdyYXNzL2VhcnRoIGdyb3VuZCBzbyBwbGF5ZXJzIG5ldmVyIGZhbGwgb3V0IGluIGxvYmJ5XG4gICAgcGxhdCgnbG9iYnlfZ3JvdW5kJywgMCwgNzc1LCBXT1JMRF9XSURUSCwgMTI1LCAnbmV1dHJhbCcsICdzdGF0aWMnKSxcblxuICAgIC8vID09PSBQUkFDVElDRSBBUkVBIChDZW50ZXI6IHggMzYwLi4xMjQwKSA9PT1cbiAgICAvLyBEYXNoIGxhbmUgY29udmV5b3Igb24gdGhlIGdyb3VuZFxuICAgIHBsYXQoJ2xvYmJ5X2Rhc2hfbGFuZScsIDQwMCwgNzUwLCAyMTAsIDI1LCAneWVsbG93JywgJ2NvbnZleW9yJywge1xuICAgICAgY29udmV5b3JTcGVlZDogMTc1LFxuICAgIH0pLFxuICAgIC8vIENvbG9yZnVsIHByYWN0aWNlIHBsYXRmb3Jtc1xuICAgIHBsYXQoJ2xvYmJ5X3BsYXRfYmx1ZScsIDQxMCwgNjI1LCAxNDUsIDI2LCAnYmx1ZScsICdzdGF0aWMnKSxcbiAgICBwbGF0KCdsb2JieV9wbGF0X3JlZCcsIDYxMCwgNTY1LCAxNDUsIDI2LCAncmVkJywgJ3N0YXRpYycpLFxuICAgIHBsYXQoJ2xvYmJ5X21vdmluZ19oJywgODE1LCA1MDUsIDEzMCwgMjQsICdncmVlbicsICdtb3ZpbmcnLCB7XG4gICAgICBtb3ZlQXhpczogJ3gnLFxuICAgICAgbW92ZVJhbmdlOiA3NSxcbiAgICAgIG1vdmVTcGVlZDogMS41LFxuICAgICAgcGhhc2U6IDAsXG4gICAgfSksXG4gICAgcGxhdCgnbG9iYnlfcGxhdF9wdXJwbGUnLCA1NDAsIDQyMCwgMTUwLCAyNiwgJ3B1cnBsZScsICdzdGF0aWMnKSxcbiAgICBwbGF0KCdsb2JieV9wbGF0X3doaXRlJywgOTgwLCA2MjAsIDE0MCwgMjYsICd3aGl0ZScsICdpY2UnKSxcbiAgICAvLyBXYWxsLWtpY2sgcHJhY3RpY2UgdG93ZXJcbiAgICBwbGF0KCdsb2JieV93YWxsX2xlZnQnLCAxMTAwLCA0MTAsIDI2LCAyMDAsICd5ZWxsb3cnLCAnc3RhdGljJyksXG4gICAgcGxhdCgnbG9iYnlfd2FsbF9yaWdodCcsIDEyMjUsIDM2MCwgMjYsIDI1MCwgJ2JsdWUnLCAnc3RhdGljJyksXG4gICAgcGxhdCgnbG9iYnlfd2FsbF90b3AnLCAxMTAwLCAzNDAsIDE1MCwgMjQsICdncmVlbicsICdzdGF0aWMnKSxcbiAgXTtcblxuICBjb25zdCB0cmFtcG9saW5lczogU3RhZ2VUcmFtcG9saW5lW10gPSBbXG4gICAgeyBpZDogJ2xvYmJ5X3RyYW1wXzEnLCB4OiA2NjAsIHk6IDc0NSwgdzogNTQsIGg6IDMwLCBwb3dlcjogNzgwLCBib3VuY2VBbmltOiAwIH0sXG4gICAgeyBpZDogJ2xvYmJ5X3RyYW1wXzInLCB4OiAxMTUyLCB5OiA3NDUsIHc6IDU0LCBoOiAzMCwgcG93ZXI6IDc0MCwgYm91bmNlQW5pbTogMCB9LFxuICBdO1xuXG4gIGNvbnN0IGxhZGRlcnM6IFN0YWdlTGFkZGVyW10gPSBbXG4gICAgeyBpZDogJ2xvYmJ5X2xhZGRlcicsIHg6IDQ1NSwgeTogNjI1LCB3OiAzNiwgaDogMTUwIH0sXG4gIF07XG5cbiAgY29uc3QgY3JhdGVzOiBTdGFnZUNyYXRlW10gPSBbXG4gICAge1xuICAgICAgaWQ6ICdsb2JieV9jcmF0ZScsXG4gICAgICB4OiA4NDUsXG4gICAgICB5OiA3MzUsXG4gICAgICB3OiA0MCxcbiAgICAgIGg6IDQwLFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICAgIHNwYXduWDogODQ1LFxuICAgICAgc3Bhd25ZOiA3MzUsXG4gICAgfSxcbiAgXTtcblxuICByZXR1cm4ge1xuICAgIGlzTG9iYnk6IHRydWUsXG4gICAgc3RhcnRTcGF3bjogeyB4OiA0ODAsIHk6IDcyMCB9LFxuICAgIHBsYXRmb3JtcyxcbiAgICB0cmFtcG9saW5lcyxcbiAgICBzcGlrZXM6IFtdLFxuICAgIHNhd3M6IFtdLFxuICAgIGxhc2VyczogW10sXG4gICAgbGFkZGVycyxcbiAgICBjb2luczogW10sXG4gICAgd2FycHM6IFtdLFxuICAgIHN3aXRjaGVzOiBbXSxcbiAgICBjcmF0ZXMsXG4gICAgY2hlY2twb2ludHM6IFtdLFxuICAgIGdvYWw6IHsgeDogMTM4NSwgeTogNjE1LCB3OiAxMjAsIGg6IDE2MCB9LCAvLyBTVEFSVCBnYXRlIHpvbmUgb24gdGhlIHJpZ2h0IVxuICB9O1xufVxuXG4vKipcbiAqIE11bHRpLXJvdXRlIDE2MDB4OTAwIGJyaWdodCBjYXJ0b29uIGF0aGxldGljIHN0YWdlcyAoMyBzZWxlY3RhYmxlIHN0YWdlcyEpLlxuICogRWFzeSBhbmQgZnVuIHRvIGNsZWFyIG5vcm1hbGx5LCBidXQgdGhyaWxsaW5nIG9uY2UgMTAgaGlkZGVuIHJ1bGVzIGFyZSBhY3RpdmUhXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVTdGFnZUJsdWVwcmludChcbiAgc3RhZ2VJZDogU3RhZ2VJZCA9ICdza3lfYXRobGV0aWMnLFxuICBwYXJ0eVBsYWNlbWVudHM6IFBhcnR5UGFydFBsYWNlbWVudFtdID0gW11cbik6IFN0YWdlQmx1ZXByaW50IHtcbiAgY29uc3QgaXNHZWFyID0gc3RhZ2VJZCA9PT0gJ2dlYXJfY2FzdGxlJztcbiAgY29uc3QgaXNQYW5pYyA9IHN0YWdlSWQgPT09ICdwYW5pY19jaXJjdWl0JztcblxuICBjb25zdCBwbGF0Zm9ybXM6IFN0YWdlUGxhdGZvcm1bXSA9IFtcbiAgICAvLyA9PT0gU1RBUlQgREVDSyA9PT1cbiAgICBwbGF0KCdzdGFydF9kZWNrJywgMTgsIDc5MiwgMjI0LCA0NCwgJ25ldXRyYWwnLCAnc3RhdGljJyksXG5cbiAgICAvLyA9PT0gTE9XRVIgUk9VVEUgPT09XG4gICAgcGxhdCgnbG93X2JsdWVfMScsIDI3MCwgNzg0LCAxMzAsIDI2LCAnYmx1ZScsIGlzUGFuaWMgPyAnaWNlJyA6ICdzdGF0aWMnKSxcbiAgICBwbGF0KCdsb3dfcmVkXzEnLCA0MjgsIDc2OCwgMTI0LCAyNiwgJ3JlZCcsIGlzR2VhciA/ICdtb3ZpbmcnIDogJ3N0YXRpYycsIGlzR2VhciA/IHsgbW92ZUF4aXM6ICd5JywgbW92ZVJhbmdlOiAzNCwgbW92ZVNwZWVkOiAxLjUsIHBoYXNlOiAwLjIgfSA6IHt9KSxcbiAgICBwbGF0KCdsb3dfY29udmV5b3InLCA1ODAsIDc1NiwgMTYyLCAyNiwgJ3llbGxvdycsICdjb252ZXlvcicsIHtcbiAgICAgIGNvbnZleW9yU3BlZWQ6IGlzUGFuaWMgPyAyMTAgOiAxNTUsXG4gICAgfSksXG4gICAgcGxhdCgnbG93X2dyZWVuXzEnLCA3NzAsIDc0MiwgMTM0LCAyNiwgJ2dyZWVuJywgJ3N0YXRpYycpLFxuICAgIHBsYXQoJ2xvd19mYWxsaW5nXzEnLCA5MzYsIDczMiwgMTE0LCAyNCwgJ3B1cnBsZScsICdmYWxsaW5nJyksXG4gICAgcGxhdCgnbG93X2ljZV8xJywgMTA3OCwgNzE4LCAxNjAsIDI2LCAnd2hpdGUnLCAnaWNlJyksXG4gICAgcGxhdCgnbG93X2JsYWNrXzEnLCAxMjY2LCA3MDQsIDEzMCwgMjYsICdibGFjaycsICdjb252ZXlvcicsIHtcbiAgICAgIGNvbnZleW9yU3BlZWQ6IC0xMTUsXG4gICAgfSksXG4gICAgcGxhdCgnbG93X2VuZF9kZWNrJywgMTQyMCwgNjgwLCAxNjAsIDMyLCAnbmV1dHJhbCcsICdzdGF0aWMnKSxcblxuICAgIC8vID09PSBNSUQgUk9VVEUgPT09XG4gICAgcGxhdCgnbWlkX2dyZWVuXzEnLCAxNzgsIDYyMiwgMTM4LCAyNiwgJ2dyZWVuJywgJ3N0YXRpYycpLFxuICAgIHBsYXQoJ21pZF95ZWxsb3dfMScsIDM0OCwgNTkyLCAxMjYsIDI2LCAneWVsbG93JywgaXNHZWFyID8gJ3JvdGF0aW5nJyA6ICdzdGF0aWMnLCBpc0dlYXIgPyB7IG1vdmVTcGVlZDogMS4zIH0gOiB7fSksXG4gICAgcGxhdCgnbWlkX21vdmluZ19oJywgNTI1LCA1NTgsIDEyNCwgMjQsICdibHVlJywgJ21vdmluZycsIHtcbiAgICAgIG1vdmVBeGlzOiAneCcsXG4gICAgICBtb3ZlUmFuZ2U6IGlzR2VhciA/IDEwMiA6IDg4LFxuICAgICAgbW92ZVNwZWVkOiBpc0dlYXIgPyAxLjg1IDogMS42NSxcbiAgICAgIHBoYXNlOiAwLFxuICAgIH0pLFxuICAgIHBsYXQoJ21pZF93aGl0ZV9odWInLCA3MjUsIDU0NSwgMjAwLCAyOCwgJ3doaXRlJywgJ3N0YXRpYycpLFxuICAgIHBsYXQoJ21pZF9kaXNhcHBlYXJfMScsIDk2MCwgNTM0LCAxMTAsIDI0LCAncmVkJywgJ2Rpc2FwcGVhcmluZycsIHtcbiAgICAgIHBoYXNlOiAwLFxuICAgIH0pLFxuICAgIHBsYXQoJ21pZF9yb3RhdGluZ18xJywgMTA5OCwgNTE0LCAxMzgsIDIyLCAncHVycGxlJywgJ3JvdGF0aW5nJywge1xuICAgICAgbW92ZVNwZWVkOiBpc0dlYXIgPyAxLjc1IDogMS40NSxcbiAgICB9KSxcbiAgICBwbGF0KCdtaWRfYmxhY2tfMicsIDEyNjIsIDQ5NSwgMTMwLCAyNiwgJ2JsYWNrJywgJ3N0YXRpYycpLFxuICAgIC8vIFdhbGwta2ljayBjaGltbmV5IHVwIHRvIEdvYWwgRGVja1xuICAgIHBsYXQoJ21pZF93YWxsX2p1bXBfbGVmdCcsIDE0MTIsIDM5NSwgMjYsIDE5NSwgJ25ldXRyYWwnLCAnc3RhdGljJyksXG4gICAgcGxhdCgnbWlkX3dhbGxfanVtcF9yaWdodCcsIDE1NDYsIDM0MCwgMjYsIDI2NSwgJ25ldXRyYWwnLCAnc3RhdGljJyksXG5cbiAgICAvLyA9PT0gVVBQRVIgUk9VVEUgPT09XG4gICAgcGxhdCgndXBfcHVycGxlXzEnLCA2MCwgNDQyLCAxNDYsIDI2LCAncHVycGxlJywgJ3N0YXRpYycpLFxuICAgIHBsYXQoJ3VwX3doaXRlXzEnLCAyMzgsIDQwOCwgMTM0LCAyNiwgJ3doaXRlJywgaXNQYW5pYyA/ICdpY2UnIDogJ3N0YXRpYycpLFxuICAgIHBsYXQoJ3VwX2JsdWVfMicsIDQwNiwgMzgyLCAxMzIsIDI2LCAnYmx1ZScsIGlzUGFuaWMgPyAnZGlzYXBwZWFyaW5nJyA6ICdzdGF0aWMnLCBpc1BhbmljID8geyBwaGFzZTogMS4xIH0gOiB7fSksXG4gICAgcGxhdCgndXBfZGlzYXBwZWFyXzInLCA1NzUsIDM2MiwgMTEyLCAyNCwgJ3llbGxvdycsICdkaXNhcHBlYXJpbmcnLCB7XG4gICAgICBwaGFzZTogMi4xLFxuICAgIH0pLFxuICAgIHBsYXQoJ3VwX2dyZWVuX2h1YicsIDcxOCwgMzQ0LCAxNzUsIDI2LCAnZ3JlZW4nLCAnc3RhdGljJyksXG4gICAgcGxhdCgndXBfcmVkXzInLCA5MzAsIDMyNiwgMTIyLCAyNiwgJ3JlZCcsIGlzR2VhciA/ICdyb3RhdGluZycgOiAnc3RhdGljJywgaXNHZWFyID8geyBtb3ZlU3BlZWQ6IDEuNCB9IDoge30pLFxuICAgIHBsYXQoJ3VwX21vdmluZ192JywgMTA4NiwgMzIwLCAxMTUsIDI0LCAneWVsbG93JywgJ21vdmluZycsIHtcbiAgICAgIG1vdmVBeGlzOiAneScsXG4gICAgICBtb3ZlUmFuZ2U6IDY0LFxuICAgICAgbW92ZVNwZWVkOiAxLjc1LFxuICAgICAgcGhhc2U6IDEuMSxcbiAgICB9KSxcbiAgICBwbGF0KCd1cF9pY2VfMicsIDEyMzAsIDI4MiwgMTQyLCAyNiwgJ3doaXRlJywgJ2ljZScpLFxuXG4gICAgLy8gPT09IE9ORS1XQVkgQkFSUklFUiA9PT1cbiAgICBwbGF0KCdvbmVfd2F5X3VwcGVyJywgOTEyLCAyMjgsIDIwLCAxMDIsICdibHVlJywgJ29uZV93YXlfd2FsbCcsIHtcbiAgICAgIG9uZVdheURpcjogMSxcbiAgICB9KSxcblxuICAgIC8vID09PSBTV0lUQ0gtQ09OVFJPTExFRCBCTEFTVCBET09SID09PVxuICAgIHBsYXQoJ2Rvb3Jfc2hvcnRjdXQnLCAxMjQ0LCAzODIsIDI0LCAxMTMsICdyZWQnLCAnZG9vcicsIHtcbiAgICAgIGRvb3JJZDogJ2Rvb3JfQScsXG4gICAgfSksXG5cbiAgICAvLyA9PT0gR09BTCBERUNLIChUb3AtUmlnaHQpID09PVxuICAgIHBsYXQoJ2dvYWxfZGVjaycsIDEzOTIsIDIyOCwgMTkwLCAzNCwgJ25ldXRyYWwnLCAnc3RhdGljJyksXG4gIF07XG5cbiAgY29uc3QgdHJhbXBvbGluZXM6IFN0YWdlVHJhbXBvbGluZVtdID0gW1xuICAgIHsgaWQ6ICd0cmFtcF9zdGFydCcsIHg6IDE4MCwgeTogNzYyLCB3OiA1MCwgaDogMzAsIHBvd2VyOiA3NzAsIGJvdW5jZUFuaW06IDAgfSxcbiAgICB7IGlkOiAndHJhbXBfbWlkJywgeDogODc0LCB5OiA1MTUsIHc6IDQ2LCBoOiAzMCwgcG93ZXI6IDczMCwgYm91bmNlQW5pbTogMCB9LFxuICAgIHsgaWQ6ICd0cmFtcF9sb3dfZW5kJywgeDogMTQ3MiwgeTogNjUwLCB3OiA1MiwgaDogMzAsIHBvd2VyOiA4MzAsIGJvdW5jZUFuaW06IDAgfSxcbiAgXTtcblxuICBjb25zdCBzcGlrZXM6IFN0YWdlU3Bpa2VbXSA9IFtcbiAgICB7IGlkOiAnc3Bpa2VfMScsIHg6IDM5MiwgeTogODU4LCB3OiA2MiwgaDogMjQgfSxcbiAgICB7IGlkOiAnc3Bpa2VfMicsIHg6IDc0NSwgeTogODU4LCB3OiA2OCwgaDogMjQgfSxcbiAgICB7IGlkOiAnc3Bpa2VfMycsIHg6IDEwMzAsIHk6IDg1OCwgdzogNjgsIGg6IDI0IH0sXG4gICAgeyBpZDogJ3NwaWtlXzQnLCB4OiAxMzgwLCB5OiA4NTgsIHc6IDU2LCBoOiAyNCB9LFxuICBdO1xuXG4gIGNvbnN0IHNhd3M6IFN0YWdlU2F3W10gPSBbXG4gICAge1xuICAgICAgaWQ6ICdzYXdfbG93ZXJfcGF0cm9sJyxcbiAgICAgIHg6IDY2MCxcbiAgICAgIHk6IDgzMixcbiAgICAgIHI6IDIyLFxuICAgICAgbW92ZUF4aXM6ICd4JyxcbiAgICAgIG1vdmVSYW5nZTogMTMwLFxuICAgICAgbW92ZVNwZWVkOiBpc0dlYXIgPyAyLjIgOiAxLjgsXG4gICAgICBwaGFzZTogMC4zLFxuICAgICAgY3Vyclg6IDY2MCxcbiAgICAgIGN1cnJZOiA4MzIsXG4gICAgICBhbmdsZTogMCxcbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnc2F3X3VwcGVyX2JvYicsXG4gICAgICB4OiA2MjgsXG4gICAgICB5OiAyODgsXG4gICAgICByOiAyMCxcbiAgICAgIG1vdmVBeGlzOiAneScsXG4gICAgICBtb3ZlUmFuZ2U6IDQ2LFxuICAgICAgbW92ZVNwZWVkOiAyLjAsXG4gICAgICBwaGFzZTogMS40LFxuICAgICAgY3Vyclg6IDYyOCxcbiAgICAgIGN1cnJZOiAyODgsXG4gICAgICBhbmdsZTogMCxcbiAgICB9LFxuICBdO1xuXG4gIGNvbnN0IGxhc2VyczogU3RhZ2VMYXNlcltdID0gW1xuICAgIHtcbiAgICAgIGlkOiAnbGFzZXJfMScsXG4gICAgICB4MTogNjkwLFxuICAgICAgeTE6IDM1MCxcbiAgICAgIHgyOiA2OTAsXG4gICAgICB5MjogNTMwLFxuICAgICAgcGVyaW9kOiA0LjAsXG4gICAgICBvbkR1cmF0aW9uOiAxLjQsXG4gICAgICBwaGFzZTogMC40LFxuICAgICAgYWN0aXZlOiBmYWxzZSxcbiAgICAgIHdhcm5pbmc6IGZhbHNlLFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdsYXNlcl8yJyxcbiAgICAgIHgxOiAxMjE4LFxuICAgICAgeTE6IDUyNSxcbiAgICAgIHgyOiAxMjE4LFxuICAgICAgeTI6IDcwNSxcbiAgICAgIHBlcmlvZDogNC40LFxuICAgICAgb25EdXJhdGlvbjogMS40LFxuICAgICAgcGhhc2U6IDIuMSxcbiAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICB3YXJuaW5nOiBmYWxzZSxcbiAgICB9LFxuICBdO1xuXG4gIGNvbnN0IGxhZGRlcnM6IFN0YWdlTGFkZGVyW10gPSBbXG4gICAgeyBpZDogJ2xhZGRlcl9sZWZ0JywgeDogOTIsIHk6IDQ0MiwgdzogMzYsIGg6IDM1MCB9LFxuICAgIHsgaWQ6ICdsYWRkZXJfbWlkJywgeDogNzUyLCB5OiAzNDQsIHc6IDM2LCBoOiAyMDEgfSxcbiAgICB7IGlkOiAnbGFkZGVyX3JpZ2h0JywgeDogMTM1MCwgeTogMjgyLCB3OiAzNiwgaDogMjEzIH0sXG4gIF07XG5cbiAgY29uc3QgY29pbnM6IFN0YWdlQ29pbltdID0gW1xuICAgIHsgaWQ6IDEsIHg6IDMzNCwgeTogNzM0LCByOiAxNSB9LFxuICAgIHsgaWQ6IDIsIHg6IDQ4OCwgeTogNzE4LCByOiAxNSB9LFxuICAgIHsgaWQ6IDMsIHg6IDY2MCwgeTogNzA2LCByOiAxNSB9LFxuICAgIHsgaWQ6IDQsIHg6IDgzNiwgeTogNjkyLCByOiAxNSB9LFxuICAgIHsgaWQ6IDUsIHg6IDExNTgsIHk6IDY2OCwgcjogMTUgfSxcbiAgICB7IGlkOiA2LCB4OiAyNDYsIHk6IDU3MiwgcjogMTUgfSxcbiAgICB7IGlkOiA3LCB4OiA0MTAsIHk6IDU0MiwgcjogMTUgfSxcbiAgICB7IGlkOiA4LCB4OiAxMDE0LCB5OiA0ODIsIHI6IDE1IH0sXG4gICAgeyBpZDogOSwgeDogMzA1LCB5OiAzNTgsIHI6IDE1IH0sXG4gICAgeyBpZDogMTAsIHg6IDQ3MiwgeTogMzMyLCByOiAxNSB9LFxuICAgIHsgaWQ6IDExLCB4OiA5OTAsIHk6IDI3NiwgcjogMTUgfSxcbiAgICB7IGlkOiAxMiwgeDogMTMwMCwgeTogMjMyLCByOiAxNSB9LFxuICBdO1xuXG4gIGNvbnN0IHdhcnBzOiBTdGFnZVdhcnBbXSA9IFtcbiAgICB7XG4gICAgICBpZDogJ3dhcnBfQScsXG4gICAgICB4OiA1MjgsXG4gICAgICB5OiA3MjIsXG4gICAgICB0YXJnZXRYOiAyOTgsXG4gICAgICB0YXJnZXRZOiAzNTgsXG4gICAgICBjb2xvckhleDogMHgwMGU1ZmYsXG4gICAgfSxcbiAgICB7XG4gICAgICBpZDogJ3dhcnBfQicsXG4gICAgICB4OiAxMzI0LFxuICAgICAgeTogNjYwLFxuICAgICAgdGFyZ2V0WDogMTEzOCxcbiAgICAgIHRhcmdldFk6IDI1NixcbiAgICAgIGNvbG9ySGV4OiAweGZmNGRmMCxcbiAgICB9LFxuICBdO1xuXG4gIGNvbnN0IHN3aXRjaGVzOiBTdGFnZVN3aXRjaFtdID0gW1xuICAgIHtcbiAgICAgIGlkOiAnc3dfZG9vcl9BJyxcbiAgICAgIHg6IDgyMixcbiAgICAgIHk6IDUzMyxcbiAgICAgIHc6IDM4LFxuICAgICAgaDogMTIsXG4gICAgICBkb29ySWQ6ICdkb29yX0EnLFxuICAgICAgcHJlc3NlZDogZmFsc2UsXG4gICAgfSxcbiAgXTtcblxuICBjb25zdCBjcmF0ZXM6IFN0YWdlQ3JhdGVbXSA9IFtcbiAgICB7XG4gICAgICBpZDogJ2NyYXRlXzEnLFxuICAgICAgeDogNzgyLFxuICAgICAgeTogNTA1LFxuICAgICAgdzogNDAsXG4gICAgICBoOiA0MCxcbiAgICAgIHZ4OiAwLFxuICAgICAgdnk6IDAsXG4gICAgICBzcGF3blg6IDc4MixcbiAgICAgIHNwYXduWTogNTA1LFxuICAgIH0sXG4gICAge1xuICAgICAgaWQ6ICdjcmF0ZV8yJyxcbiAgICAgIHg6IDI5NSxcbiAgICAgIHk6IDc0MCxcbiAgICAgIHc6IDQwLFxuICAgICAgaDogNDAsXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgc3Bhd25YOiAyOTUsXG4gICAgICBzcGF3blk6IDc0MCxcbiAgICB9LFxuICBdO1xuXG4gIGNvbnN0IGNoZWNrcG9pbnRzOiBTdGFnZUNoZWNrcG9pbnRbXSA9IFtcbiAgICB7IGlkOiAxLCB4OiA3NTIsIHk6IDU0NSwgbGFiZWw6ICdDUC0xJyB9LFxuICAgIHsgaWQ6IDIsIHg6IDgwOCwgeTogMzQ0LCBsYWJlbDogJ0NQLTInIH0sXG4gICAgeyBpZDogMywgeDogMTMwMCwgeTogNDk1LCBsYWJlbDogJ0NQLTMnIH0sXG4gIF07XG5cbiAgY29uc3QgZ29hbDogU3RhZ2VHb2FsID0ge1xuICAgIHg6IDE0NjgsXG4gICAgeTogMTI2LFxuICAgIHc6IDgyLFxuICAgIGg6IDEwMixcbiAgfTtcblxuICAvLyBPcHRpb25hbCBwYXJ0eSBwbGFjZW1lbnRzIGlmIHByb3ZpZGVkXG4gIGZvciAoY29uc3QgcGxhY2VtZW50IG9mIHBhcnR5UGxhY2VtZW50cykge1xuICAgIGNvbnN0IHNsb3QgPSBQQVJUWV9TTE9UUy5maW5kKChzKSA9PiBzLmlkID09PSBwbGFjZW1lbnQuc2xvdElkKTtcbiAgICBpZiAoIXNsb3QpIGNvbnRpbnVlO1xuICAgIGNvbnN0IHBpZCA9IGBwYXJ0eV8ke3Nsb3QuaWR9XyR7cGxhY2VtZW50LnBhcnRUeXBlfWA7XG4gICAgaWYgKHBsYWNlbWVudC5wYXJ0VHlwZSA9PT0gJ3NhdycpIHtcbiAgICAgIHNhd3MucHVzaCh7XG4gICAgICAgIGlkOiBwaWQsXG4gICAgICAgIHg6IHNsb3QueCxcbiAgICAgICAgeTogc2xvdC55IC0gMTgsXG4gICAgICAgIHI6IDIxLFxuICAgICAgICBtb3ZlQXhpczogc2xvdC5yb3V0ZSA9PT0gJ3VwcGVyJyA/ICd5JyA6ICd4JyxcbiAgICAgICAgbW92ZVJhbmdlOiA0OCxcbiAgICAgICAgbW92ZVNwZWVkOiAyLjEsXG4gICAgICAgIHBoYXNlOiAwLjUsXG4gICAgICAgIGN1cnJYOiBzbG90LngsXG4gICAgICAgIGN1cnJZOiBzbG90LnkgLSAxOCxcbiAgICAgICAgYW5nbGU6IDAsXG4gICAgICAgIGlzUGFydHlQYXJ0OiB0cnVlLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmIChwbGFjZW1lbnQucGFydFR5cGUgPT09ICd0cmFtcG9saW5lJykge1xuICAgICAgdHJhbXBvbGluZXMucHVzaCh7XG4gICAgICAgIGlkOiBwaWQsXG4gICAgICAgIHg6IHNsb3QueCAtIDI0LFxuICAgICAgICB5OiBzbG90LnkgKyAxOCxcbiAgICAgICAgdzogNDgsXG4gICAgICAgIGg6IDMwLFxuICAgICAgICBwb3dlcjogNzgwLFxuICAgICAgICBib3VuY2VBbmltOiAwLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmIChwbGFjZW1lbnQucGFydFR5cGUgPT09ICdjb252ZXlvcicpIHtcbiAgICAgIHBsYXRmb3Jtcy5wdXNoKFxuICAgICAgICBwbGF0KHBpZCwgc2xvdC54IC0gNTYsIHNsb3QueSArIDgsIDExMiwgMjIsICd5ZWxsb3cnLCAnY29udmV5b3InLCB7XG4gICAgICAgICAgY29udmV5b3JTcGVlZDogMTg1LFxuICAgICAgICB9KVxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHBsYWNlbWVudC5wYXJ0VHlwZSA9PT0gJ2ljZV9icmlkZ2UnKSB7XG4gICAgICBwbGF0Zm9ybXMucHVzaChwbGF0KHBpZCwgc2xvdC54IC0gNjAsIHNsb3QueSArIDgsIDEyMCwgMjIsICd3aGl0ZScsICdpY2UnKSk7XG4gICAgfSBlbHNlIGlmIChwbGFjZW1lbnQucGFydFR5cGUgPT09ICdkaXNhcHBlYXJpbmcnKSB7XG4gICAgICBwbGF0Zm9ybXMucHVzaChcbiAgICAgICAgcGxhdChwaWQsIHNsb3QueCAtIDUyLCBzbG90LnkgKyA4LCAxMDQsIDIyLCAncHVycGxlJywgJ2Rpc2FwcGVhcmluZycsIHtcbiAgICAgICAgICBwaGFzZTogMS4yLFxuICAgICAgICB9KVxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHBsYWNlbWVudC5wYXJ0VHlwZSA9PT0gJ2NyYXRlJykge1xuICAgICAgY3JhdGVzLnB1c2goe1xuICAgICAgICBpZDogcGlkLFxuICAgICAgICB4OiBzbG90LnggLSAyMCxcbiAgICAgICAgeTogc2xvdC55IC0gMjAsXG4gICAgICAgIHc6IDQwLFxuICAgICAgICBoOiA0MCxcbiAgICAgICAgdng6IDAsXG4gICAgICAgIHZ5OiAwLFxuICAgICAgICBzcGF3blg6IHNsb3QueCAtIDIwLFxuICAgICAgICBzcGF3blk6IHNsb3QueSAtIDIwLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmIChwbGFjZW1lbnQucGFydFR5cGUgPT09ICdsYXNlcicpIHtcbiAgICAgIGxhc2Vycy5wdXNoKHtcbiAgICAgICAgaWQ6IHBpZCxcbiAgICAgICAgeDE6IHNsb3QueCxcbiAgICAgICAgeTE6IHNsb3QueSAtIDc4LFxuICAgICAgICB4Mjogc2xvdC54LFxuICAgICAgICB5Mjogc2xvdC55ICsgMzIsXG4gICAgICAgIHBlcmlvZDogMy42LFxuICAgICAgICBvbkR1cmF0aW9uOiAxLjI1LFxuICAgICAgICBwaGFzZTogMS4wLFxuICAgICAgICBhY3RpdmU6IGZhbHNlLFxuICAgICAgICB3YXJuaW5nOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAocGxhY2VtZW50LnBhcnRUeXBlID09PSAnd2FycCcpIHtcbiAgICAgIHdhcnBzLnB1c2goe1xuICAgICAgICBpZDogcGlkLFxuICAgICAgICB4OiBzbG90LngsXG4gICAgICAgIHk6IHNsb3QueSAtIDYsXG4gICAgICAgIHRhcmdldFg6IE1hdGgubWluKDEzNDAsIHNsb3QueCArIDIxMCksXG4gICAgICAgIHRhcmdldFk6IE1hdGgubWF4KDI1NSwgc2xvdC55IC0gMTY1KSxcbiAgICAgICAgY29sb3JIZXg6IDB4MzhlZjdkLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBpc0xvYmJ5OiBmYWxzZSxcbiAgICBzdGFydFNwYXduOiB7IHg6IDg1LCB5OiA3NDAgfSxcbiAgICBwbGF0Zm9ybXMsXG4gICAgdHJhbXBvbGluZXMsXG4gICAgc3Bpa2VzLFxuICAgIHNhd3MsXG4gICAgbGFzZXJzLFxuICAgIGxhZGRlcnMsXG4gICAgY29pbnMsXG4gICAgd2FycHMsXG4gICAgc3dpdGNoZXMsXG4gICAgY3JhdGVzLFxuICAgIGNoZWNrcG9pbnRzLFxuICAgIGdvYWwsXG4gIH07XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBGbG9vckNvbG9yLCBQbGF5ZXJTaW1TdGF0ZSwgU3RydWN0dXJlZFJ1bGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgUnVsZUFjdGlvbkNvbnRleHQge1xuICBqdXN0TGFuZGVkQ29sb3I/OiBGbG9vckNvbG9yIHwgbnVsbDtcbiAgcHJldmlvdXNOb25OZXV0cmFsQ29sb3I/OiBGbG9vckNvbG9yO1xuICBqdXN0SnVtcGVkPzogYm9vbGVhbjtcbiAganVzdFdhbGxLaWNrZWQ/OiBib29sZWFuO1xuICBqdXN0RGFzaGVkPzogYm9vbGVhbjtcbiAganVzdFVzZWRUcmFtcG9saW5lPzogYm9vbGVhbjtcbiAganVzdFdhcnBlZD86IGJvb2xlYW47XG4gIGp1c3RDaGFuZ2VkQWlyRGlyPzogYm9vbGVhbjtcbiAganVzdE92ZXJ0YWtlblBsYXllcj86IGJvb2xlYW47XG4gIGp1c3RQYXNzZWRBYm92ZVBsYXllcj86IGJvb2xlYW47XG4gIGp1c3RDb2xsZWN0ZWRDb2luPzogYm9vbGVhbjtcbn1cblxuLyoqXG4gKiBTYWZlLCBkZXRlcm1pbmlzdGljLCB6ZXJvLWV2YWwgc3RydWN0dXJlZCBydWxlIGV2YWx1YXRvci5cbiAqIEV2YWx1YXRlcyBhbGwgYWN0aXZlIFN0cnVjdHVyZWRSdWxlIGRlZmluaXRpb25zIGZvciBhIHBsYXllciBvbiBhIHRpY2tcbiAqIGFuZCByZXR1cm5zIHRoZSBsaXN0IG9mIHZpb2xhdGVkIHJ1bGUgSURzICgxLi4xMCkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVJ1bGVzRm9yUGxheWVyKFxuICBwbGF5ZXI6IFBsYXllclNpbVN0YXRlLFxuICBhbGxQbGF5ZXJzOiBQbGF5ZXJTaW1TdGF0ZVtdLFxuICBydWxlczogU3RydWN0dXJlZFJ1bGVbXSxcbiAgY3R4OiBSdWxlQWN0aW9uQ29udGV4dFxuKTogbnVtYmVyW10ge1xuICBpZiAocGxheWVyLmlzU3BlY3RhdG9yIHx8IHBsYXllci5maW5pc2hlZCB8fCBwbGF5ZXIuZWxpbWluYXRlZCkgcmV0dXJuIFtdO1xuICBpZiAocGxheWVyLmdyYWNlVGltZXIgPiAwKSByZXR1cm4gW107XG5cbiAgY29uc3QgdmlvbGF0ZWQ6IG51bWJlcltdID0gW107XG5cbiAgZm9yIChjb25zdCBydWxlIG9mIHJ1bGVzKSB7XG4gICAgaWYgKGNoZWNrU2luZ2xlUnVsZShydWxlLCBwbGF5ZXIsIGFsbFBsYXllcnMsIGN0eCkpIHtcbiAgICAgIHZpb2xhdGVkLnB1c2gocnVsZS5pZCk7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHZpb2xhdGVkO1xufVxuXG5mdW5jdGlvbiBjaGVja1NpbmdsZVJ1bGUoXG4gIHJ1bGU6IFN0cnVjdHVyZWRSdWxlLFxuICBwOiBQbGF5ZXJTaW1TdGF0ZSxcbiAgYWxsUGxheWVyczogUGxheWVyU2ltU3RhdGVbXSxcbiAgY3R4OiBSdWxlQWN0aW9uQ29udGV4dFxuKTogYm9vbGVhbiB7XG4gIGNvbnN0IHsgdHlwZSwgcGFyYW1zIH0gPSBydWxlO1xuXG4gIHN3aXRjaCAodHlwZSkge1xuICAgIGNhc2UgJ2ZvcmJpZGRlbl9jb2xvcic6IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHBhcmFtcy5jb2xvcjtcbiAgICAgIGlmICghdGFyZ2V0IHx8IHRhcmdldCA9PT0gJ25ldXRyYWwnKSByZXR1cm4gZmFsc2U7XG4gICAgICByZXR1cm4gcC5vbkdyb3VuZCAmJiBwLmN1cnJlbnRGbG9vckNvbG9yID09PSB0YXJnZXQ7XG4gICAgfVxuXG4gICAgY2FzZSAnbWF4X2NvbnNlY3V0aXZlX2p1bXBzJzoge1xuICAgICAgY29uc3QgbGltaXQgPSBwYXJhbXMuY291bnQgPz8gMztcbiAgICAgIHJldHVybiBCb29sZWFuKGN0eC5qdXN0SnVtcGVkICYmIHAuY29uc2VjdXRpdmVKdW1wcyA+PSBsaW1pdCk7XG4gICAgfVxuXG4gICAgY2FzZSAnbm9fYWlyX2RpcmVjdGlvbl9jaGFuZ2UnOiB7XG4gICAgICByZXR1cm4gQm9vbGVhbihjdHguanVzdENoYW5nZWRBaXJEaXIpO1xuICAgIH1cblxuICAgIGNhc2UgJ25vX292ZXJ0YWtlJzoge1xuICAgICAgcmV0dXJuIEJvb2xlYW4oY3R4Lmp1c3RPdmVydGFrZW5QbGF5ZXIpO1xuICAgIH1cblxuICAgIGNhc2UgJ21heF9pZGxlX3NlY29uZHMnOiB7XG4gICAgICBjb25zdCBzZWMgPSBwYXJhbXMuc2Vjb25kcyA/PyA1O1xuICAgICAgcmV0dXJuIHAuaWRsZVRpbWUgPj0gc2VjO1xuICAgIH1cblxuICAgIGNhc2UgJ25vX2Rhc2hfb25fY29sb3InOiB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBwYXJhbXMuY29sb3I7XG4gICAgICBpZiAoIXRhcmdldCkgcmV0dXJuIGZhbHNlO1xuICAgICAgcmV0dXJuIChwLmRhc2hpbmcgfHwgQm9vbGVhbihjdHguanVzdERhc2hlZCkpICYmIHAub25Hcm91bmQgJiYgcC5jdXJyZW50Rmxvb3JDb2xvciA9PT0gdGFyZ2V0O1xuICAgIH1cblxuICAgIGNhc2UgJ2ZvcmJpZGRlbl9jb2luX3Bhcml0eSc6IHtcbiAgICAgIGlmIChwLmNvaW5zIDw9IDApIHJldHVybiBmYWxzZTsgLy8gMFx1Njc5QVx1MzA2Rlx1OTY2NFx1NTkxNlxuICAgICAgaWYgKHBhcmFtcy5wYXJpdHkgPT09ICdldmVuJykgcmV0dXJuIHAuY29pbnMgJSAyID09PSAwO1xuICAgICAgaWYgKHBhcmFtcy5wYXJpdHkgPT09ICdvZGQnKSByZXR1cm4gcC5jb2lucyAlIDIgPT09IDE7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY2FzZSAnbm9fcGFzc19hYm92ZV9wbGF5ZXInOiB7XG4gICAgICBpZiAoY3R4Lmp1c3RQYXNzZWRBYm92ZVBsYXllcikgcmV0dXJuIHRydWU7XG4gICAgICBmb3IgKGNvbnN0IG90aGVyIG9mIGFsbFBsYXllcnMpIHtcbiAgICAgICAgaWYgKG90aGVyLmlkID09PSBwLmlkIHx8IG90aGVyLmlzU3BlY3RhdG9yIHx8IG90aGVyLmVsaW1pbmF0ZWQgfHwgb3RoZXIuZmluaXNoZWQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkeCA9IE1hdGguYWJzKHAueCAtIG90aGVyLngpO1xuICAgICAgICBjb25zdCBkeSA9IG90aGVyLnkgLSBwLnk7IC8vIHBvc2l0aXZlIGlmIHAgaXMgYWJvdmUgb3RoZXJcbiAgICAgICAgaWYgKGR4IDwgMjYgJiYgZHkgPiAyNCAmJiBkeSA8IDExMCAmJiAhcC5vbkdyb3VuZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY2FzZSAnZm9yYmlkZGVuX2NvbG9yX3RyYW5zaXRpb24nOiB7XG4gICAgICBpZiAoIWN0eC5qdXN0TGFuZGVkQ29sb3IgfHwgY3R4Lmp1c3RMYW5kZWRDb2xvciA9PT0gJ25ldXRyYWwnKSByZXR1cm4gZmFsc2U7XG4gICAgICByZXR1cm4gKFxuICAgICAgICBjdHgucHJldmlvdXNOb25OZXV0cmFsQ29sb3IgPT09IHBhcmFtcy5mcm9tQ29sb3IgJiZcbiAgICAgICAgY3R4Lmp1c3RMYW5kZWRDb2xvciA9PT0gcGFyYW1zLnRvQ29sb3JcbiAgICAgICk7XG4gICAgfVxuXG4gICAgY2FzZSAnbm9fZGFzaF9hZnRlcl9qdW1wJzoge1xuICAgICAgY29uc3Qgc2VjID0gcGFyYW1zLnNlY29uZHMgPz8gMjtcbiAgICAgIHJldHVybiBCb29sZWFuKGN0eC5qdXN0RGFzaGVkICYmIHAudGltZVNpbmNlSnVtcCA8IHNlYyk7XG4gICAgfVxuXG4gICAgY2FzZSAnbm9fY3JvdWNoX29uX2NvbG9yJzoge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gcGFyYW1zLmNvbG9yO1xuICAgICAgaWYgKCF0YXJnZXQpIHJldHVybiBwLmNyb3VjaGluZyAmJiBwLm9uR3JvdW5kO1xuICAgICAgcmV0dXJuIHAuY3JvdWNoaW5nICYmIHAub25Hcm91bmQgJiYgcC5jdXJyZW50Rmxvb3JDb2xvciA9PT0gdGFyZ2V0O1xuICAgIH1cblxuICAgIGNhc2UgJ25vX3dhbGxfa2ljayc6IHtcbiAgICAgIHJldHVybiBCb29sZWFuKGN0eC5qdXN0V2FsbEtpY2tlZCk7XG4gICAgfVxuXG4gICAgY2FzZSAnbm9fdHJhbXBvbGluZSc6IHtcbiAgICAgIHJldHVybiBCb29sZWFuKGN0eC5qdXN0VXNlZFRyYW1wb2xpbmUpO1xuICAgIH1cblxuICAgIGNhc2UgJ25vX3dhcnAnOiB7XG4gICAgICByZXR1cm4gQm9vbGVhbihjdHguanVzdFdhcnBlZCk7XG4gICAgfVxuXG4gICAgY2FzZSAnbm9fbGFkZGVyJzoge1xuICAgICAgcmV0dXJuIHAub25MYWRkZXI7XG4gICAgfVxuXG4gICAgY2FzZSAnbm9fZGFzaF9pbl9haXInOiB7XG4gICAgICByZXR1cm4gQm9vbGVhbihjdHguanVzdERhc2hlZCAmJiAhcC5vbkdyb3VuZCk7XG4gICAgfVxuXG4gICAgY2FzZSAnbm9faWNlX2Rhc2gnOiB7XG4gICAgICByZXR1cm4gKHAuZGFzaGluZyB8fCBCb29sZWFuKGN0eC5qdXN0RGFzaGVkKSkgJiYgcC5vbkljZTtcbiAgICB9XG5cbiAgICBjYXNlICdub19jb25zZWN1dGl2ZV9zYW1lX2NvbG9yJzoge1xuICAgICAgaWYgKCFjdHguanVzdExhbmRlZENvbG9yIHx8IGN0eC5qdXN0TGFuZGVkQ29sb3IgPT09ICduZXV0cmFsJykgcmV0dXJuIGZhbHNlO1xuICAgICAgcmV0dXJuIGN0eC5wcmV2aW91c05vbk5ldXRyYWxDb2xvciA9PT0gY3R4Lmp1c3RMYW5kZWRDb2xvcjtcbiAgICB9XG5cbiAgICBkZWZhdWx0OlxuICAgICAgcmV0dXJuIGZhbHNlO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBGbG9vckNvbG9yLCBSdWxlVmFsaWRhdGlvblJlc3VsdCwgU3RydWN0dXJlZFJ1bGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IENPTE9SX01BUDogQXJyYXk8eyBrZXlzOiBzdHJpbmdbXTsgY29sb3I6IEZsb29yQ29sb3I7IGpwOiBzdHJpbmcgfT4gPSBbXG4gIHsga2V5czogWydcdThENjQnLCAnXHUzMDQyXHUzMDRCJywgJ1x1MzBFQ1x1MzBDM1x1MzBDOScsICdyZWQnXSwgY29sb3I6ICdyZWQnLCBqcDogJ1x1OEQ2NFx1MzA0NFx1NUU4QScgfSxcbiAgeyBrZXlzOiBbJ1x1OTc1MicsICdcdTMwNDJcdTMwNEEnLCAnXHUzMEQ2XHUzMEVCXHUzMEZDJywgJ2JsdWUnXSwgY29sb3I6ICdibHVlJywganA6ICdcdTk3NTJcdTMwNDRcdTVFOEEnIH0sXG4gIHsga2V5czogWydcdTlFQzQnLCAnXHUzMDREXHUzMDQ0XHUzMDhEJywgJ1x1MzBBNFx1MzBBOFx1MzBFRFx1MzBGQycsICd5ZWxsb3cnXSwgY29sb3I6ICd5ZWxsb3cnLCBqcDogJ1x1OUVDNFx1ODI3Mlx1MzA0NFx1NUU4QScgfSxcbiAgeyBrZXlzOiBbJ1x1N0REMScsICdcdTMwN0ZcdTMwNjlcdTMwOEEnLCAnXHUzMEIwXHUzMEVBXHUzMEZDXHUzMEYzJywgJ2dyZWVuJ10sIGNvbG9yOiAnZ3JlZW4nLCBqcDogJ1x1N0REMVx1MzA2RVx1NUU4QScgfSxcbiAgeyBrZXlzOiBbJ1x1N0QyQicsICdcdTMwODBcdTMwODlcdTMwNTVcdTMwNEQnLCAnXHUzMEQxXHUzMEZDXHUzMEQ3XHUzMEVCJywgJ3B1cnBsZSddLCBjb2xvcjogJ3B1cnBsZScsIGpwOiAnXHU3RDJCXHUzMDZFXHU1RThBJyB9LFxuICB7IGtleXM6IFsnXHU3NjdEJywgJ1x1MzA1N1x1MzA4RCcsICdcdTMwREJcdTMwRUZcdTMwQTRcdTMwQzgnLCAnd2hpdGUnXSwgY29sb3I6ICd3aGl0ZScsIGpwOiAnXHU3NjdEXHUzMDQ0XHU1RThBJyB9LFxuICB7IGtleXM6IFsnXHU5RUQyJywgJ1x1MzA0Rlx1MzA4RCcsICdcdTMwRDZcdTMwRTlcdTMwQzNcdTMwQUYnLCAnYmxhY2snXSwgY29sb3I6ICdibGFjaycsIGpwOiAnXHU5RUQyXHUzMDQ0XHU1RThBJyB9LFxuXTtcblxuZnVuY3Rpb24gZXh0cmFjdENvbG9yc0luT3JkZXIodGV4dDogc3RyaW5nKTogQXJyYXk8eyBjb2xvcjogRmxvb3JDb2xvcjsganA6IHN0cmluZzsgaWR4OiBudW1iZXIgfT4ge1xuICBjb25zdCBmb3VuZDogQXJyYXk8eyBjb2xvcjogRmxvb3JDb2xvcjsganA6IHN0cmluZzsgaWR4OiBudW1iZXIgfT4gPSBbXTtcbiAgY29uc3QgbG93ZXIgPSB0ZXh0LnRvTG93ZXJDYXNlKCk7XG4gIGZvciAoY29uc3QgZW50cnkgb2YgQ09MT1JfTUFQKSB7XG4gICAgbGV0IGJlc3RJZHggPSAtMTtcbiAgICBmb3IgKGNvbnN0IGsgb2YgZW50cnkua2V5cykge1xuICAgICAgY29uc3QgaSA9IGxvd2VyLmluZGV4T2Yoayk7XG4gICAgICBpZiAoaSAhPT0gLTEgJiYgKGJlc3RJZHggPT09IC0xIHx8IGkgPCBiZXN0SWR4KSkge1xuICAgICAgICBiZXN0SWR4ID0gaTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJlc3RJZHggIT09IC0xKSB7XG4gICAgICBmb3VuZC5wdXNoKHsgY29sb3I6IGVudHJ5LmNvbG9yLCBqcDogZW50cnkuanAsIGlkeDogYmVzdElkeCB9KTtcbiAgICB9XG4gIH1cbiAgZm91bmQuc29ydCgoYSwgYikgPT4gYS5pZHggLSBiLmlkeCk7XG4gIHJldHVybiBmb3VuZDtcbn1cblxuZnVuY3Rpb24gZXh0cmFjdE51bWJlcih0ZXh0OiBzdHJpbmcsIGZhbGxiYWNrOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBub3JtYWxpemVkID0gdGV4dC5yZXBsYWNlKC9bXHVGRjEwLVx1RkYxOV0vZywgKHMpID0+XG4gICAgU3RyaW5nLmZyb21DaGFyQ29kZShzLmNoYXJDb2RlQXQoMCkgLSAweGZlZTApXG4gICk7XG4gIGNvbnN0IG0gPSBub3JtYWxpemVkLm1hdGNoKC8oXFxkKyg/OlxcLlxcZCspPykvKTtcbiAgaWYgKCFtKSByZXR1cm4gZmFsbGJhY2s7XG4gIGNvbnN0IG4gPSBwYXJzZUZsb2F0KG1bMV0pO1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKG4pID8gbiA6IGZhbGxiYWNrO1xufVxuXG4vKipcbiAqIFZhbGlkYXRlcyBhbmQgcGFyc2VzIGEgZnJlZS1mb3JtIEphcGFuZXNlIHJ1bGUgc2VudGVuY2UgaW50byBhIHNhZmUgU3RydWN0dXJlZFJ1bGUuXG4gKiBSZWplY3RzIGltcG9zc2libGUsIHVuZmFpciwgb3IgdW5jaGVja2FibGUgcnVsZXMganVzdCBsaWtlIHRoZSBBSSByZXZpZXdlciBzcGVjLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VKYXBhbmVzZVJ1bGUoXG4gIHJhd1RleHQ6IHN0cmluZyxcbiAgZXhpc3RpbmdSdWxlczogQXJyYXk8UGljazxTdHJ1Y3R1cmVkUnVsZSwgJ3R5cGUnIHwgJ3BhcmFtcyc+PiA9IFtdXG4pOiBSdWxlVmFsaWRhdGlvblJlc3VsdCB7XG4gIGNvbnN0IHRleHQgPSByYXdUZXh0LnRyaW0oKTtcbiAgaWYgKHRleHQubGVuZ3RoIDwgMykge1xuICAgIHJldHVybiB7IHZhbGlkOiBmYWxzZSwgcmVhc29uOiAnXHUzMEVCXHUzMEZDXHUzMEVCXHU2NTg3XHU3QUUwXHUzMDRDXHU3N0VEXHUzMDU5XHUzMDRFXHUzMDdFXHUzMDU5XHUzMDAyXHU1MTc3XHU0RjUzXHU3Njg0XHUzMDZBXHU3OTgxXHU2QjYyXHU2NzYxXHU0RUY2XHUzMDkyXHU1MTY1XHU1MjlCXHUzMDU3XHUzMDY2XHUzMDRGXHUzMDYwXHUzMDU1XHUzMDQ0XHUzMDAyJyB9O1xuICB9XG5cbiAgLy8gMS4gUmVqZWN0IHN0cmljdGx5IHByb2hpYml0ZWQgLyBpbXBvc3NpYmxlIHJ1bGVzXG4gIGlmIChcbiAgICAvKFx1NEUwMFx1NTIwN3xcdTMwN0VcdTMwNjNcdTMwNUZcdTMwNEZ8XHU1MTY4XHUzMDRGKS4qKFx1NTJENXxcdTc5RkJcdTUyRDV8XHU2QjY5fFx1OEQ3MCl8XHU1MkQ1XHUzMDQ0XHUzMDY2XHUzMDZGXHUzMDQ0XHUzMDUxXHUzMDZBXHUzMDQ0fFx1NzlGQlx1NTJENVx1Nzk4MVx1NkI2MnxcdTRFMDBcdTZCNjlcdTMwODJcdTUyRDUvLnRlc3QodGV4dClcbiAgKSB7XG4gICAgcmV0dXJuIHsgdmFsaWQ6IGZhbHNlLCByZWFzb246ICdcdTUzNzRcdTRFMEJcdUZGMUFcdTRFMDBcdTUyMDdcdTc5RkJcdTUyRDVcdTMwNjdcdTMwNERcdTMwNkFcdTMwNDRcdTMwRUJcdTMwRkNcdTMwRUJcdTMwNkZcdTY1M0JcdTc1NjVcdTRFMERcdTUzRUZcdTgwRkRcdTMwNkFcdTMwNUZcdTMwODFcdTc5ODFcdTZCNjJcdTMwNjdcdTMwNTlcdTMwMDInIH07XG4gIH1cbiAgaWYgKC9cdTMwQjRcdTMwRkNcdTMwRUIoXHUzMDU3XHUzMDY2XHUzMDZGXHUzMDQ0XHUzMDUxXHUzMDZBXHUzMDQ0fFx1Nzk4MVx1NkI2MnxcdTRFMERcdTUzRUYpfFx1MzBBRlx1MzBFQVx1MzBBMihcdTMwNTdcdTMwNjZcdTMwNkZcdTMwNDRcdTMwNTFcdTMwNkFcdTMwNDR8XHU3OTgxXHU2QjYyKS8udGVzdCh0ZXh0KSkge1xuICAgIHJldHVybiB7IHZhbGlkOiBmYWxzZSwgcmVhc29uOiAnXHU1Mzc0XHU0RTBCXHVGRjFBXHUzMEI0XHUzMEZDXHUzMEVCXHUzMDkyXHU3OTgxXHU2QjYyXHUzMDU5XHUzMDhCXHUzMEVCXHUzMEZDXHUzMEVCXHUzMDZGXHU2NTNCXHU3NTY1XHU0RTBEXHU1M0VGXHU4MEZEXHUzMDZBXHUzMDVGXHUzMDgxXHU3OTgxXHU2QjYyXHUzMDY3XHUzMDU5XHUzMDAyJyB9O1xuICB9XG4gIGlmICgvXHU1RkM1XHUzMDVBXHU5MDU1XHU1M0NEfFx1NTE2OFx1NTRFMShcdTUzNzN8XHU3MTIxXHU2NzYxXHU0RUY2KXxcdTMwQjlcdTMwQkZcdTMwRkNcdTMwQzhcdTMwNTdcdTMwNUZcdTc3QUNcdTk1OTN8XHU5NThCXHU1OUNCXHU3NkY0XHU1RjhDXHUzMDZCXHU4MTMxXHU4NDNELy50ZXN0KHRleHQpKSB7XG4gICAgcmV0dXJuIHsgdmFsaWQ6IGZhbHNlLCByZWFzb246ICdcdTUzNzRcdTRFMEJcdUZGMUFcdTVGQzVcdTMwNUFcdTkwNTVcdTUzQ0RcdTMwNTlcdTMwOEJcdTMwRUJcdTMwRkNcdTMwRUJcdTMwNkZcdTc5ODFcdTZCNjJcdTMwNjdcdTMwNTlcdTMwMDInIH07XG4gIH1cbiAgaWYgKC8oXHU3Mjc5XHU1QjlBXHUzMDZFfFx1MzAwN1x1MzAwN3xcdTMwRDdcdTMwRUNcdTMwQTRcdTMwRTRcdTMwRkNbMC05XXxcdTMwREJcdTMwQjlcdTMwQzgpXHUzMDYwXHUzMDUxLiooXHU4MTMxXHU4NDNEfFx1OTA1NVx1NTNDRHxcdThDQTBcdTMwNTEpLy50ZXN0KHRleHQpKSB7XG4gICAgcmV0dXJuIHsgdmFsaWQ6IGZhbHNlLCByZWFzb246ICdcdTUzNzRcdTRFMEJcdUZGMUFcdTcyNzlcdTVCOUFcdTMwNkVcdTMwRDdcdTMwRUNcdTMwQTRcdTMwRTRcdTMwRkNcdTMwNjBcdTMwNTFcdTMwOTJcdTcxMjFcdTY3NjFcdTRFRjZcdTMwNjdcdTgxMzFcdTg0M0RcdTMwNTVcdTMwNUJcdTMwOEJcdTMwRUJcdTMwRkNcdTMwRUJcdTMwNkZcdTc5ODFcdTZCNjJcdTMwNjdcdTMwNTlcdTMwMDInIH07XG4gIH1cbiAgaWYgKC9cdTczRkVcdTVCOUZ8XHUzMEVBXHUzMEEyXHUzMEVCfFx1NThGMFx1MzA5Mlx1NTFGQXxcdTc3QUNcdTMwNER8XHU1NDdDXHU1NDM4fFx1OEFCMlx1OTFEMXxcdTdBRUZcdTY3MkIvLnRlc3QodGV4dCkpIHtcbiAgICByZXR1cm4geyB2YWxpZDogZmFsc2UsIHJlYXNvbjogJ1x1NTM3NFx1NEUwQlx1RkYxQVx1MzBCMlx1MzBGQ1x1MzBFMFx1NTE4NVx1MzA2N1x1NTIyNFx1NUI5QVx1MzA2N1x1MzA0RFx1MzA2QVx1MzA0NFx1MzBFQlx1MzBGQ1x1MzBFQlx1MzA2N1x1MzA1OVx1MzAwMicgfTtcbiAgfVxuXG4gIGNvbnN0IGNvbG9ycyA9IGV4dHJhY3RDb2xvcnNJbk9yZGVyKHRleHQpO1xuXG4gIGxldCBwYXJzZWQ6IE9taXQ8U3RydWN0dXJlZFJ1bGUsICdpZCcgfCAnYXV0aG9yTmFtZSc+IHwgbnVsbCA9IG51bGw7XG4gIGxldCBub3JtYWxpemVkU3VtbWFyeSA9ICcnO1xuXG4gIC8vIDIuIE1hdGNoIHJpY2ggcnVsZSBhcmNoZXR5cGVzXG4gIGlmIChjb2xvcnMubGVuZ3RoID49IDIgJiYgLyhcdTMwNEJcdTMwODl8XHUyMTkyfC0+fFx1MzA2RVx1NkIyMVx1MzA2QnxcdTc2RjRcdTYzQTUpLy50ZXN0KHRleHQpKSB7XG4gICAgcGFyc2VkID0ge1xuICAgICAgb3JpZ2luYWxUZXh0OiB0ZXh0LFxuICAgICAgdHlwZTogJ2ZvcmJpZGRlbl9jb2xvcl90cmFuc2l0aW9uJyxcbiAgICAgIHBhcmFtczogeyBmcm9tQ29sb3I6IGNvbG9yc1swXS5jb2xvciwgdG9Db2xvcjogY29sb3JzWzFdLmNvbG9yIH0sXG4gICAgfTtcbiAgICBub3JtYWxpemVkU3VtbWFyeSA9IGAke2NvbG9yc1swXS5qcH1cdTMwNEJcdTMwODkke2NvbG9yc1sxXS5qcH1cdTMwNzhcdTMwNkVcdTc2RjRcdTYzQTVcdTc5RkJcdTUyRDVcdTMwOTJcdTc5ODFcdTZCNjJgO1xuICB9IGVsc2UgaWYgKC9cdTMwQjhcdTMwRTNcdTMwRjNcdTMwRDcuKihcdTRFRTVcdTUxODV8XHU3NkY0XHU1RjhDKS4qXHUzMEMwXHUzMEMzXHUzMEI3XHUzMEU1fFx1MzBDMFx1MzBDM1x1MzBCN1x1MzBFNS4qXHUzMEI4XHUzMEUzXHUzMEYzXHUzMEQ3LipcdTRFRTVcdTUxODUvLnRlc3QodGV4dCkpIHtcbiAgICBjb25zdCBzZWMgPSBNYXRoLm1heCgwLjUsIE1hdGgubWluKDUsIGV4dHJhY3ROdW1iZXIodGV4dCwgMikpKTtcbiAgICBwYXJzZWQgPSB7XG4gICAgICBvcmlnaW5hbFRleHQ6IHRleHQsXG4gICAgICB0eXBlOiAnbm9fZGFzaF9hZnRlcl9qdW1wJyxcbiAgICAgIHBhcmFtczogeyBzZWNvbmRzOiBzZWMgfSxcbiAgICB9O1xuICAgIG5vcm1hbGl6ZWRTdW1tYXJ5ID0gYFx1MzBCOFx1MzBFM1x1MzBGM1x1MzBEN1x1NUY4QyR7c2VjfVx1NzlEMlx1NEVFNVx1NTE4NVx1MzA2RVx1MzBDMFx1MzBDM1x1MzBCN1x1MzBFNVx1MzA5Mlx1Nzk4MVx1NkI2MmA7XG4gIH0gZWxzZSBpZiAoLyhcdTkwMjNcdTdEOUF8XHU3RDlBXHUzMDUxXHUzMDY2KS4qKFx1MzBCOFx1MzBFM1x1MzBGM1x1MzBEN3xcdThERjMpLy50ZXN0KHRleHQpIHx8IC9cdTMwQjhcdTMwRTNcdTMwRjNcdTMwRDcuKlx1NTZERS8udGVzdCh0ZXh0KSkge1xuICAgIGNvbnN0IGNvdW50ID0gTWF0aC5tYXgoMiwgTWF0aC5taW4oNiwgTWF0aC5yb3VuZChleHRyYWN0TnVtYmVyKHRleHQsIDMpKSkpO1xuICAgIHBhcnNlZCA9IHtcbiAgICAgIG9yaWdpbmFsVGV4dDogdGV4dCxcbiAgICAgIHR5cGU6ICdtYXhfY29uc2VjdXRpdmVfanVtcHMnLFxuICAgICAgcGFyYW1zOiB7IGNvdW50IH0sXG4gICAgfTtcbiAgICBub3JtYWxpemVkU3VtbWFyeSA9IGAke2NvdW50fVx1NTZERVx1OTAyM1x1N0Q5QVx1MzBCOFx1MzBFM1x1MzBGM1x1MzBEN1x1MzA5Mlx1Nzk4MVx1NkI2MmA7XG4gIH0gZWxzZSBpZiAoL1x1N0E3QVx1NEUyRC4qKFx1NjVCOVx1NTQxMVx1OEVFMlx1NjNEQnxcdTYzMkZcdTMwOEFcdThGRDR8XHU1M0NEXHU4RUUyfFx1NTQxMVx1MzA0RFx1MzA5Mlx1NTkwOSkvLnRlc3QodGV4dCkpIHtcbiAgICBwYXJzZWQgPSB7XG4gICAgICBvcmlnaW5hbFRleHQ6IHRleHQsXG4gICAgICB0eXBlOiAnbm9fYWlyX2RpcmVjdGlvbl9jaGFuZ2UnLFxuICAgICAgcGFyYW1zOiB7fSxcbiAgICB9O1xuICAgIG5vcm1hbGl6ZWRTdW1tYXJ5ID0gJ1x1N0E3QVx1NEUyRFx1MzA2N1x1MzA2RVx1NjVCOVx1NTQxMVx1OEVFMlx1NjNEQlx1MzA5Mlx1Nzk4MVx1NkI2Mic7XG4gIH0gZWxzZSBpZiAoLyhcdThGRkRcdTMwNDRcdThEOEF8XHU2MjlDXHUzMDRCfFx1NTE0OFx1MzA5Mlx1OEQ4QSkvLnRlc3QodGV4dCkpIHtcbiAgICBwYXJzZWQgPSB7XG4gICAgICBvcmlnaW5hbFRleHQ6IHRleHQsXG4gICAgICB0eXBlOiAnbm9fb3ZlcnRha2UnLFxuICAgICAgcGFyYW1zOiB7fSxcbiAgICB9O1xuICAgIG5vcm1hbGl6ZWRTdW1tYXJ5ID0gJ1x1NEVENlx1MzA2RVx1MzBEN1x1MzBFQ1x1MzBBNFx1MzBFNFx1MzBGQ1x1MzA2RVx1OEZGRFx1MzA0NFx1OEQ4QVx1MzA1N1x1MzA5Mlx1Nzk4MVx1NkI2Mic7XG4gIH0gZWxzZSBpZiAoLyhcdTU0MENcdTMwNThcdTU4MzRcdTYyNDB8XHU2QjYyXHUzMDdFfFx1OTc1OVx1NkI2MnxcdTdBQ0JcdTMwNjFcdTZCNjJcdTMwN0V8XHU1MkQ1XHUzMDRCXHUzMDVBKS8udGVzdCh0ZXh0KSkge1xuICAgIGNvbnN0IHNlYyA9IE1hdGgubWF4KDIsIE1hdGgubWluKDE1LCBleHRyYWN0TnVtYmVyKHRleHQsIDUpKSk7XG4gICAgcGFyc2VkID0ge1xuICAgICAgb3JpZ2luYWxUZXh0OiB0ZXh0LFxuICAgICAgdHlwZTogJ21heF9pZGxlX3NlY29uZHMnLFxuICAgICAgcGFyYW1zOiB7IHNlY29uZHM6IHNlYyB9LFxuICAgIH07XG4gICAgbm9ybWFsaXplZFN1bW1hcnkgPSBgJHtzZWN9XHU3OUQyXHU0RUU1XHU0RTBBXHUzMDZFXHU5NzU5XHU2QjYyXHUzMDkyXHU3OTgxXHU2QjYyYDtcbiAgfSBlbHNlIGlmICgvXHUzMEIzXHUzMEE0XHUzMEYzLipcdTUwNzZcdTY1NzB8XHU1MDc2XHU2NTcwLipcdTMwQjNcdTMwQTRcdTMwRjMvLnRlc3QodGV4dCkpIHtcbiAgICBwYXJzZWQgPSB7XG4gICAgICBvcmlnaW5hbFRleHQ6IHRleHQsXG4gICAgICB0eXBlOiAnZm9yYmlkZGVuX2NvaW5fcGFyaXR5JyxcbiAgICAgIHBhcmFtczogeyBwYXJpdHk6ICdldmVuJyB9LFxuICAgIH07XG4gICAgbm9ybWFsaXplZFN1bW1hcnkgPSAnXHUzMEIzXHUzMEE0XHUzMEYzXHUzMDZFXHU1MDc2XHU2NTcwXHU2NzlBXHU2MjQwXHU2MzAxXHVGRjA4MFx1Njc5QVx1OTY2NFx1MzA0Rlx1RkYwOVx1MzA5Mlx1Nzk4MVx1NkI2Mic7XG4gIH0gZWxzZSBpZiAoL1x1MzBCM1x1MzBBNFx1MzBGMy4qXHU1OTQ3XHU2NTcwfFx1NTk0N1x1NjU3MC4qXHUzMEIzXHUzMEE0XHUzMEYzLy50ZXN0KHRleHQpKSB7XG4gICAgcGFyc2VkID0ge1xuICAgICAgb3JpZ2luYWxUZXh0OiB0ZXh0LFxuICAgICAgdHlwZTogJ2ZvcmJpZGRlbl9jb2luX3Bhcml0eScsXG4gICAgICBwYXJhbXM6IHsgcGFyaXR5OiAnb2RkJyB9LFxuICAgIH07XG4gICAgbm9ybWFsaXplZFN1bW1hcnkgPSAnXHUzMEIzXHUzMEE0XHUzMEYzXHUzMDZFXHU1OTQ3XHU2NTcwXHU2NzlBXHU2MjQwXHU2MzAxXHUzMDkyXHU3OTgxXHU2QjYyJztcbiAgfSBlbHNlIGlmICgvKFx1OTgyRFx1NEUwQXxcdTc3MUZcdTRFMEF8XHU0RTBBXHUzMDkyXHU5MDFBKS8udGVzdCh0ZXh0KSkge1xuICAgIHBhcnNlZCA9IHtcbiAgICAgIG9yaWdpbmFsVGV4dDogdGV4dCxcbiAgICAgIHR5cGU6ICdub19wYXNzX2Fib3ZlX3BsYXllcicsXG4gICAgICBwYXJhbXM6IHt9LFxuICAgIH07XG4gICAgbm9ybWFsaXplZFN1bW1hcnkgPSAnXHU0RUQ2XHUzMDZFXHUzMEQ3XHUzMEVDXHUzMEE0XHUzMEU0XHUzMEZDXHUzMDZFXHU5ODJEXHU0RTBBXHU5MDFBXHU5MDRFXHUzMDkyXHU3OTgxXHU2QjYyJztcbiAgfSBlbHNlIGlmICgvXHUzMEMwXHUzMEMzXHUzMEI3XHUzMEU1Ly50ZXN0KHRleHQpICYmIC9cdTZDMzcvLnRlc3QodGV4dCkpIHtcbiAgICBwYXJzZWQgPSB7XG4gICAgICBvcmlnaW5hbFRleHQ6IHRleHQsXG4gICAgICB0eXBlOiAnbm9faWNlX2Rhc2gnLFxuICAgICAgcGFyYW1zOiB7fSxcbiAgICB9O1xuICAgIG5vcm1hbGl6ZWRTdW1tYXJ5ID0gJ1x1NkMzN1x1MzA2RVx1NUU4QVx1MzA2RVx1NEUwQVx1MzA2N1x1MzA2RVx1MzBDMFx1MzBDM1x1MzBCN1x1MzBFNVx1MzA5Mlx1Nzk4MVx1NkI2Mic7XG4gIH0gZWxzZSBpZiAoL1x1MzBDMFx1MzBDM1x1MzBCN1x1MzBFNS8udGVzdCh0ZXh0KSAmJiAvXHU3QTdBXHU0RTJELy50ZXN0KHRleHQpKSB7XG4gICAgcGFyc2VkID0ge1xuICAgICAgb3JpZ2luYWxUZXh0OiB0ZXh0LFxuICAgICAgdHlwZTogJ25vX2Rhc2hfaW5fYWlyJyxcbiAgICAgIHBhcmFtczoge30sXG4gICAgfTtcbiAgICBub3JtYWxpemVkU3VtbWFyeSA9ICdcdTdBN0FcdTRFMkRcdTMwQzBcdTMwQzNcdTMwQjdcdTMwRTVcdTMwOTJcdTc5ODFcdTZCNjInO1xuICB9IGVsc2UgaWYgKC9cdTMwQzBcdTMwQzNcdTMwQjdcdTMwRTUvLnRlc3QodGV4dCkgJiYgY29sb3JzLmxlbmd0aCA+PSAxKSB7XG4gICAgcGFyc2VkID0ge1xuICAgICAgb3JpZ2luYWxUZXh0OiB0ZXh0LFxuICAgICAgdHlwZTogJ25vX2Rhc2hfb25fY29sb3InLFxuICAgICAgcGFyYW1zOiB7IGNvbG9yOiBjb2xvcnNbMF0uY29sb3IgfSxcbiAgICB9O1xuICAgIG5vcm1hbGl6ZWRTdW1tYXJ5ID0gYCR7Y29sb3JzWzBdLmpwfVx1MzA2RVx1NEUwQVx1MzA2N1x1MzA2RVx1MzBDMFx1MzBDM1x1MzBCN1x1MzBFNVx1MzA5Mlx1Nzk4MVx1NkI2MmA7XG4gIH0gZWxzZSBpZiAoL1x1MzA1N1x1MzA4M1x1MzA0Qy8udGVzdCh0ZXh0KSkge1xuICAgIHBhcnNlZCA9IHtcbiAgICAgIG9yaWdpbmFsVGV4dDogdGV4dCxcbiAgICAgIHR5cGU6ICdub19jcm91Y2hfb25fY29sb3InLFxuICAgICAgcGFyYW1zOiBjb2xvcnMubGVuZ3RoID49IDEgPyB7IGNvbG9yOiBjb2xvcnNbMF0uY29sb3IgfSA6IHt9LFxuICAgIH07XG4gICAgbm9ybWFsaXplZFN1bW1hcnkgPVxuICAgICAgY29sb3JzLmxlbmd0aCA+PSAxID8gYCR7Y29sb3JzWzBdLmpwfVx1MzA2RVx1NEUwQVx1MzA2N1x1MzA2RVx1MzA1N1x1MzA4M1x1MzA0Q1x1MzA3Rlx1MzA5Mlx1Nzk4MVx1NkI2MmAgOiAnXHUzMDU3XHUzMDgzXHUzMDRDXHUzMDdGXHU4ODRDXHU1MkQ1XHUzMDkyXHU3OTgxXHU2QjYyJztcbiAgfSBlbHNlIGlmICgvXHU1OEMxXHUzMEFEXHUzMEMzXHUzMEFGfFx1NThDMVx1MzBCOFx1MzBFM1x1MzBGM1x1MzBENy8udGVzdCh0ZXh0KSkge1xuICAgIHBhcnNlZCA9IHtcbiAgICAgIG9yaWdpbmFsVGV4dDogdGV4dCxcbiAgICAgIHR5cGU6ICdub193YWxsX2tpY2snLFxuICAgICAgcGFyYW1zOiB7fSxcbiAgICB9O1xuICAgIG5vcm1hbGl6ZWRTdW1tYXJ5ID0gJ1x1NThDMVx1MzBBRFx1MzBDM1x1MzBBRlx1MzA5Mlx1Nzk4MVx1NkI2Mic7XG4gIH0gZWxzZSBpZiAoL1x1MzBDOFx1MzBFOVx1MzBGM1x1MzBERFx1MzBFQVx1MzBGM3xcdTMwRDBcdTMwQ0R8XHU4REYzXHUzMDZELy50ZXN0KHRleHQpKSB7XG4gICAgcGFyc2VkID0ge1xuICAgICAgb3JpZ2luYWxUZXh0OiB0ZXh0LFxuICAgICAgdHlwZTogJ25vX3RyYW1wb2xpbmUnLFxuICAgICAgcGFyYW1zOiB7fSxcbiAgICB9O1xuICAgIG5vcm1hbGl6ZWRTdW1tYXJ5ID0gJ1x1MzBDOFx1MzBFOVx1MzBGM1x1MzBERFx1MzBFQVx1MzBGM1x1MzA2RVx1NEY3Rlx1NzUyOFx1MzA5Mlx1Nzk4MVx1NkI2Mic7XG4gIH0gZWxzZSBpZiAoL1x1MzBFRlx1MzBGQ1x1MzBEN3xcdTMwRERcdTMwRkNcdTMwQkZcdTMwRUIvLnRlc3QodGV4dCkpIHtcbiAgICBwYXJzZWQgPSB7XG4gICAgICBvcmlnaW5hbFRleHQ6IHRleHQsXG4gICAgICB0eXBlOiAnbm9fd2FycCcsXG4gICAgICBwYXJhbXM6IHt9LFxuICAgIH07XG4gICAgbm9ybWFsaXplZFN1bW1hcnkgPSAnXHUzMEVGXHUzMEZDXHUzMEQ3XHUzMEREXHUzMEZDXHUzMEJGXHUzMEVCXHUzMDZFXHU0RjdGXHU3NTI4XHUzMDkyXHU3OTgxXHU2QjYyJztcbiAgfSBlbHNlIGlmICgvXHUzMDZGXHUzMDU3XHUzMDU0fFx1NjhBRlx1NUI1MHxcdTMwQ0ZcdTMwQjdcdTMwQjQvLnRlc3QodGV4dCkpIHtcbiAgICBwYXJzZWQgPSB7XG4gICAgICBvcmlnaW5hbFRleHQ6IHRleHQsXG4gICAgICB0eXBlOiAnbm9fbGFkZGVyJyxcbiAgICAgIHBhcmFtczoge30sXG4gICAgfTtcbiAgICBub3JtYWxpemVkU3VtbWFyeSA9ICdcdTMwNkZcdTMwNTdcdTMwNTRcdTMwNkVcdTRGN0ZcdTc1MjhcdTMwOTJcdTc5ODFcdTZCNjInO1xuICB9IGVsc2UgaWYgKC9cdTU0MENcdTMwNThcdTgyNzIuKlx1OTAyM1x1N0Q5QXxcdTkwMjNcdTdEOUEuKlx1NTQwQ1x1MzA1OFx1ODI3Mi8udGVzdCh0ZXh0KSkge1xuICAgIHBhcnNlZCA9IHtcbiAgICAgIG9yaWdpbmFsVGV4dDogdGV4dCxcbiAgICAgIHR5cGU6ICdub19jb25zZWN1dGl2ZV9zYW1lX2NvbG9yJyxcbiAgICAgIHBhcmFtczoge30sXG4gICAgfTtcbiAgICBub3JtYWxpemVkU3VtbWFyeSA9ICdcdTU0MENcdTMwNThcdTgyNzJcdTMwNkVcdTVFOEFcdTMwNzhcdTMwNkVcdTkwMjNcdTdEOUFcdTc3NDBcdTU3MzBcdTMwOTJcdTc5ODFcdTZCNjInO1xuICB9IGVsc2UgaWYgKGNvbG9ycy5sZW5ndGggPj0gMSkge1xuICAgIHBhcnNlZCA9IHtcbiAgICAgIG9yaWdpbmFsVGV4dDogdGV4dCxcbiAgICAgIHR5cGU6ICdmb3JiaWRkZW5fY29sb3InLFxuICAgICAgcGFyYW1zOiB7IGNvbG9yOiBjb2xvcnNbMF0uY29sb3IgfSxcbiAgICB9O1xuICAgIG5vcm1hbGl6ZWRTdW1tYXJ5ID0gYCR7Y29sb3JzWzBdLmpwfVx1MzA5Mlx1OEUwRlx1MzA4MFx1MzA1M1x1MzA2OFx1MzA5Mlx1Nzk4MVx1NkI2MmA7XG4gIH1cblxuICBpZiAoIXBhcnNlZCkge1xuICAgIHJldHVybiB7XG4gICAgICB2YWxpZDogZmFsc2UsXG4gICAgICByZWFzb246XG4gICAgICAgICdcdTUyMjRcdTVCOUFcdTUzRUZcdTgwRkRcdTMwNkFcdTMwRUJcdTMwRkNcdTMwRUJcdTVGNjJcdTVGMEZcdTMwNjhcdTMwNTdcdTMwNjZcdTg5RTNcdTkxQzhcdTMwNjdcdTMwNERcdTMwN0VcdTMwNUJcdTMwOTNcdTMwNjdcdTMwNTdcdTMwNUZcdTMwMDJcdTMwMENcdThENjRcdTMwNDRcdTVFOEFcdTMwOTJcdThFMEZcdTMwOTNcdTMwNjdcdTMwNkZcdTMwNDRcdTMwNTFcdTMwNkFcdTMwNDRcdTMwMERcdTMwMEMzXHU1NkRFXHU5MDIzXHU3RDlBXHUzMDY3XHUzMEI4XHUzMEUzXHUzMEYzXHUzMEQ3XHU3OTgxXHU2QjYyXHUzMDBEXHUzMDBDXHUzMEIzXHUzMEE0XHUzMEYzXHUzMDkyXHU1MDc2XHU2NTcwXHU2NzlBXHU2MjQwXHU2MzAxXHU3OTgxXHU2QjYyXHUzMDBEXHUzMDZFXHUzMDg4XHUzMDQ2XHUzMDZCXHU4QTE4XHU4RkYwXHUzMDU3XHUzMDY2XHUzMDRGXHUzMDYwXHUzMDU1XHUzMDQ0XHUzMDAyJyxcbiAgICB9O1xuICB9XG5cbiAgLy8gMy4gQ29tYmluYXRpb24gc29sdmFiaWxpdHkgY2hlY2s6IGRvbid0IGFsbG93IGJhbm5pbmcgPiAzIGZsb29yIGNvbG9ycyBhdCBvbmNlXG4gIGlmIChwYXJzZWQudHlwZSA9PT0gJ2ZvcmJpZGRlbl9jb2xvcicpIHtcbiAgICBjb25zdCBiYW5uZWRDb2xvcnMgPSBuZXcgU2V0KFxuICAgICAgZXhpc3RpbmdSdWxlc1xuICAgICAgICAuZmlsdGVyKChyKSA9PiByLnR5cGUgPT09ICdmb3JiaWRkZW5fY29sb3InICYmIHIucGFyYW1zLmNvbG9yKVxuICAgICAgICAubWFwKChyKSA9PiByLnBhcmFtcy5jb2xvcilcbiAgICApO1xuICAgIGlmIChwYXJzZWQucGFyYW1zLmNvbG9yICYmIGJhbm5lZENvbG9ycy5oYXMocGFyc2VkLnBhcmFtcy5jb2xvcikpIHtcbiAgICAgIHJldHVybiB7IHZhbGlkOiBmYWxzZSwgcmVhc29uOiAnXHU1NDBDXHUzMDU4XHU4MjcyXHUzMDZFXHU1RThBXHU3OTgxXHU2QjYyXHUzMEVCXHUzMEZDXHUzMEVCXHUzMDRDXHU2NUUyXHUzMDZCXHU1QjU4XHU1NzI4XHUzMDU3XHUzMDdFXHUzMDU5XHUzMDAyJyB9O1xuICAgIH1cbiAgICBpZiAoYmFubmVkQ29sb3JzLnNpemUgPj0gMykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdcdTdENDRcdTMwN0ZcdTU0MDhcdTMwOEZcdTMwNUJcdTVCRTlcdTY3RkJcdTUzNzRcdTRFMEJcdUZGMUE0XHU4MjcyXHU0RUU1XHU0RTBBXHUzMDZFXHU1RThBXHUzMDkyXHU1NDBDXHU2NjQyXHU3OTgxXHU2QjYyXHUzMDU5XHUzMDhCXHUzMDY4XHU2NTNCXHU3NTY1XHU0RTBEXHU1M0VGXHU4MEZEXHUzMDZCXHUzMDZBXHUzMDhCXHU2MDUwXHUzMDhDXHUzMDRDXHUzMDQyXHUzMDhBXHUzMDdFXHUzMDU5XHUzMDAyJyxcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgLy8gRG9uJ3QgYWxsb3cgYm90aCBldmVuIGFuZCBvZGQgY29pbiBwYXJpdHkgc2ltdWx0YW5lb3VzbHlcbiAgaWYgKHBhcnNlZC50eXBlID09PSAnZm9yYmlkZGVuX2NvaW5fcGFyaXR5Jykge1xuICAgIGNvbnN0IGhhc09wcG9zaXRlID0gZXhpc3RpbmdSdWxlcy5zb21lKFxuICAgICAgKHIpID0+IHIudHlwZSA9PT0gJ2ZvcmJpZGRlbl9jb2luX3Bhcml0eScgJiYgci5wYXJhbXMucGFyaXR5ICE9PSBwYXJzZWQhLnBhcmFtcy5wYXJpdHlcbiAgICApO1xuICAgIGlmIChoYXNPcHBvc2l0ZSkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdcdTdENDRcdTMwN0ZcdTU0MDhcdTMwOEZcdTMwNUJcdTVCRTlcdTY3RkJcdTUzNzRcdTRFMEJcdUZGMUFcdTUwNzZcdTY1NzBcdTMwRkJcdTU5NDdcdTY1NzBcdTMwNkVcdTRFMjFcdTY1QjlcdTMwOTJcdTc5ODFcdTZCNjJcdTMwNTlcdTMwOEJcdTMwNjhcdTMwQjNcdTMwQTRcdTMwRjNcdTUzRDZcdTVGOTdcdTMwNENcdTRFMERcdTUzRUZcdTgwRkRcdTMwNkJcdTMwNkFcdTMwOEFcdTMwN0VcdTMwNTlcdTMwMDInLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHZhbGlkOiB0cnVlLFxuICAgIHJ1bGU6IHBhcnNlZCxcbiAgICBub3JtYWxpemVkU3VtbWFyeSxcbiAgfTtcbn1cblxuZXhwb3J0IGNvbnN0IFBSRVNFVF9SVUxFX1BPT0w6IEFycmF5PE9taXQ8U3RydWN0dXJlZFJ1bGUsICdpZCcgfCAnYXV0aG9yTmFtZSc+PiA9IFtcbiAge1xuICAgIG9yaWdpbmFsVGV4dDogJ1x1OEQ2NFx1MzA0NFx1NUU4QVx1MzA5Mlx1OEUwRlx1MzA5M1x1MzA2N1x1MzA2Rlx1MzA0NFx1MzA1MVx1MzA2QVx1MzA0NCcsXG4gICAgdHlwZTogJ2ZvcmJpZGRlbl9jb2xvcicsXG4gICAgcGFyYW1zOiB7IGNvbG9yOiAncmVkJyB9LFxuICB9LFxuICB7XG4gICAgb3JpZ2luYWxUZXh0OiAnM1x1NTZERVx1OTAyM1x1N0Q5QVx1MzA2N1x1MzBCOFx1MzBFM1x1MzBGM1x1MzBEN1x1MzA1N1x1MzA2Nlx1MzA2Rlx1MzA0NFx1MzA1MVx1MzA2QVx1MzA0NCcsXG4gICAgdHlwZTogJ21heF9jb25zZWN1dGl2ZV9qdW1wcycsXG4gICAgcGFyYW1zOiB7IGNvdW50OiAzIH0sXG4gIH0sXG4gIHtcbiAgICBvcmlnaW5hbFRleHQ6ICdcdTdBN0FcdTRFMkRcdTMwNjdcdTY1QjlcdTU0MTFcdThFRTJcdTYzREJcdTMwNTdcdTMwNjZcdTMwNkZcdTMwNDRcdTMwNTFcdTMwNkFcdTMwNDQnLFxuICAgIHR5cGU6ICdub19haXJfZGlyZWN0aW9uX2NoYW5nZScsXG4gICAgcGFyYW1zOiB7fSxcbiAgfSxcbiAge1xuICAgIG9yaWdpbmFsVGV4dDogJ1x1NEVENlx1MzA2RVx1MzBEN1x1MzBFQ1x1MzBBNFx1MzBFNFx1MzBGQ1x1MzA5Mlx1OEZGRFx1MzA0NFx1OEQ4QVx1MzA1N1x1MzA2Nlx1MzA2Rlx1MzA0NFx1MzA1MVx1MzA2QVx1MzA0NCcsXG4gICAgdHlwZTogJ25vX292ZXJ0YWtlJyxcbiAgICBwYXJhbXM6IHt9LFxuICB9LFxuICB7XG4gICAgb3JpZ2luYWxUZXh0OiAnNVx1NzlEMlx1NEVFNVx1NEUwQVx1NTQwQ1x1MzA1OFx1NTgzNFx1NjI0MFx1MzA2Qlx1MzA0NFx1MzA2Nlx1MzA2Rlx1MzA0NFx1MzA1MVx1MzA2QVx1MzA0NCcsXG4gICAgdHlwZTogJ21heF9pZGxlX3NlY29uZHMnLFxuICAgIHBhcmFtczogeyBzZWNvbmRzOiA1IH0sXG4gIH0sXG4gIHtcbiAgICBvcmlnaW5hbFRleHQ6ICdcdTlFQzRcdTgyNzJcdTMwNDRcdTVFOEFcdTMwNkVcdTRFMEFcdTMwNjdcdTMwQzBcdTMwQzNcdTMwQjdcdTMwRTVcdTMwNTdcdTMwNjZcdTMwNkZcdTMwNDRcdTMwNTFcdTMwNkFcdTMwNDQnLFxuICAgIHR5cGU6ICdub19kYXNoX29uX2NvbG9yJyxcbiAgICBwYXJhbXM6IHsgY29sb3I6ICd5ZWxsb3cnIH0sXG4gIH0sXG4gIHtcbiAgICBvcmlnaW5hbFRleHQ6ICdcdTMwQjNcdTMwQTRcdTMwRjNcdTMwOTJcdTUwNzZcdTY1NzBcdTY3OUFcdTYyNDBcdTYzMDFcdTMwNTdcdTMwNjZcdTMwNkZcdTMwNDRcdTMwNTFcdTMwNkFcdTMwNDRcdUZGMDgwXHU2NzlBXHUzMDkyXHU5NjY0XHUzMDRGXHVGRjA5JyxcbiAgICB0eXBlOiAnZm9yYmlkZGVuX2NvaW5fcGFyaXR5JyxcbiAgICBwYXJhbXM6IHsgcGFyaXR5OiAnZXZlbicgfSxcbiAgfSxcbiAge1xuICAgIG9yaWdpbmFsVGV4dDogJ1x1NEVENlx1MzA2RVx1MzBEN1x1MzBFQ1x1MzBBNFx1MzBFNFx1MzBGQ1x1MzA2RVx1OTgyRFx1NEUwQVx1MzA5Mlx1OTAxQVx1OTA0RVx1MzA1N1x1MzA2Nlx1MzA2Rlx1MzA0NFx1MzA1MVx1MzA2QVx1MzA0NCcsXG4gICAgdHlwZTogJ25vX3Bhc3NfYWJvdmVfcGxheWVyJyxcbiAgICBwYXJhbXM6IHt9LFxuICB9LFxuICB7XG4gICAgb3JpZ2luYWxUZXh0OiAnXHU5NzUyXHUzMDQ0XHU1RThBXHUzMDRCXHUzMDg5XHU4RDY0XHUzMDQ0XHU1RThBXHUzMDZCXHU3NkY0XHU2M0E1XHU3OUZCXHU1MkQ1XHUzMDU3XHUzMDY2XHUzMDZGXHUzMDQ0XHUzMDUxXHUzMDZBXHUzMDQ0JyxcbiAgICB0eXBlOiAnZm9yYmlkZGVuX2NvbG9yX3RyYW5zaXRpb24nLFxuICAgIHBhcmFtczogeyBmcm9tQ29sb3I6ICdibHVlJywgdG9Db2xvcjogJ3JlZCcgfSxcbiAgfSxcbiAge1xuICAgIG9yaWdpbmFsVGV4dDogJ1x1MzBCOFx1MzBFM1x1MzBGM1x1MzBEN1x1MzA1N1x1MzA2Nlx1MzA0Qlx1MzA4OTJcdTc5RDJcdTRFRTVcdTUxODVcdTMwNkJcdTMwQzBcdTMwQzNcdTMwQjdcdTMwRTVcdTMwNTdcdTMwNjZcdTMwNkZcdTMwNDRcdTMwNTFcdTMwNkFcdTMwNDQnLFxuICAgIHR5cGU6ICdub19kYXNoX2FmdGVyX2p1bXAnLFxuICAgIHBhcmFtczogeyBzZWNvbmRzOiAyIH0sXG4gIH0sXG4gIHtcbiAgICBvcmlnaW5hbFRleHQ6ICdcdTdEMkJcdTMwNkVcdTVFOEFcdTMwOTJcdThFMEZcdTMwOTNcdTMwNjdcdTMwNkZcdTMwNDRcdTMwNTFcdTMwNkFcdTMwNDQnLFxuICAgIHR5cGU6ICdmb3JiaWRkZW5fY29sb3InLFxuICAgIHBhcmFtczogeyBjb2xvcjogJ3B1cnBsZScgfSxcbiAgfSxcbiAge1xuICAgIG9yaWdpbmFsVGV4dDogJ1x1NThDMVx1MzBBRFx1MzBDM1x1MzBBRlx1MzA5Mlx1MzA1N1x1MzA2Nlx1MzA2Rlx1MzA0NFx1MzA1MVx1MzA2QVx1MzA0NCcsXG4gICAgdHlwZTogJ25vX3dhbGxfa2ljaycsXG4gICAgcGFyYW1zOiB7fSxcbiAgfSxcbiAge1xuICAgIG9yaWdpbmFsVGV4dDogJ1x1MzBFRlx1MzBGQ1x1MzBEN1x1MzBERFx1MzBGQ1x1MzBCRlx1MzBFQlx1MzA5Mlx1NEY3Rlx1MzA2M1x1MzA2Nlx1MzA2Rlx1MzA0NFx1MzA1MVx1MzA2QVx1MzA0NCcsXG4gICAgdHlwZTogJ25vX3dhcnAnLFxuICAgIHBhcmFtczoge30sXG4gIH0sXG4gIHtcbiAgICBvcmlnaW5hbFRleHQ6ICdcdTZDMzdcdTMwNkVcdTVFOEFcdTMwNkVcdTRFMEFcdTMwNjdcdTMwQzBcdTMwQzNcdTMwQjdcdTMwRTVcdTMwNTdcdTMwNjZcdTMwNkZcdTMwNDRcdTMwNTFcdTMwNkFcdTMwNDQnLFxuICAgIHR5cGU6ICdub19pY2VfZGFzaCcsXG4gICAgcGFyYW1zOiB7fSxcbiAgfSxcbiAge1xuICAgIG9yaWdpbmFsVGV4dDogJ1x1N0REMVx1MzA2RVx1NUU4QVx1MzA2RVx1NEUwQVx1MzA2N1x1MzA1N1x1MzA4M1x1MzA0Q1x1MzA5M1x1MzA2N1x1MzA2Rlx1MzA0NFx1MzA1MVx1MzA2QVx1MzA0NCcsXG4gICAgdHlwZTogJ25vX2Nyb3VjaF9vbl9jb2xvcicsXG4gICAgcGFyYW1zOiB7IGNvbG9yOiAnZ3JlZW4nIH0sXG4gIH0sXG4gIHtcbiAgICBvcmlnaW5hbFRleHQ6ICdcdTdBN0FcdTRFMkRcdTMwQzBcdTMwQzNcdTMwQjdcdTMwRTVcdTMwOTJcdTMwNTdcdTMwNjZcdTMwNkZcdTMwNDRcdTMwNTFcdTMwNkFcdTMwNDQnLFxuICAgIHR5cGU6ICdub19kYXNoX2luX2FpcicsXG4gICAgcGFyYW1zOiB7fSxcbiAgfSxcbl07XG5cbi8qKlxuICogR2VuZXJhdGVzIGEgYmFsYW5jZWQsIHNvbHZhYmxlIDEwLXJ1bGUgc2V0ICh1c2VkIGJ5IEFJIENIQUxMRU5HRSBvciBxdWljay1maWxsKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlQmFsYW5jZWRSdWxlU2V0KFxuICBhdXRob3JOYW1lID0gJ0FJIFx1MzBERVx1MzBCOVx1MzBCRlx1MzBGQycsXG4gIHNlZWQgPSBEYXRlLm5vdygpXG4pOiBTdHJ1Y3R1cmVkUnVsZVtdIHtcbiAgY29uc3QgcG9vbCA9IFsuLi5QUkVTRVRfUlVMRV9QT09MXTtcbiAgbGV0IHMgPSBzZWVkICUgMjE0NzQ4MzY0NztcbiAgY29uc3QgcmFuZCA9ICgpID0+IHtcbiAgICBzID0gKHMgKiAxNjgwNykgJSAyMTQ3NDgzNjQ3O1xuICAgIHJldHVybiAocyAtIDEpIC8gMjE0NzQ4MzY0NjtcbiAgfTtcbiAgZm9yIChsZXQgaSA9IHBvb2wubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKHJhbmQoKSAqIChpICsgMSkpO1xuICAgIFtwb29sW2ldLCBwb29sW2pdXSA9IFtwb29sW2pdLCBwb29sW2ldXTtcbiAgfVxuXG4gIGNvbnN0IGNob3NlbjogU3RydWN0dXJlZFJ1bGVbXSA9IFtdO1xuICBsZXQgZm9yYmlkZGVuQ29sb3JDb3VudCA9IDA7XG5cbiAgZm9yIChjb25zdCBpdGVtIG9mIHBvb2wpIHtcbiAgICBpZiAoY2hvc2VuLmxlbmd0aCA+PSAxMCkgYnJlYWs7XG4gICAgaWYgKGl0ZW0udHlwZSA9PT0gJ2ZvcmJpZGRlbl9jb2xvcicpIHtcbiAgICAgIGlmIChmb3JiaWRkZW5Db2xvckNvdW50ID49IDIpIGNvbnRpbnVlO1xuICAgICAgZm9yYmlkZGVuQ29sb3JDb3VudCsrO1xuICAgIH1cbiAgICBjaG9zZW4ucHVzaCh7XG4gICAgICBpZDogY2hvc2VuLmxlbmd0aCArIDEsXG4gICAgICBhdXRob3JOYW1lLFxuICAgICAgLi4uaXRlbSxcbiAgICB9KTtcbiAgfVxuXG4gIHJldHVybiBjaG9zZW47XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBGbG9vckNvbG9yLFxuICBHYW1lTW9kZSxcbiAgUGFydHlQYXJ0UGxhY2VtZW50LFxuICBQbGF5ZXJJbnB1dFN0YXRlLFxuICBQbGF5ZXJTaW1TdGF0ZSxcbiAgU3RhZ2VJZCxcbiAgU3RydWN0dXJlZFJ1bGUsXG4gIFZpb2xhdGlvbkV2ZW50LFxuICBXb3JsZFNuYXBzaG90LFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQge1xuICBjcmVhdGVMb2JieUJsdWVwcmludCxcbiAgY3JlYXRlU3RhZ2VCbHVlcHJpbnQsXG4gIFN0YWdlQmx1ZXByaW50LFxuICBXT1JMRF9IRUlHSFQsXG4gIFdPUkxEX1dJRFRILFxufSBmcm9tICcuL3N0YWdlRGF0YSc7XG5pbXBvcnQgeyBldmFsdWF0ZVJ1bGVzRm9yUGxheWVyLCBSdWxlQWN0aW9uQ29udGV4dCB9IGZyb20gJy4vcnVsZUVuZ2luZSc7XG5pbXBvcnQgeyBnZW5lcmF0ZUJhbGFuY2VkUnVsZVNldCB9IGZyb20gJy4vcnVsZVBhcnNlcic7XG5cbmNvbnN0IEdSQVZJVFkgPSAxNTIwO1xuY29uc3QgRkFMTF9HUkFWSVRZX01VTFQgPSAxLjI0O1xuY29uc3QgTU9WRV9TUEVFRCA9IDI5NTtcbmNvbnN0IERBU0hfU1BFRUQgPSA1OTA7XG5jb25zdCBKVU1QX1ZFTCA9IC02MDU7XG5jb25zdCBXQUxMX0tJQ0tfVlggPSAzNjU7XG5jb25zdCBXQUxMX0tJQ0tfVlkgPSAtNTYwO1xuY29uc3QgTEFEREVSX1NQRUVEID0gMjM1O1xuY29uc3QgUExBWUVSX1cgPSAzNDtcbmNvbnN0IFBMQVlFUl9IID0gNTQ7XG5jb25zdCBDUk9VQ0hfSCA9IDM0O1xuY29uc3QgTUFUQ0hfRFVSQVRJT05fU0VDID0gMzAwOyAvLyA1IG1pbnV0ZXNcbmNvbnN0IEdSQUNFX0RVUkFUSU9OID0gMS4zNTsgLy8gUHJldmVudHMgaW5maW5pdGUgdmlvbGF0aW9uIGxvb3BzIGFmdGVyIHJlc3Bhd25cblxuZXhwb3J0IGNvbnN0IFBMQVlFUl9DT0xPUlMgPSBbXG4gIDB4ZmZmZmZmLCAvLyBQMSBOYXR1cmFsIFNoaWJhIE9yYW5nZSAodW4tdGludGVkKVxuICAweDYwYTVmYSwgLy8gUDIgU2t5IFB1cFxuICAweGY0NzJiNiwgLy8gUDMgUGVhY2ggUHVwXG4gIDB4NGFkZTgwLCAvLyBQNCBNaW50IFB1cFxuICAweGMwODRmYywgLy8gUDUgQmVycnkgUHVwXG4gIDB4ZmFjYzE1LCAvLyBQNiBTdW5ueSBQdXBcbiAgMHhmYjcxODUsIC8vIFA3IENvcmFsIFB1cFxuICAweDJkZDRiZiwgLy8gUDggQXF1YSBQdXBcbl07XG5cbmNvbnN0IEJPVF9OQU1FUyA9IFsnXHUzMEREXHUzMEYzXHUzMEJGJywgJ1x1MzBCM1x1MzBFRCcsICdcdTMwRTJcdTMwRTInLCAnXHUzMEJGXHUzMERFJywgJ1x1MzBBRlx1MzBFRCcsICdcdTMwRERcdTMwQzEnLCAnXHUzMENGXHUzMENBJ107XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltQ2FsbGJhY2tzIHtcbiAgb25WaW9sYXRpb24/OiAoZXY6IFZpb2xhdGlvbkV2ZW50KSA9PiB2b2lkO1xuICBvbkNoZWNrcG9pbnQ/OiAocGxheWVySWQ6IHN0cmluZywgY3BJZDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkNvaW4/OiAocGxheWVySWQ6IHN0cmluZywgY29pbklkOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQm91bmNlPzogKHBsYXllcklkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uV2FycD86IChwbGF5ZXJJZDogc3RyaW5nKSA9PiB2b2lkO1xuICBvbkdvYWw/OiAocGxheWVySWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25KdW1wPzogKHBsYXllcklkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uRGFzaD86IChwbGF5ZXJJZDogc3RyaW5nKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNpbXVsYXRpb24ge1xuICBwdWJsaWMgc3RhZ2U6IFN0YWdlQmx1ZXByaW50O1xuICBwdWJsaWMgc3RhZ2VJZDogU3RhZ2VJZCA9ICdza3lfYXRobGV0aWMnO1xuICBwdWJsaWMgbW9kZTogR2FtZU1vZGUgPSAnQ0xBU1NJQyc7XG4gIHB1YmxpYyBwaGFzZTogJ2xvYmJ5JyB8ICdydWxlX2VkaXRvcicgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ2xvYmJ5JztcbiAgcHVibGljIHJvb21Db2RlID0gJ1BPUDAxJztcbiAgcHVibGljIGlzT25saW5lID0gZmFsc2U7XG4gIHB1YmxpYyBpc1B1YmxpYyA9IHRydWU7XG4gIHB1YmxpYyBjcHVFbmFibGVkID0gdHJ1ZTtcbiAgcHVibGljIGhvc3RJZCA9ICcnO1xuICBwdWJsaWMgcnVsZU1ha2VySWQgPSAnJztcbiAgcHVibGljIHJ1bGVQcm9ncmVzc0NvdW50ID0gMDtcbiAgcHVibGljIHJlYWR5UGxheWVySWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHB1YmxpYyBwYXJ0eVBsYWNlbWVudHM6IFBhcnR5UGFydFBsYWNlbWVudFtdID0gW107XG5cbiAgcHVibGljIHRpY2sgPSAwO1xuICBwdWJsaWMgc2ltVGltZSA9IDA7XG4gIHB1YmxpYyB0aW1lUmVtYWluaW5nID0gTUFUQ0hfRFVSQVRJT05fU0VDO1xuICBwdWJsaWMgcGxheWVyczogUGxheWVyU2ltU3RhdGVbXSA9IFtdO1xuICBwdWJsaWMgcnVsZXM6IFN0cnVjdHVyZWRSdWxlW10gPSBbXTtcbiAgcHVibGljIHJlY2VudFZpb2xhdGlvbnM6IFZpb2xhdGlvbkV2ZW50W10gPSBbXTtcbiAgcHVibGljIHJ1bGVWaW9sYXRpb25Db3VudHM6IFJlY29yZDxudW1iZXIsIG51bWJlcj4gPSB7fTtcbiAgcHJpdmF0ZSB2aW9sYXRpb25TZXEgPSAxO1xuICBwcml2YXRlIGlucHV0cyA9IG5ldyBNYXA8c3RyaW5nLCBQbGF5ZXJJbnB1dFN0YXRlPigpO1xuICBwcml2YXRlIGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzID0ge30pIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnN0YWdlID0gY3JlYXRlTG9iYnlCbHVlcHJpbnQoKTtcbiAgICB0aGlzLnJ1bGVzID0gZ2VuZXJhdGVCYWxhbmNlZFJ1bGVTZXQoJ1x1MzBFQlx1MzBGQ1x1MzBFQlx1MzBFMVx1MzBGQ1x1MzBBQlx1MzBGQycpO1xuICAgIHRoaXMucnVsZVByb2dyZXNzQ291bnQgPSAwO1xuICAgIHRoaXMucmVzZXRWaW9sYXRpb25Db3VudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRWaW9sYXRpb25Db3VudHMoKTogdm9pZCB7XG4gICAgdGhpcy5ydWxlVmlvbGF0aW9uQ291bnRzID0ge307XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gMTA7IGkrKykge1xuICAgICAgdGhpcy5ydWxlVmlvbGF0aW9uQ291bnRzW2ldID0gMDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgYWRkUGxheWVyKGlkOiBzdHJpbmcsIG5hbWU6IHN0cmluZywgaXNCb3QgPSBmYWxzZSwgaXNTcGVjdGF0b3IgPSBmYWxzZSk6IFBsYXllclNpbVN0YXRlIHtcbiAgICBjb25zdCBleGlzdGluZyA9IHRoaXMucGxheWVycy5maW5kKChwKSA9PiBwLmlkID09PSBpZCk7XG4gICAgaWYgKGV4aXN0aW5nKSB7XG4gICAgICBleGlzdGluZy5uYW1lID0gbmFtZTtcbiAgICAgIGV4aXN0aW5nLmlzU3BlY3RhdG9yID0gaXNTcGVjdGF0b3I7XG4gICAgICByZXR1cm4gZXhpc3Rpbmc7XG4gICAgfVxuICAgIGlmICh0aGlzLnBsYXllcnMubGVuZ3RoID49IDgpIHtcbiAgICAgIC8vIFJlbW92ZSBhIGJvdCB0byBtYWtlIHJvb20gZm9yIGEgaHVtYW4gcGxheWVyXG4gICAgICBjb25zdCBib3RJZHggPSB0aGlzLnBsYXllcnMuZmluZEluZGV4KChwKSA9PiBwLmlzQm90KTtcbiAgICAgIGlmIChib3RJZHggIT09IC0xICYmICFpc0JvdCkge1xuICAgICAgICB0aGlzLnBsYXllcnMuc3BsaWNlKGJvdElkeCwgMSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghaXNCb3QgJiYgIXRoaXMuaG9zdElkKSB7XG4gICAgICB0aGlzLmhvc3RJZCA9IGlkO1xuICAgICAgdGhpcy5ydWxlTWFrZXJJZCA9IGlkO1xuICAgIH1cbiAgICBjb25zdCBpZHggPSB0aGlzLnBsYXllcnMubGVuZ3RoICUgUExBWUVSX0NPTE9SUy5sZW5ndGg7XG4gICAgY29uc3Qgc3Bhd24gPSB0aGlzLnN0YWdlLnN0YXJ0U3Bhd247XG4gICAgY29uc3Qgb2Zmc2V0WCA9IChpZHggJSA0KSAqIDU4O1xuICAgIGNvbnN0IHA6IFBsYXllclNpbVN0YXRlID0ge1xuICAgICAgaWQsXG4gICAgICBuYW1lLFxuICAgICAgaXNCb3QsXG4gICAgICBpc1NwZWN0YXRvcixcbiAgICAgIGNvbG9ySGV4OiBQTEFZRVJfQ09MT1JTW2lkeF0sXG4gICAgICB4OiBzcGF3bi54ICsgb2Zmc2V0WCxcbiAgICAgIHk6IHNwYXduLnksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgdzogUExBWUVSX1csXG4gICAgICBoOiBQTEFZRVJfSCxcbiAgICAgIGZhY2luZzogMSxcbiAgICAgIG9uR3JvdW5kOiBmYWxzZSxcbiAgICAgIG9uV2FsbDogMCxcbiAgICAgIG9uTGFkZGVyOiBmYWxzZSxcbiAgICAgIG9uSWNlOiBmYWxzZSxcbiAgICAgIGNyb3VjaGluZzogZmFsc2UsXG4gICAgICBkYXNoaW5nOiBmYWxzZSxcbiAgICAgIGRhc2hUaW1lcjogMCxcbiAgICAgIGRhc2hDb29sZG93bjogMCxcbiAgICAgIGNveW90ZVRpbWVyOiAwLFxuICAgICAganVtcEJ1ZmZlclRpbWVyOiAwLFxuICAgICAgd2FsbEtpY2tMb2NrVGltZXI6IDAsXG4gICAgICBncmFjZVRpbWVyOiBHUkFDRV9EVVJBVElPTixcbiAgICAgIHJlc3Bhd25GbGFzaFRpbWVyOiAwLFxuICAgICAgY2hlY2twb2ludElkOiAwLFxuICAgICAgY2hlY2twb2ludFg6IHNwYXduLnggKyBvZmZzZXRYLFxuICAgICAgY2hlY2twb2ludFk6IHNwYXduLnksXG4gICAgICBjb2luczogMCxcbiAgICAgIGNvbGxlY3RlZENvaW5JZHM6IFtdLFxuICAgICAgdmlvbGF0aW9uczogMCxcbiAgICAgIGVsaW1pbmF0ZWQ6IGZhbHNlLFxuICAgICAgZmluaXNoZWQ6IGZhbHNlLFxuICAgICAgZmluaXNoVGltZTogbnVsbCxcbiAgICAgIGN1cnJlbnRGbG9vckNvbG9yOiAnbmV1dHJhbCcsXG4gICAgICBsYXN0Tm9uTmV1dHJhbENvbG9yOiAnbmV1dHJhbCcsXG4gICAgICBjb25zZWN1dGl2ZUp1bXBzOiAwLFxuICAgICAgYWlySW5pdGlhbERpcjogMCxcbiAgICAgIGlkbGVUaW1lOiAwLFxuICAgICAgdGltZVNpbmNlSnVtcDogOTksXG4gICAgICB3YXJwQ29vbGRvd246IDAsXG4gICAgICBib3RSb3V0ZTogaWR4ICUgMyxcbiAgICAgIGJvdEp1bXBUaW1lcjogMC40ICsgaWR4ICogMC4yNSxcbiAgICAgIGJvdFBhdXNlVGltZXI6IDAsXG4gICAgfTtcbiAgICB0aGlzLnBsYXllcnMucHVzaChwKTtcbiAgICBpZiAoaXNCb3QpIHtcbiAgICAgIHRoaXMucmVhZHlQbGF5ZXJJZHMuYWRkKGlkKTtcbiAgICB9XG4gICAgcmV0dXJuIHA7XG4gIH1cblxuICBwdWJsaWMgcmVtb3ZlUGxheWVyKGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXllcnMgPSB0aGlzLnBsYXllcnMuZmlsdGVyKChwKSA9PiBwLmlkICE9PSBpZCk7XG4gICAgdGhpcy5pbnB1dHMuZGVsZXRlKGlkKTtcbiAgICB0aGlzLnJlYWR5UGxheWVySWRzLmRlbGV0ZShpZCk7XG4gICAgaWYgKHRoaXMuaG9zdElkID09PSBpZCkge1xuICAgICAgY29uc3QgbmV4dEh1bWFuID0gdGhpcy5wbGF5ZXJzLmZpbmQoKHApID0+ICFwLmlzQm90KTtcbiAgICAgIHRoaXMuaG9zdElkID0gbmV4dEh1bWFuPy5pZCA/PyAnJztcbiAgICAgIGlmICh0aGlzLnJ1bGVNYWtlcklkID09PSBpZCkge1xuICAgICAgICB0aGlzLnJ1bGVNYWtlcklkID0gdGhpcy5ob3N0SWQ7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGZpbGxCb3RzKHRhcmdldFRvdGFsID0gNCk6IHZvaWQge1xuICAgIHRoaXMucGxheWVycyA9IHRoaXMucGxheWVycy5maWx0ZXIoKHApID0+ICFwLmlzQm90KTtcbiAgICBpZiAoIXRoaXMuY3B1RW5hYmxlZCkgcmV0dXJuO1xuICAgIGxldCBib3RJZHggPSAwO1xuICAgIGNvbnN0IGNhcHBlZCA9IE1hdGgubWluKDgsIHRhcmdldFRvdGFsKTtcbiAgICB3aGlsZSAodGhpcy5wbGF5ZXJzLmxlbmd0aCA8IGNhcHBlZCAmJiBib3RJZHggPCBCT1RfTkFNRVMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmFkZFBsYXllcihgYm90XyR7Ym90SWR4ICsgMX1gLCBCT1RfTkFNRVNbYm90SWR4XSwgdHJ1ZSwgZmFsc2UpO1xuICAgICAgYm90SWR4Kys7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZVJvb21TZXR0aW5ncyhvcHRzOiB7XG4gICAgc3RhZ2VJZD86IFN0YWdlSWQ7XG4gICAgaXNQdWJsaWM/OiBib29sZWFuO1xuICAgIGNwdUVuYWJsZWQ/OiBib29sZWFuO1xuICAgIG1vZGU/OiBHYW1lTW9kZTtcbiAgfSk6IHZvaWQge1xuICAgIGlmIChvcHRzLnN0YWdlSWQpIHRoaXMuc3RhZ2VJZCA9IG9wdHMuc3RhZ2VJZDtcbiAgICBpZiAodHlwZW9mIG9wdHMuaXNQdWJsaWMgPT09ICdib29sZWFuJykgdGhpcy5pc1B1YmxpYyA9IG9wdHMuaXNQdWJsaWM7XG4gICAgaWYgKHR5cGVvZiBvcHRzLmNwdUVuYWJsZWQgPT09ICdib29sZWFuJykge1xuICAgICAgdGhpcy5jcHVFbmFibGVkID0gb3B0cy5jcHVFbmFibGVkO1xuICAgICAgdGhpcy5maWxsQm90cyg0KTtcbiAgICB9XG4gICAgaWYgKG9wdHMubW9kZSkgdGhpcy5tb2RlID0gb3B0cy5tb2RlO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVJlYWR5KHBsYXllcklkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yZWFkeVBsYXllcklkcy5oYXMocGxheWVySWQpKSB7XG4gICAgICB0aGlzLnJlYWR5UGxheWVySWRzLmRlbGV0ZShwbGF5ZXJJZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVhZHlQbGF5ZXJJZHMuYWRkKHBsYXllcklkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0UnVsZVByb2dyZXNzKGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJ1bGVQcm9ncmVzc0NvdW50ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAsIE1hdGgucm91bmQoY291bnQpKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0UnVsZXMocnVsZXM6IFN0cnVjdHVyZWRSdWxlW10pOiB2b2lkIHtcbiAgICB0aGlzLnJ1bGVzID0gcnVsZXMuc2xpY2UoMCwgMTApLm1hcCgociwgaSkgPT4gKHsgLi4uciwgaWQ6IGkgKyAxIH0pKTtcbiAgICB0aGlzLnJ1bGVQcm9ncmVzc0NvdW50ID0gdGhpcy5ydWxlcy5sZW5ndGg7XG4gIH1cblxuICBwdWJsaWMgcmV0dXJuVG9Mb2JieSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YWdlID0gY3JlYXRlTG9iYnlCbHVlcHJpbnQoKTtcbiAgICB0aGlzLnBoYXNlID0gJ2xvYmJ5JztcbiAgICB0aGlzLnJlY2VudFZpb2xhdGlvbnMgPSBbXTtcbiAgICBjb25zdCBzcGF3biA9IHRoaXMuc3RhZ2Uuc3RhcnRTcGF3bjtcbiAgICB0aGlzLnBsYXllcnMuZm9yRWFjaCgocCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvZmZzZXRYID0gKGlkeCAlIDQpICogNjU7XG4gICAgICBwLnggPSBzcGF3bi54ICsgb2Zmc2V0WDtcbiAgICAgIHAueSA9IHNwYXduLnk7XG4gICAgICBwLnZ4ID0gMDtcbiAgICAgIHAudnkgPSAwO1xuICAgICAgcC5oID0gUExBWUVSX0g7XG4gICAgICBwLmZhY2luZyA9IDE7XG4gICAgICBwLmlzU3BlY3RhdG9yID0gZmFsc2U7XG4gICAgICBwLmVsaW1pbmF0ZWQgPSBmYWxzZTtcbiAgICAgIHAuZmluaXNoZWQgPSBmYWxzZTtcbiAgICAgIHAuZmluaXNoVGltZSA9IG51bGw7XG4gICAgICBwLnZpb2xhdGlvbnMgPSAwO1xuICAgICAgcC5jb2lucyA9IDA7XG4gICAgICBwLmNvbGxlY3RlZENvaW5JZHMgPSBbXTtcbiAgICAgIHAuY2hlY2twb2ludElkID0gMDtcbiAgICAgIHAuY2hlY2twb2ludFggPSBzcGF3bi54ICsgb2Zmc2V0WDtcbiAgICAgIHAuY2hlY2twb2ludFkgPSBzcGF3bi55O1xuICAgICAgcC5ncmFjZVRpbWVyID0gR1JBQ0VfRFVSQVRJT047XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRNYXRjaChcbiAgICBtb2RlOiBHYW1lTW9kZSxcbiAgICBjdXN0b21SdWxlcz86IFN0cnVjdHVyZWRSdWxlW10sXG4gICAgc3RhZ2VJZD86IFN0YWdlSWQsXG4gICAgcGFydHlQbGFjZW1lbnRzPzogUGFydHlQYXJ0UGxhY2VtZW50W11cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlID0gbW9kZTtcbiAgICBpZiAoc3RhZ2VJZCkgdGhpcy5zdGFnZUlkID0gc3RhZ2VJZDtcbiAgICB0aGlzLnBhcnR5UGxhY2VtZW50cyA9IHBhcnR5UGxhY2VtZW50cyA/IFsuLi5wYXJ0eVBsYWNlbWVudHNdIDogW107XG4gICAgdGhpcy5zdGFnZSA9IGNyZWF0ZVN0YWdlQmx1ZXByaW50KHRoaXMuc3RhZ2VJZCwgdGhpcy5wYXJ0eVBsYWNlbWVudHMpO1xuICAgIHRoaXMudGljayA9IDA7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBNQVRDSF9EVVJBVElPTl9TRUM7XG4gICAgdGhpcy5yZWNlbnRWaW9sYXRpb25zID0gW107XG4gICAgdGhpcy5yZXNldFZpb2xhdGlvbkNvdW50cygpO1xuXG4gICAgaWYgKGN1c3RvbVJ1bGVzICYmIGN1c3RvbVJ1bGVzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuc2V0UnVsZXMoY3VzdG9tUnVsZXMpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5ydWxlcy5sZW5ndGggPCAxMCkge1xuICAgICAgdGhpcy5zZXRSdWxlcyhnZW5lcmF0ZUJhbGFuY2VkUnVsZVNldCgnXHUzMEVCXHUzMEZDXHUzMEVCXHUzMEUxXHUzMEZDXHUzMEFCXHUzMEZDJykpO1xuICAgIH1cblxuICAgIGNvbnN0IHNwYXduID0gdGhpcy5zdGFnZS5zdGFydFNwYXduO1xuICAgIHRoaXMucGxheWVycy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9mZnNldFggPSAoaWR4ICUgNCkgKiAzMjtcbiAgICAgIHAueCA9IHNwYXduLnggKyBvZmZzZXRYO1xuICAgICAgcC55ID0gc3Bhd24ueTtcbiAgICAgIHAudnggPSAwO1xuICAgICAgcC52eSA9IDA7XG4gICAgICBwLmggPSBQTEFZRVJfSDtcbiAgICAgIHAuZmFjaW5nID0gMTtcbiAgICAgIHAub25Hcm91bmQgPSBmYWxzZTtcbiAgICAgIHAub25XYWxsID0gMDtcbiAgICAgIHAub25MYWRkZXIgPSBmYWxzZTtcbiAgICAgIHAub25JY2UgPSBmYWxzZTtcbiAgICAgIHAuY3JvdWNoaW5nID0gZmFsc2U7XG4gICAgICBwLmRhc2hpbmcgPSBmYWxzZTtcbiAgICAgIHAuZGFzaFRpbWVyID0gMDtcbiAgICAgIHAuZGFzaENvb2xkb3duID0gMDtcbiAgICAgIHAuY295b3RlVGltZXIgPSAwO1xuICAgICAgcC5qdW1wQnVmZmVyVGltZXIgPSAwO1xuICAgICAgcC53YWxsS2lja0xvY2tUaW1lciA9IDA7XG4gICAgICBwLmdyYWNlVGltZXIgPSBHUkFDRV9EVVJBVElPTjtcbiAgICAgIHAucmVzcGF3bkZsYXNoVGltZXIgPSAwO1xuICAgICAgcC5jaGVja3BvaW50SWQgPSAwO1xuICAgICAgcC5jaGVja3BvaW50WCA9IHNwYXduLnggKyBvZmZzZXRYO1xuICAgICAgcC5jaGVja3BvaW50WSA9IHNwYXduLnk7XG4gICAgICBwLmNvaW5zID0gMDtcbiAgICAgIHAuY29sbGVjdGVkQ29pbklkcyA9IFtdO1xuICAgICAgcC52aW9sYXRpb25zID0gMDtcbiAgICAgIHAuZWxpbWluYXRlZCA9IGZhbHNlO1xuICAgICAgcC5maW5pc2hlZCA9IGZhbHNlO1xuICAgICAgcC5maW5pc2hUaW1lID0gbnVsbDtcbiAgICAgIHAuY3VycmVudEZsb29yQ29sb3IgPSAnbmV1dHJhbCc7XG4gICAgICBwLmxhc3ROb25OZXV0cmFsQ29sb3IgPSAnbmV1dHJhbCc7XG4gICAgICBwLmNvbnNlY3V0aXZlSnVtcHMgPSAwO1xuICAgICAgcC5haXJJbml0aWFsRGlyID0gMDtcbiAgICAgIHAuaWRsZVRpbWUgPSAwO1xuICAgICAgcC50aW1lU2luY2VKdW1wID0gOTk7XG4gICAgICBwLndhcnBDb29sZG93biA9IDA7XG4gICAgfSk7XG5cbiAgICB0aGlzLnBoYXNlID0gJ3BsYXlpbmcnO1xuICB9XG5cbiAgcHVibGljIHNldElucHV0KHBsYXllcklkOiBzdHJpbmcsIGlucHV0OiBQbGF5ZXJJbnB1dFN0YXRlKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dHMuc2V0KHBsYXllcklkLCB7IC4uLmlucHV0IH0pO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgICB0aGlzLnRpY2srKztcbiAgICB0aGlzLnNpbVRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgdGhpcy51cGRhdGVTdGFnZUdpbW1pY2tzKGNsYW1wZWREdCk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLnRpbWVSZW1haW5pbmcgLSBjbGFtcGVkRHQpO1xuICAgICAgaWYgKHRoaXMudGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnZ2FtZW92ZXInO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgcHJldlhNYXAgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsYXllcnMpIHtcbiAgICAgIHByZXZYTWFwLnNldChwLmlkLCBwLngpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsYXllcnMpIHtcbiAgICAgIGlmIChwLmlzU3BlY3RhdG9yIHx8IHAuZWxpbWluYXRlZCB8fCBwLmZpbmlzaGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGlucHV0ID0gcC5pc0JvdCA/IHRoaXMuY29tcHV0ZUJvdElucHV0KHAsIGNsYW1wZWREdCkgOiB0aGlzLmdldFBsYXllcklucHV0KHAuaWQpO1xuICAgICAgdGhpcy5zdGVwUGxheWVyKHAsIGlucHV0LCBjbGFtcGVkRHQsIHByZXZYTWFwKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGlucCBvZiB0aGlzLmlucHV0cy52YWx1ZXMoKSkge1xuICAgICAgaW5wLmp1bXBKdXN0UHJlc3NlZCA9IGZhbHNlO1xuICAgICAgaW5wLmRhc2hKdXN0UHJlc3NlZCA9IGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IG5vdyA9IHRoaXMuc2ltVGltZTtcbiAgICB0aGlzLnJlY2VudFZpb2xhdGlvbnMgPSB0aGlzLnJlY2VudFZpb2xhdGlvbnMuZmlsdGVyKCh2KSA9PiBub3cgLSB2LnRpbWVzdGFtcCA8IDQuMCk7XG5cbiAgICAvLyBDaGVjayBtYXRjaCBlbmQgY29uZGl0aW9uc1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IGNoYWxsZW5nZXJzID0gdGhpcy5wbGF5ZXJzLmZpbHRlcigocCkgPT4gIXAuaXNTcGVjdGF0b3IpO1xuICAgICAgaWYgKGNoYWxsZW5nZXJzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3QgZmluaXNoZWRDb3VudCA9IGNoYWxsZW5nZXJzLmZpbHRlcigocCkgPT4gcC5maW5pc2hlZCkubGVuZ3RoO1xuICAgICAgICBjb25zdCBhbGl2ZUNvdW50ID0gY2hhbGxlbmdlcnMuZmlsdGVyKChwKSA9PiAhcC5lbGltaW5hdGVkKS5sZW5ndGg7XG5cbiAgICAgICAgaWYgKFxuICAgICAgICAgIHRoaXMubW9kZSA9PT0gJ0NMQVNTSUMnIHx8XG4gICAgICAgICAgdGhpcy5tb2RlID09PSAnQUlfQ0hBTExFTkdFJyB8fFxuICAgICAgICAgIHRoaXMubW9kZSA9PT0gJ0NIQU9TJyB8fFxuICAgICAgICAgIHRoaXMubW9kZSA9PT0gJ1JVTEVfTUFTVEVSJ1xuICAgICAgICApIHtcbiAgICAgICAgICBjb25zdCBodW1hbkNoYWxsZW5nZXJzID0gY2hhbGxlbmdlcnMuZmlsdGVyKChwKSA9PiAhcC5pc0JvdCk7XG4gICAgICAgICAgY29uc3QgYWxsSHVtYW5zRG9uZSA9XG4gICAgICAgICAgICBodW1hbkNoYWxsZW5nZXJzLmxlbmd0aCA+IDAgJiYgaHVtYW5DaGFsbGVuZ2Vycy5ldmVyeSgocCkgPT4gcC5maW5pc2hlZCB8fCBwLmVsaW1pbmF0ZWQpO1xuICAgICAgICAgIGlmIChhbGxIdW1hbnNEb25lIHx8IGZpbmlzaGVkQ291bnQgPT09IGNoYWxsZW5nZXJzLmxlbmd0aCkge1xuICAgICAgICAgICAgdGhpcy5waGFzZSA9ICdnYW1lb3Zlcic7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ1NVUlZJVkFMJykge1xuICAgICAgICAgIGlmIChmaW5pc2hlZENvdW50ID4gMCB8fCBhbGl2ZUNvdW50IDw9IDApIHtcbiAgICAgICAgICAgIHRoaXMucGhhc2UgPSAnZ2FtZW92ZXInO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLm1vZGUgPT09ICdDT09QJykge1xuICAgICAgICAgIGlmIChmaW5pc2hlZENvdW50ID09PSBjaGFsbGVuZ2Vycy5sZW5ndGgpIHtcbiAgICAgICAgICAgIHRoaXMucGhhc2UgPSAnZ2FtZW92ZXInO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0UGxheWVySW5wdXQocGxheWVySWQ6IHN0cmluZyk6IFBsYXllcklucHV0U3RhdGUge1xuICAgIHJldHVybiAoXG4gICAgICB0aGlzLmlucHV0cy5nZXQocGxheWVySWQpID8/IHtcbiAgICAgICAgbGVmdDogZmFsc2UsXG4gICAgICAgIHJpZ2h0OiBmYWxzZSxcbiAgICAgICAgdXA6IGZhbHNlLFxuICAgICAgICBkb3duOiBmYWxzZSxcbiAgICAgICAganVtcDogZmFsc2UsXG4gICAgICAgIGp1bXBKdXN0UHJlc3NlZDogZmFsc2UsXG4gICAgICAgIGRhc2g6IGZhbHNlLFxuICAgICAgICBkYXNoSnVzdFByZXNzZWQ6IGZhbHNlLFxuICAgICAgICBjcm91Y2g6IGZhbHNlLFxuICAgICAgfVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVN0YWdlR2ltbWlja3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIDEuIFBsYXRmb3Jtc1xuICAgIGZvciAoY29uc3QgcGxhdCBvZiB0aGlzLnN0YWdlLnBsYXRmb3Jtcykge1xuICAgICAgcGxhdC5wcmV2WCA9IHBsYXQuY3Vyclg7XG4gICAgICBwbGF0LnByZXZZID0gcGxhdC5jdXJyWTtcblxuICAgICAgaWYgKHBsYXQua2luZCA9PT0gJ21vdmluZycpIHtcbiAgICAgICAgY29uc3QgcGhhc2UgPSAocGxhdC5waGFzZSA/PyAwKSArIHRoaXMuc2ltVGltZSAqIChwbGF0Lm1vdmVTcGVlZCA/PyAxLjQpO1xuICAgICAgICBjb25zdCBvZmZzZXQgPSBNYXRoLnNpbihwaGFzZSkgKiAocGxhdC5tb3ZlUmFuZ2UgPz8gNzApO1xuICAgICAgICBpZiAocGxhdC5tb3ZlQXhpcyA9PT0gJ3knKSB7XG4gICAgICAgICAgcGxhdC5jdXJyWSA9IHBsYXQueSArIG9mZnNldDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBwbGF0LmN1cnJYID0gcGxhdC54ICsgb2Zmc2V0O1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHBsYXQua2luZCA9PT0gJ2Rpc2FwcGVhcmluZycpIHtcbiAgICAgICAgY29uc3QgY3ljbGUgPSAodGhpcy5zaW1UaW1lICsgKHBsYXQucGhhc2UgPz8gMCkpICUgNC4yO1xuICAgICAgICBwbGF0LmFjdGl2ZSA9IGN5Y2xlIDwgMi43NTtcbiAgICAgIH0gZWxzZSBpZiAocGxhdC5raW5kID09PSAncm90YXRpbmcnKSB7XG4gICAgICAgIHBsYXQuYW5nbGUgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAocGxhdC5tb3ZlU3BlZWQgPz8gMS40KSkgKiAwLjM0O1xuICAgICAgfSBlbHNlIGlmIChwbGF0LmtpbmQgPT09ICdmYWxsaW5nJykge1xuICAgICAgICBpZiAocGxhdC5mYWxsU3RhdGUgPT09ICdzaGFraW5nJykge1xuICAgICAgICAgIHBsYXQuZmFsbFRpbWVyID0gKHBsYXQuZmFsbFRpbWVyID8/IDApICsgZHQ7XG4gICAgICAgICAgaWYgKHBsYXQuZmFsbFRpbWVyID49IDAuNTIpIHtcbiAgICAgICAgICAgIHBsYXQuZmFsbFN0YXRlID0gJ2ZhbGxlbic7XG4gICAgICAgICAgICBwbGF0LmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgICAgcGxhdC5mYWxsVGltZXIgPSAwO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChwbGF0LmZhbGxTdGF0ZSA9PT0gJ2ZhbGxlbicpIHtcbiAgICAgICAgICBwbGF0LmZhbGxUaW1lciA9IChwbGF0LmZhbGxUaW1lciA/PyAwKSArIGR0O1xuICAgICAgICAgIGlmIChwbGF0LmZhbGxUaW1lciA+PSAyLjgpIHtcbiAgICAgICAgICAgIHBsYXQuZmFsbFN0YXRlID0gJ2lkbGUnO1xuICAgICAgICAgICAgcGxhdC5hY3RpdmUgPSB0cnVlO1xuICAgICAgICAgICAgcGxhdC5mYWxsVGltZXIgPSAwO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFNwaW5uaW5nIFNhd3NcbiAgICBmb3IgKGNvbnN0IHNhdyBvZiB0aGlzLnN0YWdlLnNhd3MpIHtcbiAgICAgIHNhdy5hbmdsZSArPSBkdCAqIDcuNTtcbiAgICAgIGlmIChzYXcubW92ZVJhbmdlICYmIHNhdy5tb3ZlU3BlZWQpIHtcbiAgICAgICAgY29uc3Qgb2Zmc2V0ID0gTWF0aC5zaW4oKHNhdy5waGFzZSA/PyAwKSArIHRoaXMuc2ltVGltZSAqIHNhdy5tb3ZlU3BlZWQpICogc2F3Lm1vdmVSYW5nZTtcbiAgICAgICAgaWYgKHNhdy5tb3ZlQXhpcyA9PT0gJ3knKSB7XG4gICAgICAgICAgc2F3LmN1cnJYID0gc2F3Lng7XG4gICAgICAgICAgc2F3LmN1cnJZID0gc2F3LnkgKyBvZmZzZXQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2F3LmN1cnJYID0gc2F3LnggKyBvZmZzZXQ7XG4gICAgICAgICAgc2F3LmN1cnJZID0gc2F3Lnk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNhdy5jdXJyWCA9IHNhdy54O1xuICAgICAgICBzYXcuY3VyclkgPSBzYXcueTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBTd2l0Y2hlcyAmIERvb3JzXG4gICAgZm9yIChjb25zdCBzdyBvZiB0aGlzLnN0YWdlLnN3aXRjaGVzKSB7XG4gICAgICBsZXQgaXNQcmVzc2VkID0gZmFsc2U7XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wbGF5ZXJzKSB7XG4gICAgICAgIGlmIChwLmlzU3BlY3RhdG9yIHx8IHAuZWxpbWluYXRlZCkgY29udGludWU7XG4gICAgICAgIGlmIChcbiAgICAgICAgICBwLnggKyBwLncgLyAyID4gc3cueCAmJlxuICAgICAgICAgIHAueCAtIHAudyAvIDIgPCBzdy54ICsgc3cudyAmJlxuICAgICAgICAgIHAueSA+PSBzdy55IC0gNiAmJlxuICAgICAgICAgIHAueSA8PSBzdy55ICsgc3cuaCArIDEyXG4gICAgICAgICkge1xuICAgICAgICAgIGlzUHJlc3NlZCA9IHRydWU7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICghaXNQcmVzc2VkKSB7XG4gICAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnN0YWdlLmNyYXRlcykge1xuICAgICAgICAgIGlmIChcbiAgICAgICAgICAgIGMueCArIGMudyA+IHN3LnggJiZcbiAgICAgICAgICAgIGMueCA8IHN3LnggKyBzdy53ICYmXG4gICAgICAgICAgICBjLnkgKyBjLmggPj0gc3cueSAtIDQgJiZcbiAgICAgICAgICAgIGMueSA8PSBzdy55ICsgc3cuaCArIDEwXG4gICAgICAgICAgKSB7XG4gICAgICAgICAgICBpc1ByZXNzZWQgPSB0cnVlO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBzdy5wcmVzc2VkID0gaXNQcmVzc2VkO1xuICAgICAgZm9yIChjb25zdCBwbGF0IG9mIHRoaXMuc3RhZ2UucGxhdGZvcm1zKSB7XG4gICAgICAgIGlmIChwbGF0LmtpbmQgPT09ICdkb29yJyAmJiBwbGF0LmRvb3JJZCA9PT0gc3cuZG9vcklkKSB7XG4gICAgICAgICAgcGxhdC5hY3RpdmUgPSAhc3cucHJlc3NlZDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFB1c2hhYmxlIENyYXRlc1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnN0YWdlLmNyYXRlcykge1xuICAgICAgYy52eSArPSBHUkFWSVRZICogZHQ7XG4gICAgICBjLnZ4ICo9IDAuODQ7XG4gICAgICBjLnggKz0gYy52eCAqIGR0O1xuICAgICAgYy55ICs9IGMudnkgKiBkdDtcbiAgICAgIGMueCA9IE1hdGgubWF4KDEwLCBNYXRoLm1pbihXT1JMRF9XSURUSCAtIGMudyAtIDEwLCBjLngpKTtcbiAgICAgIGZvciAoY29uc3QgcGxhdCBvZiB0aGlzLnN0YWdlLnBsYXRmb3Jtcykge1xuICAgICAgICBpZiAoIXBsYXQuYWN0aXZlIHx8IHBsYXQua2luZCA9PT0gJ29uZV93YXlfd2FsbCcgfHwgcGxhdC5raW5kID09PSAnZG9vcicpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoXG4gICAgICAgICAgYy54ICsgYy53ID4gcGxhdC5jdXJyWCAmJlxuICAgICAgICAgIGMueCA8IHBsYXQuY3VyclggKyBwbGF0LncgJiZcbiAgICAgICAgICBjLnkgKyBjLmggPj0gcGxhdC5jdXJyWSAmJlxuICAgICAgICAgIGMueSArIGMuaCAtIGMudnkgKiBkdCA8PSBwbGF0LmN1cnJZICsgMTRcbiAgICAgICAgKSB7XG4gICAgICAgICAgYy55ID0gcGxhdC5jdXJyWSAtIGMuaDtcbiAgICAgICAgICBjLnZ5ID0gMDtcbiAgICAgICAgICBpZiAocGxhdC5raW5kID09PSAnY29udmV5b3InKSB7XG4gICAgICAgICAgICBjLnggKz0gKHBsYXQuY29udmV5b3JTcGVlZCA/PyAxMjApICogZHQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoYy55ID4gV09STERfSEVJR0hUICsgODApIHtcbiAgICAgICAgYy54ID0gYy5zcGF3blg7XG4gICAgICAgIGMueSA9IGMuc3Bhd25ZO1xuICAgICAgICBjLnZ4ID0gMDtcbiAgICAgICAgYy52eSA9IDA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gTGFzZXJzXG4gICAgZm9yIChjb25zdCBsIG9mIHRoaXMuc3RhZ2UubGFzZXJzKSB7XG4gICAgICBjb25zdCB0ID0gKHRoaXMuc2ltVGltZSArIGwucGhhc2UpICUgbC5wZXJpb2Q7XG4gICAgICBsLmFjdGl2ZSA9IHQgPCBsLm9uRHVyYXRpb247XG4gICAgICBsLndhcm5pbmcgPSAhbC5hY3RpdmUgJiYgdCA+IGwucGVyaW9kIC0gMC42NTtcbiAgICB9XG5cbiAgICAvLyA2LiBUcmFtcG9saW5lIGJvdW5jZSBhbmltYXRpb24gZGVjYXlcbiAgICBmb3IgKGNvbnN0IHRyIG9mIHRoaXMuc3RhZ2UudHJhbXBvbGluZXMpIHtcbiAgICAgIGlmICh0ci5ib3VuY2VBbmltID4gMCkge1xuICAgICAgICB0ci5ib3VuY2VBbmltID0gTWF0aC5tYXgoMCwgdHIuYm91bmNlQW5pbSAtIGR0ICogNC41KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBQbGF5ZXIoXG4gICAgcDogUGxheWVyU2ltU3RhdGUsXG4gICAgaW5wOiBQbGF5ZXJJbnB1dFN0YXRlLFxuICAgIGR0OiBudW1iZXIsXG4gICAgcHJldlhNYXA6IE1hcDxzdHJpbmcsIG51bWJlcj5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3R4OiBSdWxlQWN0aW9uQ29udGV4dCA9IHt9O1xuXG4gICAgcC5ncmFjZVRpbWVyID0gTWF0aC5tYXgoMCwgcC5ncmFjZVRpbWVyIC0gZHQpO1xuICAgIHAucmVzcGF3bkZsYXNoVGltZXIgPSBNYXRoLm1heCgwLCBwLnJlc3Bhd25GbGFzaFRpbWVyIC0gZHQpO1xuICAgIHAuZGFzaENvb2xkb3duID0gTWF0aC5tYXgoMCwgcC5kYXNoQ29vbGRvd24gLSBkdCk7XG4gICAgcC53YWxsS2lja0xvY2tUaW1lciA9IE1hdGgubWF4KDAsIHAud2FsbEtpY2tMb2NrVGltZXIgLSBkdCk7XG4gICAgcC53YXJwQ29vbGRvd24gPSBNYXRoLm1heCgwLCBwLndhcnBDb29sZG93biAtIGR0KTtcbiAgICBwLnRpbWVTaW5jZUp1bXAgKz0gZHQ7XG5cbiAgICBpZiAoaW5wLmp1bXBKdXN0UHJlc3NlZCkge1xuICAgICAgcC5qdW1wQnVmZmVyVGltZXIgPSAwLjE1O1xuICAgIH0gZWxzZSB7XG4gICAgICBwLmp1bXBCdWZmZXJUaW1lciA9IE1hdGgubWF4KDAsIHAuanVtcEJ1ZmZlclRpbWVyIC0gZHQpO1xuICAgIH1cblxuICAgIC8vIExhZGRlciBkZXRlY3Rpb25cbiAgICBjb25zdCBvdmVybGFwcGluZ0xhZGRlciA9IHRoaXMuc3RhZ2UubGFkZGVycy5maW5kKFxuICAgICAgKGwpID0+XG4gICAgICAgIHAueCA+IGwueCAtIDYgJiZcbiAgICAgICAgcC54IDwgbC54ICsgbC53ICsgNiAmJlxuICAgICAgICBwLnkgPiBsLnkgKyA0ICYmXG4gICAgICAgIHAueSAtIHAuaCA8IGwueSArIGwuaFxuICAgICk7XG5cbiAgICBpZiAob3ZlcmxhcHBpbmdMYWRkZXIgJiYgKGlucC51cCB8fCAoaW5wLmRvd24gJiYgIXAub25Hcm91bmQpKSkge1xuICAgICAgcC5vbkxhZGRlciA9IHRydWU7XG4gICAgICBwLmRhc2hpbmcgPSBmYWxzZTtcbiAgICB9IGVsc2UgaWYgKCFvdmVybGFwcGluZ0xhZGRlcikge1xuICAgICAgcC5vbkxhZGRlciA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIENyb3VjaFxuICAgIHAuY3JvdWNoaW5nID0gcC5vbkdyb3VuZCAmJiBpbnAuY3JvdWNoICYmICFwLm9uTGFkZGVyO1xuICAgIHAuaCA9IHAuY3JvdWNoaW5nID8gQ1JPVUNIX0ggOiBQTEFZRVJfSDtcblxuICAgIC8vIEhvcml6b250YWwgaW5wdXRcbiAgICBjb25zdCBtb3ZlRGlyID0gKGlucC5yaWdodCA/IDEgOiAwKSAtIChpbnAubGVmdCA/IDEgOiAwKTtcbiAgICBpZiAobW92ZURpciAhPT0gMCAmJiBwLndhbGxLaWNrTG9ja1RpbWVyIDw9IDApIHtcbiAgICAgIGNvbnN0IHByZXZGYWNpbmcgPSBwLmZhY2luZztcbiAgICAgIHAuZmFjaW5nID0gbW92ZURpciA+IDAgPyAxIDogLTE7XG4gICAgICBpZiAoIXAub25Hcm91bmQgJiYgIXAub25MYWRkZXIpIHtcbiAgICAgICAgaWYgKHAuYWlySW5pdGlhbERpciA9PT0gMCkge1xuICAgICAgICAgIHAuYWlySW5pdGlhbERpciA9IHAuZmFjaW5nO1xuICAgICAgICB9IGVsc2UgaWYgKHAuYWlySW5pdGlhbERpciAhPT0gcC5mYWNpbmcgJiYgcHJldkZhY2luZyAhPT0gcC5mYWNpbmcpIHtcbiAgICAgICAgICBjdHguanVzdENoYW5nZWRBaXJEaXIgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRGFzaCB0cmlnZ2VyXG4gICAgaWYgKGlucC5kYXNoSnVzdFByZXNzZWQgJiYgcC5kYXNoQ29vbGRvd24gPD0gMCAmJiAhcC5vbkxhZGRlcikge1xuICAgICAgcC5kYXNoaW5nID0gdHJ1ZTtcbiAgICAgIHAuZGFzaFRpbWVyID0gMC4xNjtcbiAgICAgIHAuZGFzaENvb2xkb3duID0gMC40NDtcbiAgICAgIHAudnggPSBwLmZhY2luZyAqIERBU0hfU1BFRUQ7XG4gICAgICBwLnZ5ID0gTWF0aC5taW4ocC52eSwgMCk7XG4gICAgICBjdHguanVzdERhc2hlZCA9IHRydWU7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkRhc2g/LihwLmlkKTtcbiAgICB9XG5cbiAgICBpZiAocC5kYXNoaW5nKSB7XG4gICAgICBwLmRhc2hUaW1lciAtPSBkdDtcbiAgICAgIGlmIChwLmRhc2hUaW1lciA8PSAwKSB7XG4gICAgICAgIHAuZGFzaGluZyA9IGZhbHNlO1xuICAgICAgICBwLnZ4ICo9IDAuNjg7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTW92ZW1lbnQgJiBHcmF2aXR5XG4gICAgaWYgKHAub25MYWRkZXIpIHtcbiAgICAgIHAudnggPSBtb3ZlRGlyICogTU9WRV9TUEVFRCAqIDAuNjU7XG4gICAgICBwLnZ5ID0gKChpbnAuZG93biA/IDEgOiAwKSAtIChpbnAudXAgPyAxIDogMCkpICogTEFEREVSX1NQRUVEO1xuICAgICAgaWYgKHAuanVtcEJ1ZmZlclRpbWVyID4gMCkge1xuICAgICAgICBwLm9uTGFkZGVyID0gZmFsc2U7XG4gICAgICAgIHAudnkgPSBKVU1QX1ZFTCAqIDAuOTtcbiAgICAgICAgcC5qdW1wQnVmZmVyVGltZXIgPSAwO1xuICAgICAgICBwLnRpbWVTaW5jZUp1bXAgPSAwO1xuICAgICAgICBwLmNvbnNlY3V0aXZlSnVtcHMrKztcbiAgICAgICAgY3R4Lmp1c3RKdW1wZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkp1bXA/LihwLmlkKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKCFwLmRhc2hpbmcpIHtcbiAgICAgIGlmIChwLndhbGxLaWNrTG9ja1RpbWVyIDw9IDApIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0VnggPSBwLmNyb3VjaGluZyA/IG1vdmVEaXIgKiBNT1ZFX1NQRUVEICogMC40MiA6IG1vdmVEaXIgKiBNT1ZFX1NQRUVEO1xuICAgICAgICBjb25zdCBhY2NlbCA9IHAub25JY2UgPyAzLjUgOiBwLm9uR3JvdW5kID8gMjQgOiAxNTtcbiAgICAgICAgcC52eCArPSAodGFyZ2V0VnggLSBwLnZ4KSAqIE1hdGgubWluKDEsIGFjY2VsICogZHQpO1xuICAgICAgfVxuXG4gICAgICAvLyBWYXJpYWJsZSBqdW1wIGhlaWdodCAoc2hvcnQgaG9wIHdoZW4gcmVsZWFzaW5nIGp1bXAgZWFybHkhKVxuICAgICAgaWYgKCFpbnAuanVtcCAmJiBwLnZ5IDwgLTIyMCkge1xuICAgICAgICBwLnZ5ICo9IDAuNzg7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGdyYXYgPSBwLnZ5ID4gMCA/IEdSQVZJVFkgKiBGQUxMX0dSQVZJVFlfTVVMVCA6IEdSQVZJVFk7XG4gICAgICBwLnZ5ICs9IGdyYXYgKiBkdDtcblxuICAgICAgaWYgKHAub25XYWxsICE9PSAwICYmIHAudnkgPiAxMzApIHtcbiAgICAgICAgcC52eSA9IDEzMDsgLy8gQ3Jpc3Agd2FsbCBzbGlkZVxuICAgICAgfVxuICAgICAgaWYgKHAudnkgPiA4NjApIHAudnkgPSA4NjA7XG4gICAgfVxuXG4gICAgLy8gQ295b3RlIHRpbWVyXG4gICAgaWYgKHAub25Hcm91bmQpIHtcbiAgICAgIHAuY295b3RlVGltZXIgPSAwLjEzO1xuICAgIH0gZWxzZSB7XG4gICAgICBwLmNveW90ZVRpbWVyID0gTWF0aC5tYXgoMCwgcC5jb3lvdGVUaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyBKdW1wIC8gV2FsbC1LaWNrXG4gICAgaWYgKHAuanVtcEJ1ZmZlclRpbWVyID4gMCAmJiAhcC5vbkxhZGRlcikge1xuICAgICAgaWYgKHAuY295b3RlVGltZXIgPiAwKSB7XG4gICAgICAgIHAudnkgPSBKVU1QX1ZFTDtcbiAgICAgICAgcC5vbkdyb3VuZCA9IGZhbHNlO1xuICAgICAgICBwLmNveW90ZVRpbWVyID0gMDtcbiAgICAgICAgcC5qdW1wQnVmZmVyVGltZXIgPSAwO1xuICAgICAgICBwLnRpbWVTaW5jZUp1bXAgPSAwO1xuICAgICAgICBwLmFpckluaXRpYWxEaXIgPSBtb3ZlRGlyICE9PSAwID8gKG1vdmVEaXIgPiAwID8gMSA6IC0xKSA6IDA7XG4gICAgICAgIHAuY29uc2VjdXRpdmVKdW1wcysrO1xuICAgICAgICBjdHguanVzdEp1bXBlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uSnVtcD8uKHAuaWQpO1xuICAgICAgfSBlbHNlIGlmIChwLm9uV2FsbCAhPT0gMCkge1xuICAgICAgICBwLnZ5ID0gV0FMTF9LSUNLX1ZZO1xuICAgICAgICBwLnZ4ID0gLXAub25XYWxsICogV0FMTF9LSUNLX1ZYO1xuICAgICAgICBwLmZhY2luZyA9IHAub25XYWxsID09PSAxID8gLTEgOiAxO1xuICAgICAgICBwLndhbGxLaWNrTG9ja1RpbWVyID0gMC4xMTtcbiAgICAgICAgcC5qdW1wQnVmZmVyVGltZXIgPSAwO1xuICAgICAgICBwLnRpbWVTaW5jZUp1bXAgPSAwO1xuICAgICAgICBwLmFpckluaXRpYWxEaXIgPSBwLmZhY2luZztcbiAgICAgICAgcC5jb25zZWN1dGl2ZUp1bXBzKys7XG4gICAgICAgIGN0eC5qdXN0SnVtcGVkID0gdHJ1ZTtcbiAgICAgICAgY3R4Lmp1c3RXYWxsS2lja2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25KdW1wPy4ocC5pZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSW50ZWdyYXRlIFhcbiAgICBjb25zdCBwcmV2WCA9IHAueDtcbiAgICBjb25zdCBwcmV2WSA9IHAueTtcbiAgICBjb25zdCB3YXNPbkdyb3VuZCA9IHAub25Hcm91bmQ7XG4gICAgcC54ICs9IHAudnggKiBkdDtcbiAgICBwLnggPSBNYXRoLm1heChQTEFZRVJfVyAvIDIsIE1hdGgubWluKFdPUkxEX1dJRFRIIC0gUExBWUVSX1cgLyAyLCBwLngpKTtcbiAgICBwLm9uV2FsbCA9IDA7XG5cbiAgICAvLyBIb3Jpem9udGFsIHBsYXRmb3JtL3dhbGwgY29sbGlzaW9uc1xuICAgIGZvciAoY29uc3QgcGxhdCBvZiB0aGlzLnN0YWdlLnBsYXRmb3Jtcykge1xuICAgICAgaWYgKCFwbGF0LmFjdGl2ZSkgY29udGludWU7XG4gICAgICBjb25zdCBwTGVmdCA9IHAueCAtIHAudyAvIDI7XG4gICAgICBjb25zdCBwUmlnaHQgPSBwLnggKyBwLncgLyAyO1xuICAgICAgY29uc3QgcFRvcCA9IHAueSAtIHAuaDtcbiAgICAgIGNvbnN0IHBCb3QgPSBwLnk7XG5cbiAgICAgIGlmIChwQm90ID4gcGxhdC5jdXJyWSArIDggJiYgcFRvcCA8IHBsYXQuY3VyclkgKyBwbGF0LmggLSA0KSB7XG4gICAgICAgIGlmIChwbGF0LmtpbmQgPT09ICdvbmVfd2F5X3dhbGwnKSB7XG4gICAgICAgICAgaWYgKFxuICAgICAgICAgICAgcGxhdC5vbmVXYXlEaXIgPT09IDEgJiZcbiAgICAgICAgICAgIHAudnggPCAwICYmXG4gICAgICAgICAgICBwcmV2WCAtIHAudyAvIDIgPj0gcGxhdC5jdXJyWCArIHBsYXQudyAtIDYgJiZcbiAgICAgICAgICAgIHBMZWZ0IDwgcGxhdC5jdXJyWCArIHBsYXQud1xuICAgICAgICAgICkge1xuICAgICAgICAgICAgcC54ID0gcGxhdC5jdXJyWCArIHBsYXQudyArIHAudyAvIDI7XG4gICAgICAgICAgICBwLnZ4ID0gMDtcbiAgICAgICAgICB9IGVsc2UgaWYgKFxuICAgICAgICAgICAgcGxhdC5vbmVXYXlEaXIgPT09IC0xICYmXG4gICAgICAgICAgICBwLnZ4ID4gMCAmJlxuICAgICAgICAgICAgcHJldlggKyBwLncgLyAyIDw9IHBsYXQuY3VyclggKyA2ICYmXG4gICAgICAgICAgICBwUmlnaHQgPiBwbGF0LmN1cnJYXG4gICAgICAgICAgKSB7XG4gICAgICAgICAgICBwLnggPSBwbGF0LmN1cnJYIC0gcC53IC8gMjtcbiAgICAgICAgICAgIHAudnggPSAwO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChwUmlnaHQgPiBwbGF0LmN1cnJYICYmIHBMZWZ0IDwgcGxhdC5jdXJyWCArIHBsYXQudykge1xuICAgICAgICAgIGlmIChwcmV2WCA8PSBwbGF0LmN1cnJYKSB7XG4gICAgICAgICAgICBwLnggPSBwbGF0LmN1cnJYIC0gcC53IC8gMjtcbiAgICAgICAgICAgIHAudnggPSAwO1xuICAgICAgICAgICAgaWYgKCFwLm9uR3JvdW5kKSBwLm9uV2FsbCA9IDE7XG4gICAgICAgICAgfSBlbHNlIGlmIChwcmV2WCA+PSBwbGF0LmN1cnJYICsgcGxhdC53KSB7XG4gICAgICAgICAgICBwLnggPSBwbGF0LmN1cnJYICsgcGxhdC53ICsgcC53IC8gMjtcbiAgICAgICAgICAgIHAudnggPSAwO1xuICAgICAgICAgICAgaWYgKCFwLm9uR3JvdW5kKSBwLm9uV2FsbCA9IC0xO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFB1c2hhYmxlIGNyYXRlcyBpbnRlcmFjdGlvblxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLnN0YWdlLmNyYXRlcykge1xuICAgICAgY29uc3QgcExlZnQgPSBwLnggLSBwLncgLyAyO1xuICAgICAgY29uc3QgcFJpZ2h0ID0gcC54ICsgcC53IC8gMjtcbiAgICAgIGNvbnN0IHBUb3AgPSBwLnkgLSBwLmg7XG4gICAgICBjb25zdCBwQm90ID0gcC55O1xuICAgICAgaWYgKHBSaWdodCA+IGMueCAmJiBwTGVmdCA8IGMueCArIGMudyAmJiBwQm90ID4gYy55ICsgOCAmJiBwVG9wIDwgYy55ICsgYy5oKSB7XG4gICAgICAgIGlmIChwcmV2WCA8IGMueCkge1xuICAgICAgICAgIGMudnggPSBNYXRoLm1heChjLnZ4LCAxNTApO1xuICAgICAgICAgIHAueCA9IGMueCAtIHAudyAvIDI7XG4gICAgICAgIH0gZWxzZSBpZiAocHJldlggPiBjLnggKyBjLncpIHtcbiAgICAgICAgICBjLnZ4ID0gTWF0aC5taW4oYy52eCwgLTE1MCk7XG4gICAgICAgICAgcC54ID0gYy54ICsgYy53ICsgcC53IC8gMjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEludGVncmF0ZSBZICYgcGxhdGZvcm0gbGFuZGluZ1xuICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgcC5vbkdyb3VuZCA9IGZhbHNlO1xuICAgIHAub25JY2UgPSBmYWxzZTtcbiAgICBsZXQgbGFuZGVkQ29sb3I6IEZsb29yQ29sb3IgfCBudWxsID0gbnVsbDtcblxuICAgIGZvciAoY29uc3QgcGxhdCBvZiB0aGlzLnN0YWdlLnBsYXRmb3Jtcykge1xuICAgICAgaWYgKCFwbGF0LmFjdGl2ZSB8fCBwbGF0LmtpbmQgPT09ICdvbmVfd2F5X3dhbGwnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHBMZWZ0ID0gcC54IC0gcC53IC8gMiArIDM7XG4gICAgICBjb25zdCBwUmlnaHQgPSBwLnggKyBwLncgLyAyIC0gMztcblxuICAgICAgaWYgKHBSaWdodCA+IHBsYXQuY3VyclggJiYgcExlZnQgPCBwbGF0LmN1cnJYICsgcGxhdC53KSB7XG4gICAgICAgIGNvbnN0IHN1cmZhY2VZID1cbiAgICAgICAgICBwbGF0LmtpbmQgPT09ICdyb3RhdGluZydcbiAgICAgICAgICAgID8gcGxhdC5jdXJyWSArIChwLnggLSAocGxhdC5jdXJyWCArIHBsYXQudyAvIDIpKSAqIE1hdGgudGFuKHBsYXQuYW5nbGUpXG4gICAgICAgICAgICA6IHBsYXQuY3Vyclk7XG5cbiAgICAgICAgaWYgKHAudnkgPj0gMCAmJiBwcmV2WSA8PSBzdXJmYWNlWSArIDE0ICYmIHAueSA+PSBzdXJmYWNlWSkge1xuICAgICAgICAgIHAueSA9IHN1cmZhY2VZO1xuICAgICAgICAgIHAudnkgPSAwO1xuICAgICAgICAgIHAub25Hcm91bmQgPSB0cnVlO1xuICAgICAgICAgIHAuYWlySW5pdGlhbERpciA9IDA7XG4gICAgICAgICAgcC5jdXJyZW50Rmxvb3JDb2xvciA9IHBsYXQuY29sb3I7XG4gICAgICAgICAgbGFuZGVkQ29sb3IgPSBwbGF0LmNvbG9yO1xuXG4gICAgICAgICAgaWYgKHBsYXQua2luZCA9PT0gJ21vdmluZycpIHtcbiAgICAgICAgICAgIHAueCArPSBwbGF0LmN1cnJYIC0gcGxhdC5wcmV2WDtcbiAgICAgICAgICAgIHAueSArPSBwbGF0LmN1cnJZIC0gcGxhdC5wcmV2WTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHBsYXQua2luZCA9PT0gJ2NvbnZleW9yJykge1xuICAgICAgICAgICAgcC54ICs9IChwbGF0LmNvbnZleW9yU3BlZWQgPz8gMTIwKSAqIGR0O1xuICAgICAgICAgIH0gZWxzZSBpZiAocGxhdC5raW5kID09PSAncm90YXRpbmcnKSB7XG4gICAgICAgICAgICBwLnggKz0gTWF0aC5zaW4ocGxhdC5hbmdsZSkgKiAyMTAgKiBkdDtcbiAgICAgICAgICB9IGVsc2UgaWYgKHBsYXQua2luZCA9PT0gJ2ljZScpIHtcbiAgICAgICAgICAgIHAub25JY2UgPSB0cnVlO1xuICAgICAgICAgIH0gZWxzZSBpZiAocGxhdC5raW5kID09PSAnZmFsbGluZycgJiYgcGxhdC5mYWxsU3RhdGUgPT09ICdpZGxlJykge1xuICAgICAgICAgICAgcGxhdC5mYWxsU3RhdGUgPSAnc2hha2luZyc7XG4gICAgICAgICAgICBwbGF0LmZhbGxUaW1lciA9IDA7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKFxuICAgICAgICAgIHAudnkgPCAwICYmXG4gICAgICAgICAgcHJldlkgLSBwLmggPj0gcGxhdC5jdXJyWSArIHBsYXQuaCAtIDEyICYmXG4gICAgICAgICAgcC55IC0gcC5oIDwgcGxhdC5jdXJyWSArIHBsYXQuaFxuICAgICAgICApIHtcbiAgICAgICAgICBwLnkgPSBwbGF0LmN1cnJZICsgcGxhdC5oICsgcC5oO1xuICAgICAgICAgIHAudnkgPSAwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3RhbmRpbmcgb24gcHVzaGFibGUgY3JhdGVzXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuc3RhZ2UuY3JhdGVzKSB7XG4gICAgICBpZiAoXG4gICAgICAgIHAudnkgPj0gMCAmJlxuICAgICAgICBwLnggKyBwLncgLyAyID4gYy54ICsgMiAmJlxuICAgICAgICBwLnggLSBwLncgLyAyIDwgYy54ICsgYy53IC0gMiAmJlxuICAgICAgICBwcmV2WSA8PSBjLnkgKyAxMiAmJlxuICAgICAgICBwLnkgPj0gYy55XG4gICAgICApIHtcbiAgICAgICAgcC55ID0gYy55O1xuICAgICAgICBwLnZ5ID0gMDtcbiAgICAgICAgcC5vbkdyb3VuZCA9IHRydWU7XG4gICAgICAgIHAuY3VycmVudEZsb29yQ29sb3IgPSAnbmV1dHJhbCc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHAub25Hcm91bmQgJiYgIXdhc09uR3JvdW5kICYmIGxhbmRlZENvbG9yKSB7XG4gICAgICBjdHguanVzdExhbmRlZENvbG9yID0gbGFuZGVkQ29sb3I7XG4gICAgICBjdHgucHJldmlvdXNOb25OZXV0cmFsQ29sb3IgPSBwLmxhc3ROb25OZXV0cmFsQ29sb3I7XG4gICAgICBpZiAobGFuZGVkQ29sb3IgIT09ICduZXV0cmFsJykge1xuICAgICAgICBwLmxhc3ROb25OZXV0cmFsQ29sb3IgPSBsYW5kZWRDb2xvcjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHAub25Hcm91bmQgJiYgcC50aW1lU2luY2VKdW1wID4gMC43Mikge1xuICAgICAgcC5jb25zZWN1dGl2ZUp1bXBzID0gMDtcbiAgICB9XG5cbiAgICAvLyBJZGxlIHRyYWNraW5nXG4gICAgY29uc3QgbW92ZWREaXN0ID0gTWF0aC5oeXBvdChwLnggLSBwcmV2WCwgcC55IC0gcHJldlkpO1xuICAgIGlmIChtb3ZlZERpc3QgPCAwLjcgJiYgcC5vbkdyb3VuZCkge1xuICAgICAgcC5pZGxlVGltZSArPSBkdDtcbiAgICB9IGVsc2Uge1xuICAgICAgcC5pZGxlVGltZSA9IDA7XG4gICAgfVxuXG4gICAgLy8gVHJhbXBvbGluZXNcbiAgICBmb3IgKGNvbnN0IHRyIG9mIHRoaXMuc3RhZ2UudHJhbXBvbGluZXMpIHtcbiAgICAgIGlmIChcbiAgICAgICAgcC54ICsgcC53IC8gMiA+IHRyLnggJiZcbiAgICAgICAgcC54IC0gcC53IC8gMiA8IHRyLnggKyB0ci53ICYmXG4gICAgICAgIHAueSA+PSB0ci55ICYmXG4gICAgICAgIHAueSA8PSB0ci55ICsgdHIuaCArIDEwICYmXG4gICAgICAgIHAudnkgPj0gLTQwXG4gICAgICApIHtcbiAgICAgICAgcC52eSA9IC10ci5wb3dlcjtcbiAgICAgICAgcC5vbkdyb3VuZCA9IGZhbHNlO1xuICAgICAgICB0ci5ib3VuY2VBbmltID0gMTtcbiAgICAgICAgY3R4Lmp1c3RVc2VkVHJhbXBvbGluZSA9IHRydWU7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQm91bmNlPy4ocC5pZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gV2FycCBQb3J0YWxzXG4gICAgaWYgKHAud2FycENvb2xkb3duIDw9IDApIHtcbiAgICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLnN0YWdlLndhcnBzKSB7XG4gICAgICAgIGlmIChNYXRoLmh5cG90KHAueCAtIHcueCwgcC55IC0gcC5oIC8gMiAtIHcueSkgPCAzMCkge1xuICAgICAgICAgIHAueCA9IHcudGFyZ2V0WDtcbiAgICAgICAgICBwLnkgPSB3LnRhcmdldFk7XG4gICAgICAgICAgcC52eSA9IC0xNDA7XG4gICAgICAgICAgcC53YXJwQ29vbGRvd24gPSAxLjQ7XG4gICAgICAgICAgY3R4Lmp1c3RXYXJwZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uV2FycD8uKHAuaWQpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ29pbnNcbiAgICBmb3IgKGNvbnN0IGNvaW4gb2YgdGhpcy5zdGFnZS5jb2lucykge1xuICAgICAgaWYgKHAuY29sbGVjdGVkQ29pbklkcy5pbmNsdWRlcyhjb2luLmlkKSkgY29udGludWU7XG4gICAgICBpZiAoTWF0aC5oeXBvdChwLnggLSBjb2luLngsIHAueSAtIHAuaCAvIDIgLSBjb2luLnkpIDwgY29pbi5yICsgMjApIHtcbiAgICAgICAgcC5jb2xsZWN0ZWRDb2luSWRzLnB1c2goY29pbi5pZCk7XG4gICAgICAgIHAuY29pbnMrKztcbiAgICAgICAgY3R4Lmp1c3RDb2xsZWN0ZWRDb2luID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Db2luPy4ocC5pZCwgY29pbi5pZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2twb2ludHNcbiAgICBmb3IgKGNvbnN0IGNwIG9mIHRoaXMuc3RhZ2UuY2hlY2twb2ludHMpIHtcbiAgICAgIGlmIChjcC5pZCA+IHAuY2hlY2twb2ludElkICYmIE1hdGguaHlwb3QocC54IC0gY3AueCwgcC55IC0gY3AueSkgPCA0OCkge1xuICAgICAgICBwLmNoZWNrcG9pbnRJZCA9IGNwLmlkO1xuICAgICAgICBwLmNoZWNrcG9pbnRYID0gY3AueDtcbiAgICAgICAgcC5jaGVja3BvaW50WSA9IGNwLnkgLSA0O1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkNoZWNrcG9pbnQ/LihwLmlkLCBjcC5pZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gT3ZlcnRha2UgY2hlY2tcbiAgICBjb25zdCBteVByZXZYID0gcHJldlhNYXAuZ2V0KHAuaWQpID8/IHByZXZYO1xuICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgdGhpcy5wbGF5ZXJzKSB7XG4gICAgICBpZiAob3RoZXIuaWQgPT09IHAuaWQgfHwgb3RoZXIuaXNTcGVjdGF0b3IgfHwgb3RoZXIuZWxpbWluYXRlZCB8fCBvdGhlci5maW5pc2hlZCkgY29udGludWU7XG4gICAgICBjb25zdCBvdGhlclByZXZYID0gcHJldlhNYXAuZ2V0KG90aGVyLmlkKSA/PyBvdGhlci54O1xuICAgICAgaWYgKE1hdGguYWJzKHAueSAtIG90aGVyLnkpIDwgOTUgJiYgbXlQcmV2WCA8IG90aGVyUHJldlggLSA0ICYmIHAueCA+IG90aGVyLnggKyA0KSB7XG4gICAgICAgIGN0eC5qdXN0T3ZlcnRha2VuUGxheWVyID0gdHJ1ZTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUGh5c2ljYWwgaGF6YXJkcyAocGl0ZmFsbCwgc3Bpa2VzLCBzcGlubmluZyBzYXdzLCBhY3RpdmUgbGFzZXJzKVxuICAgIGxldCBoaXRIYXphcmQgPSBwLnkgPiBXT1JMRF9IRUlHSFQgKyA0NTtcbiAgICBpZiAoIWhpdEhhemFyZCkge1xuICAgICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLnN0YWdlLnNwaWtlcykge1xuICAgICAgICBpZiAoXG4gICAgICAgICAgcC54ICsgcC53IC8gMiA+IHNwLnggKyA0ICYmXG4gICAgICAgICAgcC54IC0gcC53IC8gMiA8IHNwLnggKyBzcC53IC0gNCAmJlxuICAgICAgICAgIHAueSA+IHNwLnkgKyA0ICYmXG4gICAgICAgICAgcC55IC0gcC5oIDwgc3AueSArIHNwLmhcbiAgICAgICAgKSB7XG4gICAgICAgICAgaGl0SGF6YXJkID0gdHJ1ZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAoIWhpdEhhemFyZCkge1xuICAgICAgZm9yIChjb25zdCBzYXcgb2YgdGhpcy5zdGFnZS5zYXdzKSB7XG4gICAgICAgIGNvbnN0IGN4ID0gTWF0aC5tYXgocC54IC0gcC53IC8gMiwgTWF0aC5taW4oc2F3LmN1cnJYLCBwLnggKyBwLncgLyAyKSk7XG4gICAgICAgIGNvbnN0IGN5ID0gTWF0aC5tYXgocC55IC0gcC5oLCBNYXRoLm1pbihzYXcuY3VyclksIHAueSkpO1xuICAgICAgICBpZiAoTWF0aC5oeXBvdChzYXcuY3VyclggLSBjeCwgc2F3LmN1cnJZIC0gY3kpIDwgc2F3LnIgLSAzKSB7XG4gICAgICAgICAgaGl0SGF6YXJkID0gdHJ1ZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAoIWhpdEhhemFyZCkge1xuICAgICAgZm9yIChjb25zdCBsIG9mIHRoaXMuc3RhZ2UubGFzZXJzKSB7XG4gICAgICAgIGlmICghbC5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBtaW5YID0gTWF0aC5taW4obC54MSwgbC54MikgLSA2O1xuICAgICAgICBjb25zdCBtYXhYID0gTWF0aC5tYXgobC54MSwgbC54MikgKyA2O1xuICAgICAgICBjb25zdCBtaW5ZID0gTWF0aC5taW4obC55MSwgbC55Mik7XG4gICAgICAgIGNvbnN0IG1heFkgPSBNYXRoLm1heChsLnkxLCBsLnkyKTtcbiAgICAgICAgaWYgKFxuICAgICAgICAgIHAueCArIHAudyAvIDIgPiBtaW5YICYmXG4gICAgICAgICAgcC54IC0gcC53IC8gMiA8IG1heFggJiZcbiAgICAgICAgICBwLnkgPiBtaW5ZICYmXG4gICAgICAgICAgcC55IC0gcC5oIDwgbWF4WVxuICAgICAgICApIHtcbiAgICAgICAgICBoaXRIYXphcmQgPSB0cnVlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGhpdEhhemFyZCkge1xuICAgICAgdGhpcy5yZXNwYXduUGxheWVyKHApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vID09PSBISURERU4gUlVMRSBFVkFMVUFUSU9OIChPTkxZIGR1cmluZyBsaXZlICdwbGF5aW5nJyBwaGFzZSBcdTIwMTQgTkVWRVIgaW4gbG9iYnkhKSA9PT1cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCB2aW9sYXRlZCA9IGV2YWx1YXRlUnVsZXNGb3JQbGF5ZXIocCwgdGhpcy5wbGF5ZXJzLCB0aGlzLnJ1bGVzLCBjdHgpO1xuICAgICAgaWYgKHZpb2xhdGVkLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyVmlvbGF0aW9uKHAsIHZpb2xhdGVkKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdvYWwgY2hlY2tcbiAgICBjb25zdCBnID0gdGhpcy5zdGFnZS5nb2FsO1xuICAgIGlmIChcbiAgICAgIHRoaXMucGhhc2UgPT09ICdwbGF5aW5nJyAmJlxuICAgICAgcC54ICsgcC53IC8gMiA+IGcueCAmJlxuICAgICAgcC54IC0gcC53IC8gMiA8IGcueCArIGcudyAmJlxuICAgICAgcC55ID4gZy55ICYmXG4gICAgICBwLnkgLSBwLmggPCBnLnkgKyBnLmhcbiAgICApIHtcbiAgICAgIHAuZmluaXNoZWQgPSB0cnVlO1xuICAgICAgcC5maW5pc2hUaW1lID0gTUFUQ0hfRFVSQVRJT05fU0VDIC0gdGhpcy50aW1lUmVtYWluaW5nO1xuICAgICAgcC52eCA9IDA7XG4gICAgICBwLnZ5ID0gMDtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uR29hbD8uKHAuaWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclZpb2xhdGlvbihwOiBQbGF5ZXJTaW1TdGF0ZSwgcnVsZU51bWJlcnM6IG51bWJlcltdKTogdm9pZCB7XG4gICAgcC52aW9sYXRpb25zKys7XG4gICAgZm9yIChjb25zdCBudW0gb2YgcnVsZU51bWJlcnMpIHtcbiAgICAgIHRoaXMucnVsZVZpb2xhdGlvbkNvdW50c1tudW1dID0gKHRoaXMucnVsZVZpb2xhdGlvbkNvdW50c1tudW1dID8/IDApICsgMTtcbiAgICB9XG5cbiAgICBjb25zdCBldjogVmlvbGF0aW9uRXZlbnQgPSB7XG4gICAgICBpZDogdGhpcy52aW9sYXRpb25TZXErKyxcbiAgICAgIHBsYXllcklkOiBwLmlkLFxuICAgICAgcGxheWVyTmFtZTogcC5uYW1lLFxuICAgICAgcnVsZU51bWJlcnMsXG4gICAgICB4OiBwLngsXG4gICAgICB5OiBwLnkgLSBwLmggLyAyLFxuICAgICAgdGltZXN0YW1wOiB0aGlzLnNpbVRpbWUsXG4gICAgfTtcbiAgICB0aGlzLnJlY2VudFZpb2xhdGlvbnMucHVzaChldik7XG4gICAgdGhpcy5jYWxsYmFja3Mub25WaW9sYXRpb24/Lihldik7XG5cbiAgICBpZiAodGhpcy5tb2RlID09PSAnU1VSVklWQUwnICYmIHAudmlvbGF0aW9ucyA+PSAzKSB7XG4gICAgICBwLmVsaW1pbmF0ZWQgPSB0cnVlO1xuICAgICAgcC52eCA9IDA7XG4gICAgICBwLnZ5ID0gMDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZXNwYXduUGxheWVyKHApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzcGF3blBsYXllcihwOiBQbGF5ZXJTaW1TdGF0ZSk6IHZvaWQge1xuICAgIHAueCA9IHAuY2hlY2twb2ludFg7XG4gICAgcC55ID0gcC5jaGVja3BvaW50WTtcbiAgICBwLnZ4ID0gMDtcbiAgICBwLnZ5ID0gMDtcbiAgICBwLmRhc2hpbmcgPSBmYWxzZTtcbiAgICBwLm9uTGFkZGVyID0gZmFsc2U7XG4gICAgcC5ncmFjZVRpbWVyID0gR1JBQ0VfRFVSQVRJT047XG4gICAgcC5yZXNwYXduRmxhc2hUaW1lciA9IDAuNztcbiAgICBwLmlkbGVUaW1lID0gMDtcbiAgICBwLmNvbnNlY3V0aXZlSnVtcHMgPSAwO1xuICAgIHAuYWlySW5pdGlhbERpciA9IDA7XG4gICAgcC50aW1lU2luY2VKdW1wID0gOTk7XG4gICAgcC5jdXJyZW50Rmxvb3JDb2xvciA9ICduZXV0cmFsJztcbiAgICBwLmxhc3ROb25OZXV0cmFsQ29sb3IgPSAnbmV1dHJhbCc7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVCb3RJbnB1dChwOiBQbGF5ZXJTaW1TdGF0ZSwgZHQ6IG51bWJlcik6IFBsYXllcklucHV0U3RhdGUge1xuICAgIGNvbnN0IGlucDogUGxheWVySW5wdXRTdGF0ZSA9IHtcbiAgICAgIGxlZnQ6IGZhbHNlLFxuICAgICAgcmlnaHQ6IGZhbHNlLFxuICAgICAgdXA6IGZhbHNlLFxuICAgICAgZG93bjogZmFsc2UsXG4gICAgICBqdW1wOiBmYWxzZSxcbiAgICAgIGp1bXBKdXN0UHJlc3NlZDogZmFsc2UsXG4gICAgICBkYXNoOiBmYWxzZSxcbiAgICAgIGRhc2hKdXN0UHJlc3NlZDogZmFsc2UsXG4gICAgICBjcm91Y2g6IGZhbHNlLFxuICAgIH07XG5cbiAgICBwLmJvdEp1bXBUaW1lciAtPSBkdDtcblxuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncGxheWluZycpIHtcbiAgICAgIC8vIFBsYXlmdWwgUHJhY3RpY2UgQXJlYSByb2FtaW5nIGluIExvYmJ5IVxuICAgICAgY29uc3QgcGF0cm9sTWluID0gMzgwO1xuICAgICAgY29uc3QgcGF0cm9sTWF4ID0gMTIxMDtcbiAgICAgIGlmIChwLnggPCBwYXRyb2xNaW4pIHAuYm90Um91dGUgPSAxO1xuICAgICAgZWxzZSBpZiAocC54ID4gcGF0cm9sTWF4KSBwLmJvdFJvdXRlID0gMDtcblxuICAgICAgaWYgKHAuYm90Um91dGUgPT09IDEpIGlucC5yaWdodCA9IHRydWU7XG4gICAgICBlbHNlIGlucC5sZWZ0ID0gdHJ1ZTtcblxuICAgICAgaWYgKHAuYm90SnVtcFRpbWVyIDw9IDAgJiYgKHAub25Hcm91bmQgfHwgcC5vbldhbGwgIT09IDApKSB7XG4gICAgICAgIGlucC5qdW1wID0gdHJ1ZTtcbiAgICAgICAgaW5wLmp1bXBKdXN0UHJlc3NlZCA9IHRydWU7XG4gICAgICAgIHAuYm90SnVtcFRpbWVyID0gMC44NSArIE1hdGgucmFuZG9tKCkgKiAxLjE7XG4gICAgICB9XG4gICAgICBpZiAocC5kYXNoQ29vbGRvd24gPD0gMCAmJiBNYXRoLnJhbmRvbSgpIDwgMC4wMDgpIHtcbiAgICAgICAgaW5wLmRhc2ggPSB0cnVlO1xuICAgICAgICBpbnAuZGFzaEp1c3RQcmVzc2VkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBpbnA7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIHJhY2UgdG93YXJkIEdvYWxcbiAgICBjb25zdCB0YXJnZXRYID0gdGhpcy5zdGFnZS5nb2FsLnggKyAzMDtcbiAgICBpZiAocC54IDwgdGFyZ2V0WCAtIDEwKSBpbnAucmlnaHQgPSB0cnVlO1xuICAgIGVsc2UgaW5wLmxlZnQgPSB0cnVlO1xuXG4gICAgY29uc3QgbmVhckxhZGRlciA9IHRoaXMuc3RhZ2UubGFkZGVycy5maW5kKFxuICAgICAgKGwpID0+IE1hdGguYWJzKHAueCAtIChsLnggKyBsLncgLyAyKSkgPCAyOCAmJiBwLnkgPiBsLnkgKyAxMiAmJiBwLnkgPD0gbC55ICsgbC5oICsgMTVcbiAgICApO1xuICAgIGlmIChuZWFyTGFkZGVyICYmIChwLmJvdFJvdXRlID09PSAyIHx8IHAueCA+IDEzMTApKSB7XG4gICAgICBpbnAudXAgPSB0cnVlO1xuICAgICAgaW5wLnJpZ2h0ID0gZmFsc2U7XG4gICAgfVxuXG4gICAgaWYgKHAuYm90SnVtcFRpbWVyIDw9IDAgJiYgKHAub25Hcm91bmQgfHwgcC5vbldhbGwgIT09IDApKSB7XG4gICAgICBpbnAuanVtcCA9IHRydWU7XG4gICAgICBpbnAuanVtcEp1c3RQcmVzc2VkID0gdHJ1ZTtcbiAgICAgIHAuYm90SnVtcFRpbWVyID0gMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjY7XG4gICAgfVxuXG4gICAgaWYgKHAuZGFzaENvb2xkb3duIDw9IDAgJiYgTWF0aC5yYW5kb20oKSA8IDAuMDE1KSB7XG4gICAgICBpbnAuZGFzaCA9IHRydWU7XG4gICAgICBpbnAuZGFzaEp1c3RQcmVzc2VkID0gdHJ1ZTtcbiAgICB9XG5cbiAgICByZXR1cm4gaW5wO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KGZvclBsYXllcklkPzogc3RyaW5nKTogV29ybGRTbmFwc2hvdCB7XG4gICAgY29uc3QgY2FuU2VlUnVsZXMgPVxuICAgICAgdGhpcy5waGFzZSA9PT0gJ2dhbWVvdmVyJyB8fFxuICAgICAgKHRoaXMubW9kZSA9PT0gJ1JVTEVfTUFTVEVSJyAmJlxuICAgICAgICBCb29sZWFuKGZvclBsYXllcklkICYmIHRoaXMucGxheWVycy5maW5kKChwKSA9PiBwLmlkID09PSBmb3JQbGF5ZXJJZCk/LmlzU3BlY3RhdG9yKSk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgdGljazogdGhpcy50aWNrLFxuICAgICAgdGltZVJlbWFpbmluZzogdGhpcy50aW1lUmVtYWluaW5nLFxuICAgICAgbWF0Y2hEdXJhdGlvbjogTUFUQ0hfRFVSQVRJT05fU0VDLFxuICAgICAgbW9kZTogdGhpcy5tb2RlLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBzdGFnZUlkOiB0aGlzLnN0YWdlSWQsXG4gICAgICByb29tQ29kZTogdGhpcy5yb29tQ29kZSxcbiAgICAgIGlzT25saW5lOiB0aGlzLmlzT25saW5lLFxuICAgICAgaXNQdWJsaWM6IHRoaXMuaXNQdWJsaWMsXG4gICAgICBjcHVFbmFibGVkOiB0aGlzLmNwdUVuYWJsZWQsXG4gICAgICBob3N0SWQ6IHRoaXMuaG9zdElkLFxuICAgICAgcnVsZU1ha2VySWQ6IHRoaXMucnVsZU1ha2VySWQsXG4gICAgICBydWxlQ291bnQ6IHRoaXMucnVsZXMubGVuZ3RoLFxuICAgICAgcnVsZVByb2dyZXNzQ291bnQ6IHRoaXMucnVsZVByb2dyZXNzQ291bnQsXG4gICAgICByZWFkeVBsYXllcklkczogQXJyYXkuZnJvbSh0aGlzLnJlYWR5UGxheWVySWRzKSxcbiAgICAgIHBhcnR5UGxhY2VtZW50czogWy4uLnRoaXMucGFydHlQbGFjZW1lbnRzXSxcbiAgICAgIHBsYXllcnM6IHRoaXMucGxheWVycy5tYXAoKHApID0+ICh7XG4gICAgICAgIC4uLnAsXG4gICAgICAgIGNvbGxlY3RlZENvaW5JZHM6IFsuLi5wLmNvbGxlY3RlZENvaW5JZHNdLFxuICAgICAgfSkpLFxuICAgICAgcGxhdGZvcm1zOiB0aGlzLnN0YWdlLnBsYXRmb3Jtcy5tYXAoKHBsKSA9PiAoe1xuICAgICAgICBpZDogcGwuaWQsXG4gICAgICAgIGN1cnJYOiBwbC5jdXJyWCxcbiAgICAgICAgY3Vyclk6IHBsLmN1cnJZLFxuICAgICAgICBhbmdsZTogcGwuYW5nbGUsXG4gICAgICAgIGFjdGl2ZTogcGwuYWN0aXZlLFxuICAgICAgICBmYWxsU3RhdGU6IHBsLmZhbGxTdGF0ZSxcbiAgICAgIH0pKSxcbiAgICAgIHNhd3M6IHRoaXMuc3RhZ2Uuc2F3cy5tYXAoKHMpID0+ICh7XG4gICAgICAgIGlkOiBzLmlkLFxuICAgICAgICBjdXJyWDogcy5jdXJyWCxcbiAgICAgICAgY3Vyclk6IHMuY3VyclksXG4gICAgICAgIGFuZ2xlOiBzLmFuZ2xlLFxuICAgICAgfSkpLFxuICAgICAgbGFzZXJzOiB0aGlzLnN0YWdlLmxhc2Vycy5tYXAoKGwpID0+ICh7XG4gICAgICAgIGlkOiBsLmlkLFxuICAgICAgICBhY3RpdmU6IGwuYWN0aXZlLFxuICAgICAgICB3YXJuaW5nOiBsLndhcm5pbmcsXG4gICAgICB9KSksXG4gICAgICBzd2l0Y2hlczogdGhpcy5zdGFnZS5zd2l0Y2hlcy5tYXAoKHMpID0+ICh7XG4gICAgICAgIGlkOiBzLmlkLFxuICAgICAgICBwcmVzc2VkOiBzLnByZXNzZWQsXG4gICAgICB9KSksXG4gICAgICBjcmF0ZXM6IHRoaXMuc3RhZ2UuY3JhdGVzLm1hcCgoYykgPT4gKHtcbiAgICAgICAgaWQ6IGMuaWQsXG4gICAgICAgIHg6IGMueCxcbiAgICAgICAgeTogYy55LFxuICAgICAgfSkpLFxuICAgICAgdHJhbXBvbGluZXM6IHRoaXMuc3RhZ2UudHJhbXBvbGluZXMubWFwKCh0KSA9PiAoe1xuICAgICAgICBpZDogdC5pZCxcbiAgICAgICAgYm91bmNlQW5pbTogdC5ib3VuY2VBbmltLFxuICAgICAgfSkpLFxuICAgICAgcmVjZW50VmlvbGF0aW9uczogWy4uLnRoaXMucmVjZW50VmlvbGF0aW9uc10sXG4gICAgICBydWxlVmlvbGF0aW9uQ291bnRzOiB7IC4uLnRoaXMucnVsZVZpb2xhdGlvbkNvdW50cyB9LFxuICAgICAgcmV2ZWFsZWRSdWxlczogY2FuU2VlUnVsZXMgPyB0aGlzLnJ1bGVzLm1hcCgocikgPT4gKHsgLi4uciB9KSkgOiBudWxsLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEdhbWVNb2RlLFxuICBQbGF5ZXJJbnB1dFN0YXRlLFxuICBSdWxlVmFsaWRhdGlvblJlc3VsdCxcbiAgU3RhZ2VJZCxcbiAgU3RydWN0dXJlZFJ1bGUsXG4gIFZpb2xhdGlvbkV2ZW50LFxuICBXb3JsZFNuYXBzaG90LFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBHYW1lU2ltdWxhdGlvbiwgU2ltQ2FsbGJhY2tzIH0gZnJvbSAnLi4vc2hhcmVkL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgZ2VuZXJhdGVCYWxhbmNlZFJ1bGVTZXQsIHBhcnNlSmFwYW5lc2VSdWxlIH0gZnJvbSAnLi4vc2hhcmVkL3J1bGVQYXJzZXInO1xuXG5leHBvcnQgaW50ZXJmYWNlIE5ldEV2ZW50cyBleHRlbmRzIFNpbUNhbGxiYWNrcyB7XG4gIG9uU25hcHNob3Q/OiAoc25hcDogV29ybGRTbmFwc2hvdCkgPT4gdm9pZDtcbiAgb25Db25uZWN0aW9uQ2hhbmdlPzogKG9ubGluZTogYm9vbGVhbiwgcm9vbUNvZGU6IHN0cmluZykgPT4gdm9pZDtcbn1cblxuLyoqXG4gKiBEdWFsLW1vZGUgbXVsdGlwbGF5ZXIgJiBsb2NhbCBzaW11bGF0aW9uIGNsaWVudDpcbiAqIC0gQ29ubmVjdHMgdmlhIHdzOi93c3M6IHRvIHRoZSBOb2RlLmpzIEV4cHJlc3Mrd3Mgc2VydmVyIHdoZW4gYXZhaWxhYmxlXG4gKiAgIHdpdGggYXV0b21hdGljIHJlY29ubmVjdGlvbiwgcm9vbSBjb2RlcywgcXVpY2sgbWF0Y2gsIGFuZCBsb2JieSBzeW5jLlxuICogLSBSdW5zIHRoZSBleGFjdCBzYW1lIHNoYXJlZCBHYW1lU2ltdWxhdGlvbiBsb2NhbGx5IGluIHN0YXRpYy9vZmZsaW5lIHByZXZpZXcuXG4gKi9cbmV4cG9ydCBjbGFzcyBDbGllbnROZXQge1xuICBwdWJsaWMgbG9jYWxTaW06IEdhbWVTaW11bGF0aW9uO1xuICBwdWJsaWMgaXNPbmxpbmUgPSBmYWxzZTtcbiAgcHVibGljIGxvY2FsUGxheWVySWQgPSAnbG9jYWxfcGxheWVyJztcbiAgcHVibGljIGxvY2FsUGxheWVyTmFtZSA9ICdQMSc7XG4gIHB1YmxpYyByb29tQ29kZSA9ICdQT1AwMSc7XG4gIHB1YmxpYyBsYXRlc3RTbmFwc2hvdDogV29ybGRTbmFwc2hvdDtcbiAgcHJpdmF0ZSB3czogV2ViU29ja2V0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmVjb25uZWN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGV2ZW50czogTmV0RXZlbnRzO1xuICBwcml2YXRlIGxhc3RTZW50SW5wdXRUaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcihldmVudHM6IE5ldEV2ZW50cyA9IHt9KSB7XG4gICAgdGhpcy5ldmVudHMgPSBldmVudHM7XG4gICAgdGhpcy5sb2NhbFNpbSA9IG5ldyBHYW1lU2ltdWxhdGlvbih7XG4gICAgICBvblZpb2xhdGlvbjogKGV2KSA9PiB0aGlzLmV2ZW50cy5vblZpb2xhdGlvbj8uKGV2KSxcbiAgICAgIG9uQ2hlY2twb2ludDogKHBpZCwgY3ApID0+IHRoaXMuZXZlbnRzLm9uQ2hlY2twb2ludD8uKHBpZCwgY3ApLFxuICAgICAgb25Db2luOiAocGlkLCBjaWQpID0+IHRoaXMuZXZlbnRzLm9uQ29pbj8uKHBpZCwgY2lkKSxcbiAgICAgIG9uQm91bmNlOiAocGlkKSA9PiB0aGlzLmV2ZW50cy5vbkJvdW5jZT8uKHBpZCksXG4gICAgICBvbldhcnA6IChwaWQpID0+IHRoaXMuZXZlbnRzLm9uV2FycD8uKHBpZCksXG4gICAgICBvbkdvYWw6IChwaWQpID0+IHRoaXMuZXZlbnRzLm9uR29hbD8uKHBpZCksXG4gICAgICBvbkp1bXA6IChwaWQpID0+IHRoaXMuZXZlbnRzLm9uSnVtcD8uKHBpZCksXG4gICAgICBvbkRhc2g6IChwaWQpID0+IHRoaXMuZXZlbnRzLm9uRGFzaD8uKHBpZCksXG4gICAgfSk7XG5cbiAgICAvLyBDaGVjayBVUkwgP3Jvb209Q09ERSBmb3IgaW52aXRlIGxpbmtzXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHBhcmFtcyA9IG5ldyBVUkxTZWFyY2hQYXJhbXMod2luZG93LmxvY2F0aW9uLnNlYXJjaCk7XG4gICAgICBjb25zdCB1cmxSb29tID0gcGFyYW1zLmdldCgncm9vbScpO1xuICAgICAgaWYgKHVybFJvb20pIHtcbiAgICAgICAgdGhpcy5yb29tQ29kZSA9IHVybFJvb20udG9VcHBlckNhc2UoKS5yZXBsYWNlKC9bXkEtWjAtOV8tXS9nLCAnJykuc2xpY2UoMCwgMTApIHx8ICdQT1AwMSc7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmVcbiAgICB9XG5cbiAgICB0aGlzLmxvY2FsU2ltLnJvb21Db2RlID0gdGhpcy5yb29tQ29kZTtcbiAgICB0aGlzLmxvY2FsU2ltLmFkZFBsYXllcih0aGlzLmxvY2FsUGxheWVySWQsIHRoaXMubG9jYWxQbGF5ZXJOYW1lLCBmYWxzZSwgZmFsc2UpO1xuICAgIHRoaXMubG9jYWxTaW0uZmlsbEJvdHMoNCk7XG4gICAgdGhpcy5sYXRlc3RTbmFwc2hvdCA9IHRoaXMubG9jYWxTaW0uZ2V0U25hcHNob3QodGhpcy5sb2NhbFBsYXllcklkKTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyB0cnlDb25uZWN0T25saW5lKHJvb21Db2RlID0gdGhpcy5yb29tQ29kZSwgbmlja25hbWUgPSB0aGlzLmxvY2FsUGxheWVyTmFtZSk6IFByb21pc2U8Ym9vbGVhbj4ge1xuICAgIHRoaXMubG9jYWxQbGF5ZXJOYW1lID0gKG5pY2tuYW1lIHx8ICdQMScpLnNsaWNlKDAsIDEyKTtcbiAgICB0aGlzLnJvb21Db2RlID0gKHJvb21Db2RlIHx8ICdQT1AwMScpLnRvVXBwZXJDYXNlKCkucmVwbGFjZSgvW15BLVowLTlfLV0vZywgJycpLnNsaWNlKDAsIDEwKSB8fCAnUE9QMDEnO1xuICAgIHRoaXMubG9jYWxTaW0ucm9vbUNvZGUgPSB0aGlzLnJvb21Db2RlO1xuICAgIGNvbnN0IGxvY2FsUCA9IHRoaXMubG9jYWxTaW0ucGxheWVycy5maW5kKChwKSA9PiBwLmlkID09PSB0aGlzLmxvY2FsUGxheWVySWQpO1xuICAgIGlmIChsb2NhbFApIGxvY2FsUC5uYW1lID0gdGhpcy5sb2NhbFBsYXllck5hbWU7XG5cbiAgICBjb25zdCBoYXNCYWNrZW5kID0gQm9vbGVhbigod2luZG93IGFzIHVua25vd24gYXMgeyBfX05SX1NFUlZFUl9fPzogYm9vbGVhbiB9KS5fX05SX1NFUlZFUl9fKTtcbiAgICBpZiAoIWhhc0JhY2tlbmQpIHtcbiAgICAgIHRoaXMuaXNPbmxpbmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuZXZlbnRzLm9uQ29ubmVjdGlvbkNoYW5nZT8uKGZhbHNlLCB0aGlzLnJvb21Db2RlKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy53cyAmJiB0aGlzLndzLnJlYWR5U3RhdGUgPT09IFdlYlNvY2tldC5PUEVOKSB7XG4gICAgICB0aGlzLndzLmNsb3NlKCk7XG4gICAgfVxuICAgIHRoaXMub3BlbldlYlNvY2tldCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuV2ViU29ja2V0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLndzICYmICh0aGlzLndzLnJlYWR5U3RhdGUgPT09IFdlYlNvY2tldC5PUEVOIHx8IHRoaXMud3MucmVhZHlTdGF0ZSA9PT0gV2ViU29ja2V0LkNPTk5FQ1RJTkcpKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHByb3RvID0gd2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyA/ICd3c3M6JyA6ICd3czonO1xuICAgIGNvbnN0IHVybCA9IGAke3Byb3RvfS8vJHt3aW5kb3cubG9jYXRpb24uaG9zdH0vd3NgO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB3cyA9IG5ldyBXZWJTb2NrZXQodXJsKTtcbiAgICAgIHRoaXMud3MgPSB3cztcblxuICAgICAgd3Mub25vcGVuID0gKCkgPT4ge1xuICAgICAgICB0aGlzLmlzT25saW5lID0gdHJ1ZTtcbiAgICAgICAgd3Muc2VuZChcbiAgICAgICAgICBKU09OLnN0cmluZ2lmeSh7XG4gICAgICAgICAgICB0eXBlOiAnam9pbicsXG4gICAgICAgICAgICByb29tQ29kZTogdGhpcy5yb29tQ29kZSxcbiAgICAgICAgICAgIG5hbWU6IHRoaXMubG9jYWxQbGF5ZXJOYW1lLFxuICAgICAgICAgICAgcGxheWVySWQ6IHRoaXMubG9jYWxQbGF5ZXJJZCxcbiAgICAgICAgICB9KVxuICAgICAgICApO1xuICAgICAgICB0aGlzLmV2ZW50cy5vbkNvbm5lY3Rpb25DaGFuZ2U/Lih0cnVlLCB0aGlzLnJvb21Db2RlKTtcbiAgICAgIH07XG5cbiAgICAgIHdzLm9ubWVzc2FnZSA9IChldnQpID0+IHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICBjb25zdCBtc2cgPSBKU09OLnBhcnNlKGV2dC5kYXRhIGFzIHN0cmluZyk7XG4gICAgICAgICAgaWYgKG1zZy50eXBlID09PSAnd2VsY29tZScpIHtcbiAgICAgICAgICAgIHRoaXMubG9jYWxQbGF5ZXJJZCA9IG1zZy5wbGF5ZXJJZDtcbiAgICAgICAgICAgIHRoaXMucm9vbUNvZGUgPSBtc2cucm9vbUNvZGU7XG4gICAgICAgICAgICB0aGlzLmV2ZW50cy5vbkNvbm5lY3Rpb25DaGFuZ2U/Lih0cnVlLCB0aGlzLnJvb21Db2RlKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKG1zZy50eXBlID09PSAnc25hcHNob3QnKSB7XG4gICAgICAgICAgICB0aGlzLmxhdGVzdFNuYXBzaG90ID0gbXNnLnNuYXBzaG90IGFzIFdvcmxkU25hcHNob3Q7XG4gICAgICAgICAgICB0aGlzLmxhdGVzdFNuYXBzaG90LmlzT25saW5lID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMuZXZlbnRzLm9uU25hcHNob3Q/Lih0aGlzLmxhdGVzdFNuYXBzaG90KTtcbiAgICAgICAgICB9IGVsc2UgaWYgKG1zZy50eXBlID09PSAndmlvbGF0aW9uJykge1xuICAgICAgICAgICAgdGhpcy5ldmVudHMub25WaW9sYXRpb24/Lihtc2cuZXZlbnQgYXMgVmlvbGF0aW9uRXZlbnQpO1xuICAgICAgICAgIH0gZWxzZSBpZiAobXNnLnR5cGUgPT09ICdzZngnKSB7XG4gICAgICAgICAgICBpZiAobXNnLnNmeCA9PT0gJ2dvYWwnKSB0aGlzLmV2ZW50cy5vbkdvYWw/Lihtc2cucGxheWVySWQpO1xuICAgICAgICAgICAgaWYgKG1zZy5zZnggPT09ICdjaGVja3BvaW50JykgdGhpcy5ldmVudHMub25DaGVja3BvaW50Py4obXNnLnBsYXllcklkLCAxKTtcbiAgICAgICAgICAgIGlmIChtc2cuc2Z4ID09PSAnY29pbicpIHRoaXMuZXZlbnRzLm9uQ29pbj8uKG1zZy5wbGF5ZXJJZCwgMSk7XG4gICAgICAgICAgICBpZiAobXNnLnNmeCA9PT0gJ2JvdW5jZScpIHRoaXMuZXZlbnRzLm9uQm91bmNlPy4obXNnLnBsYXllcklkKTtcbiAgICAgICAgICAgIGlmIChtc2cuc2Z4ID09PSAnd2FycCcpIHRoaXMuZXZlbnRzLm9uV2FycD8uKG1zZy5wbGF5ZXJJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAvLyBJZ25vcmUgbWFsZm9ybWVkIHBhY2tldFxuICAgICAgICB9XG4gICAgICB9O1xuXG4gICAgICB3cy5vbmNsb3NlID0gKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5pc09ubGluZSkge1xuICAgICAgICAgIHRoaXMuaXNPbmxpbmUgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmV2ZW50cy5vbkNvbm5lY3Rpb25DaGFuZ2U/LihmYWxzZSwgdGhpcy5yb29tQ29kZSk7XG4gICAgICAgICAgaWYgKHRoaXMucmVjb25uZWN0VGltZXIgPT09IG51bGwpIHtcbiAgICAgICAgICAgIHRoaXMucmVjb25uZWN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgICAgIHRoaXMucmVjb25uZWN0VGltZXIgPSBudWxsO1xuICAgICAgICAgICAgICB0aGlzLm9wZW5XZWJTb2NrZXQoKTtcbiAgICAgICAgICAgIH0sIDI1MDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfTtcblxuICAgICAgd3Mub25lcnJvciA9ICgpID0+IHtcbiAgICAgICAgd3MuY2xvc2UoKTtcbiAgICAgIH07XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmlzT25saW5lID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlbmRJbnB1dChpbnB1dDogUGxheWVySW5wdXRTdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMubG9jYWxTaW0uc2V0SW5wdXQodGhpcy5sb2NhbFBsYXllcklkLCBpbnB1dCk7XG4gICAgaWYgKHRoaXMuaXNPbmxpbmUgJiYgdGhpcy53cz8ucmVhZHlTdGF0ZSA9PT0gV2ViU29ja2V0Lk9QRU4pIHtcbiAgICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgaWYgKGlucHV0Lmp1bXBKdXN0UHJlc3NlZCB8fCBpbnB1dC5kYXNoSnVzdFByZXNzZWQgfHwgbm93IC0gdGhpcy5sYXN0U2VudElucHV0VGltZSA+IDMyKSB7XG4gICAgICAgIHRoaXMubGFzdFNlbnRJbnB1dFRpbWUgPSBub3c7XG4gICAgICAgIHRoaXMud3Muc2VuZChKU09OLnN0cmluZ2lmeSh7IHR5cGU6ICdpbnB1dCcsIGlucHV0IH0pKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlUm9vbVNldHRpbmdzKG9wdHM6IHtcbiAgICBzdGFnZUlkPzogU3RhZ2VJZDtcbiAgICBpc1B1YmxpYz86IGJvb2xlYW47XG4gICAgY3B1RW5hYmxlZD86IGJvb2xlYW47XG4gICAgbW9kZT86IEdhbWVNb2RlO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5sb2NhbFNpbS51cGRhdGVSb29tU2V0dGluZ3Mob3B0cyk7XG4gICAgaWYgKHRoaXMuaXNPbmxpbmUgJiYgdGhpcy53cz8ucmVhZHlTdGF0ZSA9PT0gV2ViU29ja2V0Lk9QRU4pIHtcbiAgICAgIHRoaXMud3Muc2VuZChKU09OLnN0cmluZ2lmeSh7IHR5cGU6ICd1cGRhdGVfcm9vbV9zZXR0aW5ncycsIC4uLm9wdHMgfSkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxhdGVzdFNuYXBzaG90ID0gdGhpcy5sb2NhbFNpbS5nZXRTbmFwc2hvdCh0aGlzLmxvY2FsUGxheWVySWQpO1xuICAgICAgdGhpcy5ldmVudHMub25TbmFwc2hvdD8uKHRoaXMubGF0ZXN0U25hcHNob3QpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLmxvY2FsU2ltLnRvZ2dsZVJlYWR5KHRoaXMubG9jYWxQbGF5ZXJJZCk7XG4gICAgaWYgKHRoaXMuaXNPbmxpbmUgJiYgdGhpcy53cz8ucmVhZHlTdGF0ZSA9PT0gV2ViU29ja2V0Lk9QRU4pIHtcbiAgICAgIHRoaXMud3Muc2VuZChKU09OLnN0cmluZ2lmeSh7IHR5cGU6ICd0b2dnbGVfcmVhZHknIH0pKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYXRlc3RTbmFwc2hvdCA9IHRoaXMubG9jYWxTaW0uZ2V0U25hcHNob3QodGhpcy5sb2NhbFBsYXllcklkKTtcbiAgICAgIHRoaXMuZXZlbnRzLm9uU25hcHNob3Q/Lih0aGlzLmxhdGVzdFNuYXBzaG90KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0UnVsZVByb2dyZXNzKGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmxvY2FsU2ltLnNldFJ1bGVQcm9ncmVzcyhjb3VudCk7XG4gICAgaWYgKHRoaXMuaXNPbmxpbmUgJiYgdGhpcy53cz8ucmVhZHlTdGF0ZSA9PT0gV2ViU29ja2V0Lk9QRU4pIHtcbiAgICAgIHRoaXMud3Muc2VuZChKU09OLnN0cmluZ2lmeSh7IHR5cGU6ICdzZXRfcnVsZV9wcm9ncmVzcycsIGNvdW50IH0pKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYXRlc3RTbmFwc2hvdCA9IHRoaXMubG9jYWxTaW0uZ2V0U25hcHNob3QodGhpcy5sb2NhbFBsYXllcklkKTtcbiAgICAgIHRoaXMuZXZlbnRzLm9uU25hcHNob3Q/Lih0aGlzLmxhdGVzdFNuYXBzaG90KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmV0dXJuVG9Mb2JieSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc09ubGluZSAmJiB0aGlzLndzPy5yZWFkeVN0YXRlID09PSBXZWJTb2NrZXQuT1BFTikge1xuICAgICAgdGhpcy53cy5zZW5kKEpTT04uc3RyaW5naWZ5KHsgdHlwZTogJ3JldHVybl9sb2JieScgfSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmxvY2FsU2ltLnJldHVyblRvTG9iYnkoKTtcbiAgICB0aGlzLmxhdGVzdFNuYXBzaG90ID0gdGhpcy5sb2NhbFNpbS5nZXRTbmFwc2hvdCh0aGlzLmxvY2FsUGxheWVySWQpO1xuICAgIHRoaXMuZXZlbnRzLm9uU25hcHNob3Q/Lih0aGlzLmxhdGVzdFNuYXBzaG90KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE1hdGNoKFxuICAgIG1vZGU6IEdhbWVNb2RlLFxuICAgIGN1c3RvbVJ1bGVzPzogU3RydWN0dXJlZFJ1bGVbXSxcbiAgICBuaWNrbmFtZT86IHN0cmluZyxcbiAgICByb29tQ29kZT86IHN0cmluZyxcbiAgICBzdGFnZUlkPzogU3RhZ2VJZFxuICApOiB2b2lkIHtcbiAgICBpZiAobmlja25hbWUpIHRoaXMubG9jYWxQbGF5ZXJOYW1lID0gbmlja25hbWU7XG4gICAgaWYgKHJvb21Db2RlKSB0aGlzLnJvb21Db2RlID0gcm9vbUNvZGU7XG5cbiAgICBpZiAodGhpcy5pc09ubGluZSAmJiB0aGlzLndzPy5yZWFkeVN0YXRlID09PSBXZWJTb2NrZXQuT1BFTikge1xuICAgICAgdGhpcy53cy5zZW5kKFxuICAgICAgICBKU09OLnN0cmluZ2lmeSh7XG4gICAgICAgICAgdHlwZTogJ3N0YXJ0X21hdGNoJyxcbiAgICAgICAgICBtb2RlLFxuICAgICAgICAgIHJ1bGVzOiBjdXN0b21SdWxlcyxcbiAgICAgICAgICBuYW1lOiB0aGlzLmxvY2FsUGxheWVyTmFtZSxcbiAgICAgICAgICBzdGFnZUlkOiBzdGFnZUlkID8/IHRoaXMubGF0ZXN0U25hcHNob3Quc3RhZ2VJZCxcbiAgICAgICAgfSlcbiAgICAgICk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5sb2NhbFNpbS5yb29tQ29kZSA9IHRoaXMucm9vbUNvZGU7XG4gICAgY29uc3QgaXNTcGVjdGF0b3IgPSBtb2RlID09PSAnUlVMRV9NQVNURVInO1xuICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy5sb2NhbFNpbS5wbGF5ZXJzLmZpbmQoKHApID0+IHAuaWQgPT09IHRoaXMubG9jYWxQbGF5ZXJJZCk7XG4gICAgaWYgKGV4aXN0aW5nKSB7XG4gICAgICBleGlzdGluZy5uYW1lID0gdGhpcy5sb2NhbFBsYXllck5hbWU7XG4gICAgICBleGlzdGluZy5pc1NwZWN0YXRvciA9IGlzU3BlY3RhdG9yO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxvY2FsU2ltLmFkZFBsYXllcih0aGlzLmxvY2FsUGxheWVySWQsIHRoaXMubG9jYWxQbGF5ZXJOYW1lLCBmYWxzZSwgaXNTcGVjdGF0b3IpO1xuICAgIH1cbiAgICBpZiAodGhpcy5sb2NhbFNpbS5jcHVFbmFibGVkKSB7XG4gICAgICB0aGlzLmxvY2FsU2ltLmZpbGxCb3RzKDQpO1xuICAgIH1cbiAgICB0aGlzLmxvY2FsU2ltLnN0YXJ0TWF0Y2gobW9kZSwgY3VzdG9tUnVsZXMsIHN0YWdlSWQgPz8gdGhpcy5sb2NhbFNpbS5zdGFnZUlkKTtcbiAgICB0aGlzLmxhdGVzdFNuYXBzaG90ID0gdGhpcy5sb2NhbFNpbS5nZXRTbmFwc2hvdCh0aGlzLmxvY2FsUGxheWVySWQpO1xuICAgIHRoaXMuZXZlbnRzLm9uU25hcHNob3Q/Lih0aGlzLmxhdGVzdFNuYXBzaG90KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwYXJzZVJ1bGVXaXRoU2VydmVyT3JMb2NhbChcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgZXhpc3Rpbmc6IEFycmF5PFBpY2s8U3RydWN0dXJlZFJ1bGUsICd0eXBlJyB8ICdwYXJhbXMnPj5cbiAgKTogUHJvbWlzZTxSdWxlVmFsaWRhdGlvblJlc3VsdD4ge1xuICAgIGlmICh0aGlzLmlzT25saW5lKSB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaCgnL2FwaS9ydWxlcy9wYXJzZScsIHtcbiAgICAgICAgICBtZXRob2Q6ICdQT1NUJyxcbiAgICAgICAgICBoZWFkZXJzOiB7ICdDb250ZW50LVR5cGUnOiAnYXBwbGljYXRpb24vanNvbicgfSxcbiAgICAgICAgICBib2R5OiBKU09OLnN0cmluZ2lmeSh7IHRleHQsIGV4aXN0aW5nIH0pLFxuICAgICAgICB9KTtcbiAgICAgICAgaWYgKHJlcy5vaykge1xuICAgICAgICAgIHJldHVybiAoYXdhaXQgcmVzLmpzb24oKSkgYXMgUnVsZVZhbGlkYXRpb25SZXN1bHQ7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBGYWxsYmFjayB0byBsb2NhbCBwYXJzZXJcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHBhcnNlSmFwYW5lc2VSdWxlKHRleHQsIGV4aXN0aW5nKTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBnZW5lcmF0ZVJ1bGVzV2l0aFNlcnZlck9yTG9jYWwoYXV0aG9yTmFtZTogc3RyaW5nKTogUHJvbWlzZTxTdHJ1Y3R1cmVkUnVsZVtdPiB7XG4gICAgaWYgKHRoaXMuaXNPbmxpbmUpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKCcvYXBpL3J1bGVzL2dlbmVyYXRlJywge1xuICAgICAgICAgIG1ldGhvZDogJ1BPU1QnLFxuICAgICAgICAgIGhlYWRlcnM6IHsgJ0NvbnRlbnQtVHlwZSc6ICdhcHBsaWNhdGlvbi9qc29uJyB9LFxuICAgICAgICAgIGJvZHk6IEpTT04uc3RyaW5naWZ5KHsgYXV0aG9yTmFtZSB9KSxcbiAgICAgICAgfSk7XG4gICAgICAgIGlmIChyZXMub2spIHtcbiAgICAgICAgICBjb25zdCBkYXRhID0gYXdhaXQgcmVzLmpzb24oKTtcbiAgICAgICAgICBpZiAoQXJyYXkuaXNBcnJheShkYXRhPy5ydWxlcykgJiYgZGF0YS5ydWxlcy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgICByZXR1cm4gZGF0YS5ydWxlcyBhcyBTdHJ1Y3R1cmVkUnVsZVtdO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIEZhbGxiYWNrIHRvIGxvY2FsIGdlbmVyYXRvclxuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZ2VuZXJhdGVCYWxhbmNlZFJ1bGVTZXQoYXV0aG9yTmFtZSk7XG4gIH1cblxuICBwdWJsaWMgc3RlcExvY2FsKGR0OiBudW1iZXIpOiBXb3JsZFNuYXBzaG90IHtcbiAgICBpZiAoIXRoaXMuaXNPbmxpbmUpIHtcbiAgICAgIHRoaXMubG9jYWxTaW0uc3RlcChkdCk7XG4gICAgICB0aGlzLmxhdGVzdFNuYXBzaG90ID0gdGhpcy5sb2NhbFNpbS5nZXRTbmFwc2hvdCh0aGlzLmxvY2FsUGxheWVySWQpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5sYXRlc3RTbmFwc2hvdDtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgUGxheWVySW5wdXRTdGF0ZSwgUGxheWVyU2ltU3RhdGUsIFZpb2xhdGlvbkV2ZW50LCBXb3JsZFNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgQ09MT1JfUEFMRVRURSxcbiAgY3JlYXRlTG9iYnlCbHVlcHJpbnQsXG4gIGNyZWF0ZVN0YWdlQmx1ZXByaW50LFxuICBTdGFnZUJsdWVwcmludCxcbiAgV09STERfSEVJR0hULFxuICBXT1JMRF9XSURUSCxcbn0gZnJvbSAnLi4vc2hhcmVkL3N0YWdlRGF0YSc7XG5pbXBvcnQgdHlwZSB7IENsaWVudE5ldCB9IGZyb20gJy4uL25ldC9jbGllbnROZXQnO1xuXG5pbnRlcmZhY2UgUGxheWVyVmlzdWFsIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBuYW1lVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGJhZGdlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHNtb290aFg6IG51bWJlcjtcbiAgc21vb3RoWTogbnVtYmVyO1xuICBzcXVhc2hYOiBudW1iZXI7XG4gIHNxdWFzaFk6IG51bWJlcjtcbiAgd2FzT25Hcm91bmQ6IGJvb2xlYW47XG4gIHdhc0Rhc2hpbmc6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBOdW1iZXJGcmFnbWVudCB7XG4gIHRleHRPYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICB2cjogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIER1c3RQdWZmIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmNvbnN0IElETEVfU0NBTEUgPSAwLjI3OyAvLyAyNTZweCB0cmltbWVkIGlkbGUgc3ByaXRlIC0+IH42OXB4IHRhbGxcbmNvbnN0IFJVTl9TQ0FMRSA9IDAuMzQ7IC8vIDUxMnB4IHBhZGRlZCBzcHJpdGVzaGVldCBjZWxsIC0+IG1hdGNoZXMgfjY5cHggY2hhcmFjdGVyIGhlaWdodFxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBuZXQhOiBDbGllbnROZXQ7XG4gIHByaXZhdGUgb25Ub2dnbGVOb3RlYm9vaz86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25TbmFwc2hvdFVwZGF0ZT86IChzbmFwOiBXb3JsZFNuYXBzaG90KSA9PiB2b2lkO1xuICBwcml2YXRlIG9uTG9iYnlPcGVuUnVsZU1ha2VyPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkxvYmJ5Q2xpY2tTdGFydD86ICgpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBibHVlcHJpbnQ6IFN0YWdlQmx1ZXByaW50ID0gY3JlYXRlTG9iYnlCbHVlcHJpbnQoKTtcbiAgcHJpdmF0ZSBjdXJyZW50Qmx1ZXByaW50S2V5ID0gJyc7XG5cbiAgcHJpdmF0ZSBzdGFnZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBMb2JieSB3b3JsZCBkZWNvcmF0aW9ucyAmIGludGVyYWN0aXZlIGxhYmVsc1xuICBwcml2YXRlIGxvYmJ5TGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxvYmJ5UnVsZVByb2dyZXNzVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgcGxheWVyVmlzdWFscyA9IG5ldyBNYXA8c3RyaW5nLCBQbGF5ZXJWaXN1YWw+KCk7XG4gIHByaXZhdGUgY29pblNwcml0ZXMgPSBuZXcgTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIGNoZWNrcG9pbnRTcHJpdGVzID0gbmV3IE1hcDxudW1iZXIsIFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU+KCk7XG4gIHByaXZhdGUgdHJhbXBvbGluZVNwcml0ZXMgPSBuZXcgTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIGNyYXRlU3ByaXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgZ29hbFNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICBwcml2YXRlIGtleXMhOiB7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBsZWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHJpZ2h0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHVwOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGRvd246IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgc3BhY2U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgc2hpZnQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgcHJldkp1bXBEb3duID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkRhc2hEb3duID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRKdW1wID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkdhbWVwYWREYXNoID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSByZWRGbGFzaEFscGhhID0gMDtcbiAgcHJpdmF0ZSBudW1iZXJGcmFnbWVudHM6IE51bWJlckZyYWdtZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBkdXN0UHVmZnM6IER1c3RQdWZmW10gPSBbXTtcblxuICBwcml2YXRlIGlzUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgaXNUeXBpbmdJbkRvbSA9IGZhbHNlO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdHYW1lU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE6IHtcbiAgICBuZXQ6IENsaWVudE5ldDtcbiAgICBvblRvZ2dsZU5vdGVib29rPzogKCkgPT4gdm9pZDtcbiAgICBvblNuYXBzaG90VXBkYXRlPzogKHNuYXA6IFdvcmxkU25hcHNob3QpID0+IHZvaWQ7XG4gICAgb25Mb2JieU9wZW5SdWxlTWFrZXI/OiAoKSA9PiB2b2lkO1xuICAgIG9uTG9iYnlDbGlja1N0YXJ0PzogKCkgPT4gdm9pZDtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMubmV0ID0gZGF0YS5uZXQ7XG4gICAgdGhpcy5vblRvZ2dsZU5vdGVib29rID0gZGF0YS5vblRvZ2dsZU5vdGVib29rO1xuICAgIHRoaXMub25TbmFwc2hvdFVwZGF0ZSA9IGRhdGEub25TbmFwc2hvdFVwZGF0ZTtcbiAgICB0aGlzLm9uTG9iYnlPcGVuUnVsZU1ha2VyID0gZGF0YS5vbkxvYmJ5T3BlblJ1bGVNYWtlcjtcbiAgICB0aGlzLm9uTG9iYnlDbGlja1N0YXJ0ID0gZGF0YS5vbkxvYmJ5Q2xpY2tTdGFydDtcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5yZWRGbGFzaEFscGhhID0gMDtcbiAgICB0aGlzLm51bWJlckZyYWdtZW50cyA9IFtdO1xuICAgIHRoaXMuZHVzdFB1ZmZzID0gW107XG4gICAgdGhpcy5wbGF5ZXJWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5jb2luU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMuY2hlY2twb2ludFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLnRyYW1wb2xpbmVTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5jcmF0ZVNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmN1cnJlbnRCbHVlcHJpbnRLZXkgPSAnJztcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FydG9vbl9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvY2FydG9vbl9za3lfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhbmltYWxfaWRsZScsICdhc3NldHMvc3ByaXRlcy9hbmltYWxfcnVubmVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYW5pbWFsX3J1bicsICdhc3NldHMvc3ByaXRlcy9hbmltYWxfcnVubmVyX3J1bl84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dvYWxfZ2F0ZScsICdhc3NldHMvc3ByaXRlcy9nb2FsX2dhdGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdjaGVja3BvaW50JywgJ2Fzc2V0cy9zcHJpdGVzL2NoZWNrcG9pbnRfYmVhY29uXzJ4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGFiX2NvaW4nLCAnYXNzZXRzL3Nwcml0ZXMvbGFiX2NvaW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcHJpbmdfcGFkJywgJ2Fzc2V0cy9zcHJpdGVzL3NwcmluZ19wYWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYWJfY3JhdGUnLCAnYXNzZXRzL3Nwcml0ZXMvbGFiX2NyYXRlLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBCcmlnaHQgY2hlZXJmdWwgc3Vubnkgc2t5IGJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZShXT1JMRF9XSURUSCAvIDIsIFdPUkxEX0hFSUdIVCAvIDIsICdjYXJ0b29uX2JnJyk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldERpc3BsYXlTaXplKFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXREZXB0aCgwKTtcblxuICAgIC8vIENyZWF0ZSBhbmltYWwgcnVubmVyIGFuaW1hdGlvbiBvbmNlXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnYW5pbWFsX3J1bl9sb29wJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnYW5pbWFsX3J1bl9sb29wJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdhbmltYWxfcnVuJywgeyBzdGFydDogMCwgZW5kOiAyMyB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxOCxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuc3RhZ2VHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdGFnZUdyYXBoaWNzLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMubG9iYnlMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmxvYmJ5TGF5ZXIuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMuYnVpbGRMb2JieURlY29yYXRpb25zKCk7XG5cbiAgICB0aGlzLmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZnhHcmFwaGljcy5zZXREZXB0aCgzMik7XG5cbiAgICAvLyBSZWJ1aWxkIHN0YWdlIHNwcml0ZXMgZm9yIGluaXRpYWwgc25hcHNob3RcbiAgICB0aGlzLnN5bmNTdGFnZUJsdWVwcmludCh0aGlzLm5ldC5sYXRlc3RTbmFwc2hvdCk7XG5cbiAgICAvLyBLZXlib2FyZCBiaW5kaW5ncyAoZG8gbm90IGhpamFjayBET00gaW5wdXRzKVxuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmtleXMgPSB7XG4gICAgICAgIGE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BLCBmYWxzZSksXG4gICAgICAgIGQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5ELCBmYWxzZSksXG4gICAgICAgIHc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XLCBmYWxzZSksXG4gICAgICAgIHM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TLCBmYWxzZSksXG4gICAgICAgIGxlZnQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5MRUZULCBmYWxzZSksXG4gICAgICAgIHJpZ2h0OiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUklHSFQsIGZhbHNlKSxcbiAgICAgICAgdXA6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5VUCwgZmFsc2UpLFxuICAgICAgICBkb3duOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRE9XTiwgZmFsc2UpLFxuICAgICAgICBzcGFjZTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFLCBmYWxzZSksXG4gICAgICAgIHNoaWZ0OiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU0hJRlQsIGZhbHNlKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgY29uc3Qgb25LZXlEb3duID0gKGU6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGNvbnN0IHRhZyA9IChlLnRhcmdldCBhcyBIVE1MRWxlbWVudCB8IG51bGwpPy50YWdOYW1lO1xuICAgICAgdGhpcy5pc1R5cGluZ0luRG9tID0gdGFnID09PSAnSU5QVVQnIHx8IHRhZyA9PT0gJ1RFWFRBUkVBJyB8fCB0YWcgPT09ICdTRUxFQ1QnO1xuICAgICAgaWYgKGUua2V5ID09PSAnVGFiJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMub25Ub2dnbGVOb3RlYm9vaz8uKCk7XG4gICAgICB9XG4gICAgfTtcbiAgICBjb25zdCBvbkZvY3VzSW4gPSAoZTogRm9jdXNFdmVudCkgPT4ge1xuICAgICAgY29uc3QgdGFnID0gKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50IHwgbnVsbCk/LnRhZ05hbWU7XG4gICAgICB0aGlzLmlzVHlwaW5nSW5Eb20gPSB0YWcgPT09ICdJTlBVVCcgfHwgdGFnID09PSAnVEVYVEFSRUEnIHx8IHRhZyA9PT0gJ1NFTEVDVCc7XG4gICAgfTtcbiAgICBjb25zdCBvbkZvY3VzT3V0ID0gKCkgPT4ge1xuICAgICAgdGhpcy5pc1R5cGluZ0luRG9tID0gZmFsc2U7XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uS2V5RG93bik7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2ZvY3VzaW4nLCBvbkZvY3VzSW4pO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdmb2N1c291dCcsIG9uRm9jdXNPdXQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZShQaGFzZXIuU2NlbmVzLkV2ZW50cy5TSFVURE9XTiwgKCkgPT4ge1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbktleURvd24pO1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2ZvY3VzaW4nLCBvbkZvY3VzSW4pO1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2ZvY3Vzb3V0Jywgb25Gb2N1c091dCk7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy51cGRhdGVDYW1lcmFGaXQsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy51cGRhdGVDYW1lcmFGaXQsIHRoaXMpO1xuICAgIHRoaXMudXBkYXRlQ2FtZXJhRml0KCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTG9iYnlEZWNvcmF0aW9ucygpOiB2b2lkIHtcbiAgICB0aGlzLmxvYmJ5TGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgLy8gMS4gR3JvdW5kIHNsb2dhbjogXCJUSEVSRSBBUkUgTk8gUlVMRVMuXCJcbiAgICBjb25zdCBzbG9nYW4gPSB0aGlzLmFkZC50ZXh0KFdPUkxEX1dJRFRIIC8gMiwgODM4LCAnVEhFUkUgQVJFIE5PIFJVTEVTLicsIHtcbiAgICAgIGZvbnRGYW1pbHk6IFwiJ0NoYWtyYSBQZXRjaCcsIHNhbnMtc2VyaWZcIixcbiAgICAgIGZvbnRTaXplOiAnNDJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZmJlYicsXG4gICAgICBzdHJva2U6ICcjM2YyZTE4JyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNyxcbiAgICAgIGxldHRlclNwYWNpbmc6IDQsXG4gICAgfSk7XG4gICAgc2xvZ2FuLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5sb2JieUxheWVyLmFkZChzbG9nYW4pO1xuXG4gICAgLy8gMi4gTGVmdCBTaWRlOiBSVUxFIE1BS0VSIEJ1aWxkaW5nIChpbnRlcmFjdGl2ZSEpXG4gICAgY29uc3Qgcm1IaXQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgxNjUsIDY1MCwgMjIwLCAyNDAsIDB4MDAwMDAwLCAwLjAwMSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgcm1IaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5vbkxvYmJ5T3BlblJ1bGVNYWtlcj8uKCkpO1xuICAgIHRoaXMubG9iYnlMYXllci5hZGQocm1IaXQpO1xuXG4gICAgY29uc3Qgcm1UaXRsZSA9IHRoaXMuYWRkLnRleHQoMTY1LCA1ODgsICdSVUxFIE1BS0VSJywge1xuICAgICAgZm9udEZhbWlseTogXCInQ2hha3JhIFBldGNoJywgc2Fucy1zZXJpZlwiLFxuICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIHN0cm9rZTogJyMxZTI5M2InLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgIH0pO1xuICAgIHJtVGl0bGUuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmxvYmJ5TGF5ZXIuYWRkKHJtVGl0bGUpO1xuXG4gICAgY29uc3Qgcm1TdWIgPSB0aGlzLmFkZC50ZXh0KDE2NSwgNjE4LCAnXHUzMEVCXHUzMEZDXHUzMEVCXHU0RjVDXHU2MjEwXHU1QkE0Jywge1xuICAgICAgZm9udEZhbWlseTogXCInQ2hha3JhIFBldGNoJywgJ0hpcmFnaW5vIEtha3UgR290aGljIFByb04nLCBzYW5zLXNlcmlmXCIsXG4gICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgc3Ryb2tlOiAnIzFlMjkzYicsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSk7XG4gICAgcm1TdWIuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmxvYmJ5TGF5ZXIuYWRkKHJtU3ViKTtcblxuICAgIGNvbnN0IHJtUHJvZyA9IHRoaXMuYWRkLnRleHQoMTY1LCA2NjgsICcwIC8gMTAnLCB7XG4gICAgICBmb250RmFtaWx5OiBcIidTcGFjZSBNb25vJywgbW9ub3NwYWNlXCIsXG4gICAgICBmb250U2l6ZTogJzMycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMwZjE3MmEnLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2ZlZjA4YScsXG4gICAgICBwYWRkaW5nOiB7IHg6IDE0LCB5OiA0IH0sXG4gICAgfSk7XG4gICAgcm1Qcm9nLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5sb2JieVJ1bGVQcm9ncmVzc1RleHQgPSBybVByb2c7XG4gICAgdGhpcy5sb2JieUxheWVyLmFkZChybVByb2cpO1xuXG4gICAgLy8gMy4gQ2VudGVyOiBQUkFDVElDRSBBUkVBIHNpZ25cbiAgICBjb25zdCBwcmFjdGljZVNpZ24gPSB0aGlzLmFkZC50ZXh0KDgwMCwgMjY1LCAnUFJBQ1RJQ0UgQVJFQSAgXHUyMDE0ICBcdTdERjRcdTdGRDJcdTMwQTJcdTMwQjlcdTMwRUNcdTMwQzFcdTMwQzNcdTMwQUYnLCB7XG4gICAgICBmb250RmFtaWx5OiBcIidDaGFrcmEgUGV0Y2gnLCAnSGlyYWdpbm8gS2FrdSBHb3RoaWMgUHJvTicsIHNhbnMtc2VyaWZcIixcbiAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDE1LCAyMywgNDIsIDAuNzIpJyxcbiAgICAgIHBhZGRpbmc6IHsgeDogMTgsIHk6IDcgfSxcbiAgICB9KTtcbiAgICBwcmFjdGljZVNpZ24uc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmxvYmJ5TGF5ZXIuYWRkKHByYWN0aWNlU2lnbik7XG5cbiAgICAvLyA0LiBSaWdodCBTaWRlOiBTVEFSVCBHYXRlIChpbnRlcmFjdGl2ZSEpXG4gICAgY29uc3Qgc3RhcnRIaXQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgxNDQ1LCA2NjUsIDE5MCwgMjIwLCAweDAwMDAwMCwgMC4wMDEpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHN0YXJ0SGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMub25Mb2JieUNsaWNrU3RhcnQ/LigpKTtcbiAgICB0aGlzLmxvYmJ5TGF5ZXIuYWRkKHN0YXJ0SGl0KTtcblxuICAgIGNvbnN0IHN0YXJ0VGl0bGUgPSB0aGlzLmFkZC50ZXh0KDE0NDUsIDU5NSwgJ1NUQVJUJywge1xuICAgICAgZm9udEZhbWlseTogXCInQ2hha3JhIFBldGNoJywgc2Fucy1zZXJpZlwiLFxuICAgICAgZm9udFNpemU6ICczNnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmVmMDhhJyxcbiAgICAgIHN0cm9rZTogJyM5OTFiMWInLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA3LFxuICAgIH0pO1xuICAgIHN0YXJ0VGl0bGUuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmxvYmJ5TGF5ZXIuYWRkKHN0YXJ0VGl0bGUpO1xuXG4gICAgY29uc3Qgc3RhcnRTdWIgPSB0aGlzLmFkZC50ZXh0KDE0NDUsIDYzNiwgJ1x1OEE2Nlx1NTQwOFx1OTU4Qlx1NTlDQlx1MzBCMlx1MzBGQ1x1MzBDOCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6IFwiJ0NoYWtyYSBQZXRjaCcsICdIaXJhZ2lubyBLYWt1IEdvdGhpYyBQcm9OJywgc2Fucy1zZXJpZlwiLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIHN0cm9rZTogJyMxZTI5M2InLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH0pO1xuICAgIHN0YXJ0U3ViLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5sb2JieUxheWVyLmFkZChzdGFydFN1Yik7XG4gIH1cblxuICBwcml2YXRlIHN5bmNTdGFnZUJsdWVwcmludChzbmFwOiBXb3JsZFNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgaXNMb2JieSA9IHNuYXAucGhhc2UgPT09ICdsb2JieScgfHwgc25hcC5waGFzZSA9PT0gJ3J1bGVfZWRpdG9yJztcbiAgICBjb25zdCBrZXkgPSBpc0xvYmJ5XG4gICAgICA/ICdMT0JCWSdcbiAgICAgIDogYFNUQUdFXyR7c25hcC5zdGFnZUlkfV8ke3NuYXAucGFydHlQbGFjZW1lbnRzLm1hcCgocCkgPT4gYCR7cC5zbG90SWR9OiR7cC5wYXJ0VHlwZX1gKS5qb2luKCcsJyl9YDtcblxuICAgIGlmIChrZXkgPT09IHRoaXMuY3VycmVudEJsdWVwcmludEtleSkgcmV0dXJuO1xuICAgIHRoaXMuY3VycmVudEJsdWVwcmludEtleSA9IGtleTtcblxuICAgIC8vIENsZWFyIG9sZCBzdGFnZSBzcHJpdGVzXG4gICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLmNvaW5TcHJpdGVzLnZhbHVlcygpKSBzcC5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLmNoZWNrcG9pbnRTcHJpdGVzLnZhbHVlcygpKSBzcC5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLnRyYW1wb2xpbmVTcHJpdGVzLnZhbHVlcygpKSBzcC5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLmNyYXRlU3ByaXRlcy52YWx1ZXMoKSkgc3AuZGVzdHJveSgpO1xuICAgIHRoaXMuY29pblNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmNoZWNrcG9pbnRTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy50cmFtcG9saW5lU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMuY3JhdGVTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5nb2FsU3ByaXRlPy5kZXN0cm95KCk7XG4gICAgdGhpcy5nb2FsU3ByaXRlID0gdW5kZWZpbmVkO1xuXG4gICAgdGhpcy5ibHVlcHJpbnQgPSBpc0xvYmJ5XG4gICAgICA/IGNyZWF0ZUxvYmJ5Qmx1ZXByaW50KClcbiAgICAgIDogY3JlYXRlU3RhZ2VCbHVlcHJpbnQoc25hcC5zdGFnZUlkLCBzbmFwLnBhcnR5UGxhY2VtZW50cyk7XG5cbiAgICB0aGlzLmxvYmJ5TGF5ZXIuc2V0VmlzaWJsZShpc0xvYmJ5KTtcblxuICAgIC8vIEdvYWwgR2F0ZSAob25seSBpbiBtYXRjaCBzdGFnZXM7IGxvYmJ5IGRyYXdzIGl0cyBvd24gU1RBUlQgZ2F0ZSlcbiAgICBpZiAoIWlzTG9iYnkpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmJsdWVwcmludC5nb2FsO1xuICAgICAgdGhpcy5nb2FsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoZy54ICsgZy53IC8gMiwgZy55ICsgZy5oLCAnZ29hbF9nYXRlJyk7XG4gICAgICB0aGlzLmdvYWxTcHJpdGUuc2V0T3JpZ2luKDAuNSwgMSk7XG4gICAgICB0aGlzLmdvYWxTcHJpdGUuc2V0U2NhbGUoMC4zNSk7XG4gICAgICB0aGlzLmdvYWxTcHJpdGUuc2V0RGVwdGgoMTIpO1xuICAgIH1cblxuICAgIC8vIENoZWNrcG9pbnRzXG4gICAgZm9yIChjb25zdCBjcCBvZiB0aGlzLmJsdWVwcmludC5jaGVja3BvaW50cykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5zcHJpdGUoY3AueCwgY3AueSwgJ2NoZWNrcG9pbnQnLCAwKTtcbiAgICAgIHNwLnNldE9yaWdpbigwLjUsIDEpO1xuICAgICAgc3Auc2V0U2NhbGUoMC4xNyk7XG4gICAgICBzcC5zZXREZXB0aCgxMik7XG4gICAgICB0aGlzLmNoZWNrcG9pbnRTcHJpdGVzLnNldChjcC5pZCwgc3ApO1xuICAgIH1cblxuICAgIC8vIFRyYW1wb2xpbmVzXG4gICAgZm9yIChjb25zdCB0ciBvZiB0aGlzLmJsdWVwcmludC50cmFtcG9saW5lcykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZSh0ci54ICsgdHIudyAvIDIsIHRyLnkgKyB0ci5oLCAnc3ByaW5nX3BhZCcpO1xuICAgICAgc3Auc2V0T3JpZ2luKDAuNSwgMSk7XG4gICAgICBzcC5zZXRTY2FsZSgwLjIpO1xuICAgICAgc3Auc2V0RGVwdGgoMTMpO1xuICAgICAgdGhpcy50cmFtcG9saW5lU3ByaXRlcy5zZXQodHIuaWQsIHNwKTtcbiAgICB9XG5cbiAgICAvLyBQdXNoYWJsZSBDcmF0ZXNcbiAgICBmb3IgKGNvbnN0IGNyIG9mIHRoaXMuYmx1ZXByaW50LmNyYXRlcykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZShjci54ICsgY3IudyAvIDIsIGNyLnkgKyBjci5oIC8gMiwgJ2xhYl9jcmF0ZScpO1xuICAgICAgc3Auc2V0RGlzcGxheVNpemUoY3IudywgY3IuaCk7XG4gICAgICBzcC5zZXREZXB0aCgxNCk7XG4gICAgICB0aGlzLmNyYXRlU3ByaXRlcy5zZXQoY3IuaWQsIHNwKTtcbiAgICB9XG5cbiAgICAvLyBDb2luc1xuICAgIGZvciAoY29uc3QgY29pbiBvZiB0aGlzLmJsdWVwcmludC5jb2lucykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZShjb2luLngsIGNvaW4ueSwgJ2xhYl9jb2luJyk7XG4gICAgICBzcC5zZXRTY2FsZSgwLjEyNSk7XG4gICAgICBzcC5zZXREZXB0aCgxNSk7XG4gICAgICB0aGlzLmNvaW5TcHJpdGVzLnNldChjb2luLmlkLCBzcCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmlzUGF1c2VkID0gcGF1c2VkO1xuICB9XG5cbiAgLyoqXG4gICAqIENvbWljYWwgRmFpbHVyZSBBbmltYXRpb246IGRpc3NvbHZlcyB0aGUgY2hhcmFjdGVyIGludG8gZmx5aW5nIE5VTUJFUiBGUkFHTUVOVFNcbiAgICogKGUuZy4sIFwiMDRcIiwgXCIwN1wiKSBwbHVzIGJyaWdodCBjYXJ0b29uIHNtb2tlIHB1ZmZzIVxuICAgKi9cbiAgcHVibGljIHRyaWdnZXJWaW9sYXRpb25FZmZlY3QoZXY6IFZpb2xhdGlvbkV2ZW50KTogdm9pZCB7XG4gICAgY29uc3QgaXNMb2NhbCA9IGV2LnBsYXllcklkID09PSB0aGlzLm5ldC5sb2NhbFBsYXllcklkO1xuICAgIGlmIChpc0xvY2FsKSB7XG4gICAgICB0aGlzLnJlZEZsYXNoQWxwaGEgPSAwLjMyO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTgwLCAwLjAwNyk7XG4gICAgfVxuXG4gICAgY29uc3QgbnVtcyA9IGV2LnJ1bGVOdW1iZXJzLm1hcCgobikgPT4gU3RyaW5nKG4pLnBhZFN0YXJ0KDIsICcwJykpO1xuICAgIGNvbnN0IGNvdW50ID0gMTQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGQgPSA5NSArIE1hdGgucmFuZG9tKCkgKiAxOTU7XG4gICAgICBjb25zdCBsYWJlbCA9IG51bXNbaSAlIG51bXMubGVuZ3RoXTtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkLnRleHQoZXYueCwgZXYueSwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogXCInU3BhY2UgTW9ubycsIG1vbm9zcGFjZVwiLFxuICAgICAgICBmb250U2l6ZTogYCR7MTggKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAxNCl9cHhgLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGkgJSAyID09PSAwID8gJyNmZmZmZmYnIDogJyNmZWYwOGEnLFxuICAgICAgICBzdHJva2U6ICcjZGMyNjI2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSk7XG4gICAgICB0eHQuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIHR4dC5zZXREZXB0aCgzNSk7XG4gICAgICB0aGlzLm51bWJlckZyYWdtZW50cy5wdXNoKHtcbiAgICAgICAgdGV4dE9iajogdHh0LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BkIC0gMTEwLFxuICAgICAgICB2cjogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOCxcbiAgICAgICAgbGlmZTogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIG1heExpZmU6IDEuMjUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBDYXJ0b29uIHBvcCBwdWZmc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHMgPSA0MCArIE1hdGgucmFuZG9tKCkgKiAxMjA7XG4gICAgICB0aGlzLmR1c3RQdWZmcy5wdXNoKHtcbiAgICAgICAgeDogZXYueCxcbiAgICAgICAgeTogZXYueSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogcyxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogcyAtIDMwLFxuICAgICAgICByOiA4ICsgTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAweGZmZmZmZiA6IDB4ZmNhNWE1LFxuICAgICAgICBsaWZlOiAwLjU1LFxuICAgICAgICBtYXhMaWZlOiAwLjU1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkR1c3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yID0gMHhmZmZmZmYsIGNvdW50ID0gNCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgdGhpcy5kdXN0UHVmZnMucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgeTogeSAtIDQsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4NSxcbiAgICAgICAgdnk6IC0yNSAtIE1hdGgucmFuZG9tKCkgKiA1NSxcbiAgICAgICAgcjogNSArIE1hdGgucmFuZG9tKCkgKiA1LFxuICAgICAgICBjb2xvcixcbiAgICAgICAgbGlmZTogMC4zNCxcbiAgICAgICAgbWF4TGlmZTogMC4zNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwRGV0ZXJtaW5pc3RpYyhzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwU2l6ZSA9IDEgLyA2MDtcbiAgICBsZXQgcmVtYWluaW5nID0gc2Vjb25kcztcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMC4wMDAxKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXBTaXplLCByZW1haW5pbmcpO1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMubmV0LnN0ZXBMb2NhbChkdCk7XG4gICAgICB0aGlzLm9uU25hcHNob3RVcGRhdGU/LihzbmFwKTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJTbmFwc2hvdCh0aGlzLm5ldC5sYXRlc3RTbmFwc2hvdCwgMC4wMTYpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYW1lcmFGaXQoKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgdmggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCB0b3BIdWRSZXNlcnZlID0gTWF0aC5taW4oNTAsIHZoICogMC4wOSk7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMjAwLCB2aCAtIHRvcEh1ZFJlc2VydmUpO1xuICAgIGNvbnN0IHpvb20gPSBNYXRoLm1pbih2dyAvIFdPUkxEX1dJRFRILCBhdmFpbEggLyBXT1JMRF9IRUlHSFQpO1xuICAgIGNhbS5zZXRab29tKHpvb20pO1xuICAgIGNhbS5jZW50ZXJPbihXT1JMRF9XSURUSCAvIDIsIFdPUkxEX0hFSUdIVCAvIDIgLSAodG9wSHVkUmVzZXJ2ZSAvIDIpIC8gem9vbSk7XG4gIH1cblxuICBwcml2YXRlIHJlYWRQbGF5ZXJJbnB1dCgpOiBQbGF5ZXJJbnB1dFN0YXRlIHtcbiAgICBpZiAodGhpcy5pc1R5cGluZ0luRG9tIHx8ICF0aGlzLmtleXMpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGxlZnQ6IGZhbHNlLFxuICAgICAgICByaWdodDogZmFsc2UsXG4gICAgICAgIHVwOiBmYWxzZSxcbiAgICAgICAgZG93bjogZmFsc2UsXG4gICAgICAgIGp1bXA6IGZhbHNlLFxuICAgICAgICBqdW1wSnVzdFByZXNzZWQ6IGZhbHNlLFxuICAgICAgICBkYXNoOiBmYWxzZSxcbiAgICAgICAgZGFzaEp1c3RQcmVzc2VkOiBmYWxzZSxcbiAgICAgICAgY3JvdWNoOiBmYWxzZSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgbGV0IGxlZnQgPSB0aGlzLmtleXMuYS5pc0Rvd24gfHwgdGhpcy5rZXlzLmxlZnQuaXNEb3duO1xuICAgIGxldCByaWdodCA9IHRoaXMua2V5cy5kLmlzRG93biB8fCB0aGlzLmtleXMucmlnaHQuaXNEb3duO1xuICAgIGxldCB1cCA9IHRoaXMua2V5cy53LmlzRG93biB8fCB0aGlzLmtleXMudXAuaXNEb3duO1xuICAgIGxldCBkb3duID0gdGhpcy5rZXlzLnMuaXNEb3duIHx8IHRoaXMua2V5cy5kb3duLmlzRG93bjtcbiAgICBjb25zdCBqdW1wID0gdGhpcy5rZXlzLnNwYWNlLmlzRG93bjtcbiAgICBjb25zdCBkYXNoID0gdGhpcy5rZXlzLnNoaWZ0LmlzRG93bjtcblxuICAgIGxldCBncEp1bXAgPSBmYWxzZTtcbiAgICBsZXQgZ3BEYXNoID0gZmFsc2U7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpID8/IFtdO1xuICAgICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICAgIGlmIChwYWQuYXhlc1swXSA8IC0wLjM1IHx8IHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCkgbGVmdCA9IHRydWU7XG4gICAgICAgIGlmIChwYWQuYXhlc1swXSA+IDAuMzUgfHwgcGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkKSByaWdodCA9IHRydWU7XG4gICAgICAgIGlmIChwYWQuYXhlc1sxXSA8IC0wLjM1IHx8IHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCkgdXAgPSB0cnVlO1xuICAgICAgICBpZiAocGFkLmF4ZXNbMV0gPiAwLjM1IHx8IHBhZC5idXR0b25zWzEzXT8ucHJlc3NlZCkgZG93biA9IHRydWU7XG4gICAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkgZ3BKdW1wID0gdHJ1ZTtcbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzJdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzVdPy5wcmVzc2VkKSBncERhc2ggPSB0cnVlO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlXG4gICAgfVxuXG4gICAgY29uc3QganVtcE5vdyA9IGp1bXAgfHwgZ3BKdW1wO1xuICAgIGNvbnN0IGRhc2hOb3cgPSBkYXNoIHx8IGdwRGFzaDtcbiAgICBjb25zdCBqdW1wSnVzdFByZXNzZWQgPSAoanVtcCAmJiAhdGhpcy5wcmV2SnVtcERvd24pIHx8IChncEp1bXAgJiYgIXRoaXMucHJldkdhbWVwYWRKdW1wKTtcbiAgICBjb25zdCBkYXNoSnVzdFByZXNzZWQgPSAoZGFzaCAmJiAhdGhpcy5wcmV2RGFzaERvd24pIHx8IChncERhc2ggJiYgIXRoaXMucHJldkdhbWVwYWREYXNoKTtcblxuICAgIHRoaXMucHJldkp1bXBEb3duID0ganVtcDtcbiAgICB0aGlzLnByZXZEYXNoRG93biA9IGRhc2g7XG4gICAgdGhpcy5wcmV2R2FtZXBhZEp1bXAgPSBncEp1bXA7XG4gICAgdGhpcy5wcmV2R2FtZXBhZERhc2ggPSBncERhc2g7XG5cbiAgICByZXR1cm4ge1xuICAgICAgbGVmdCxcbiAgICAgIHJpZ2h0LFxuICAgICAgdXAsXG4gICAgICBkb3duLFxuICAgICAganVtcDoganVtcE5vdyxcbiAgICAgIGp1bXBKdXN0UHJlc3NlZCxcbiAgICAgIGRhc2g6IGRhc2hOb3csXG4gICAgICBkYXNoSnVzdFByZXNzZWQsXG4gICAgICBjcm91Y2g6IGRvd24sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YU1zIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgaWYgKCF0aGlzLmlzUGF1c2VkKSB7XG4gICAgICBjb25zdCBzbmFwUGhhc2UgPSB0aGlzLm5ldC5sYXRlc3RTbmFwc2hvdC5waGFzZTtcbiAgICAgIGlmIChzbmFwUGhhc2UgPT09ICdwbGF5aW5nJyB8fCBzbmFwUGhhc2UgPT09ICdsb2JieScpIHtcbiAgICAgICAgY29uc3QgaW5wID0gdGhpcy5yZWFkUGxheWVySW5wdXQoKTtcbiAgICAgICAgdGhpcy5uZXQuc2VuZElucHV0KGlucCk7XG4gICAgICB9XG4gICAgICBjb25zdCBzbmFwID0gdGhpcy5uZXQuc3RlcExvY2FsKGR0KTtcbiAgICAgIHRoaXMub25TbmFwc2hvdFVwZGF0ZT8uKHNuYXApO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyU25hcHNob3QodGhpcy5uZXQubGF0ZXN0U25hcHNob3QsIGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU25hcHNob3Qoc25hcDogV29ybGRTbmFwc2hvdCwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3luY1N0YWdlQmx1ZXByaW50KHNuYXApO1xuXG4gICAgY29uc3QgZyA9IHRoaXMuc3RhZ2VHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBDaGVlcmZ1bCB3YXJtIGNhcnRvb24gc3VuIGluIHRvcC1yaWdodCBza3lcbiAgICBjb25zdCBzdW5QdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjIpICogMC4wNTtcbiAgICBnLmZpbGxTdHlsZSgweGZlZjA4YSwgMC4zNSk7XG4gICAgZy5maWxsQ2lyY2xlKDE0NTUsIDExOCwgNjQgKiBzdW5QdWxzZSk7XG4gICAgZy5maWxsU3R5bGUoMHhmZGUwNDcsIDEpO1xuICAgIGcuZmlsbENpcmNsZSgxNDU1LCAxMTgsIDQ0KTtcbiAgICBnLmxpbmVTdHlsZSg0LCAweGY1OWUwYiwgMSk7XG4gICAgZy5zdHJva2VDaXJjbGUoMTQ1NSwgMTE4LCA0NCk7XG5cbiAgICAvLyBEcmF3IExvYmJ5IEJ1aWxkaW5ncyAmIEdyYXNzIEdyb3VuZCBpZiBpbiBMb2JieVxuICAgIGlmICh0aGlzLmJsdWVwcmludC5pc0xvYmJ5KSB7XG4gICAgICB0aGlzLmRyYXdMb2JieVN0cnVjdHVyZXMoZywgc25hcCk7XG4gICAgfVxuXG4gICAgY29uc3QgcGxhdE1hcCA9IG5ldyBNYXAoc25hcC5wbGF0Zm9ybXMubWFwKChwKSA9PiBbcC5pZCwgcF0pKTtcbiAgICBjb25zdCBzYXdNYXAgPSBuZXcgTWFwKHNuYXAuc2F3cy5tYXAoKHMpID0+IFtzLmlkLCBzXSkpO1xuICAgIGNvbnN0IGxhc2VyTWFwID0gbmV3IE1hcChzbmFwLmxhc2Vycy5tYXAoKGwpID0+IFtsLmlkLCBsXSkpO1xuICAgIGNvbnN0IHN3TWFwID0gbmV3IE1hcChzbmFwLnN3aXRjaGVzLm1hcCgocykgPT4gW3MuaWQsIHNdKSk7XG5cbiAgICAvLyAxLiBNb3ZpbmcgcGxhdGZvcm0gcmFpbCB0cmFja3MgKGJlaGluZCBwbGF0Zm9ybXMpXG4gICAgZm9yIChjb25zdCBwbGF0IG9mIHRoaXMuYmx1ZXByaW50LnBsYXRmb3Jtcykge1xuICAgICAgaWYgKHBsYXQua2luZCA9PT0gJ21vdmluZycgJiYgcGxhdC5tb3ZlUmFuZ2UpIHtcbiAgICAgICAgY29uc3QgY3ggPSBwbGF0LnggKyBwbGF0LncgLyAyO1xuICAgICAgICBjb25zdCBjeSA9IHBsYXQueSArIHBsYXQuaCAvIDI7XG4gICAgICAgIGcubGluZVN0eWxlKDUsIDB4MzM0MTU1LCAwLjQ1KTtcbiAgICAgICAgaWYgKHBsYXQubW92ZUF4aXMgPT09ICd5Jykge1xuICAgICAgICAgIGcubGluZUJldHdlZW4oY3gsIGN5IC0gcGxhdC5tb3ZlUmFuZ2UsIGN4LCBjeSArIHBsYXQubW92ZVJhbmdlKTtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweDQ3NTU2OSwgMC44KTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUoY3gsIGN5IC0gcGxhdC5tb3ZlUmFuZ2UsIDYpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShjeCwgY3kgKyBwbGF0Lm1vdmVSYW5nZSwgNik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihjeCAtIHBsYXQubW92ZVJhbmdlLCBjeSwgY3ggKyBwbGF0Lm1vdmVSYW5nZSwgY3kpO1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4NDc1NTY5LCAwLjgpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShjeCAtIHBsYXQubW92ZVJhbmdlLCBjeSwgNik7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKGN4ICsgcGxhdC5tb3ZlUmFuZ2UsIGN5LCA2KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIExhZGRlcnNcbiAgICBmb3IgKGNvbnN0IGxhZCBvZiB0aGlzLmJsdWVwcmludC5sYWRkZXJzKSB7XG4gICAgICBnLmxpbmVTdHlsZSg1LCAweDkyNDAwZSwgMSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGxhZC54ICsgNSwgbGFkLnksIGxhZC54ICsgNSwgbGFkLnkgKyBsYWQuaCk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGxhZC54ICsgbGFkLncgLSA1LCBsYWQueSwgbGFkLnggKyBsYWQudyAtIDUsIGxhZC55ICsgbGFkLmgpO1xuICAgICAgZy5saW5lU3R5bGUoNCwgMHhmYmJmMjQsIDEpO1xuICAgICAgZm9yIChsZXQgcnkgPSBsYWQueSArIDE0OyByeSA8IGxhZC55ICsgbGFkLmg7IHJ5ICs9IDIwKSB7XG4gICAgICAgIGcubGluZUJldHdlZW4obGFkLnggKyA1LCByeSwgbGFkLnggKyBsYWQudyAtIDUsIHJ5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBQbGF0Zm9ybXMgKGJyaWdodCBjYXJ0b29uIHN0eWxlIHdpdGggY3Jpc3AgYm9sZCBvdXRsaW5lcyEpXG4gICAgZm9yIChjb25zdCBwbGF0IG9mIHRoaXMuYmx1ZXByaW50LnBsYXRmb3Jtcykge1xuICAgICAgaWYgKHBsYXQuaWQgPT09ICdsb2JieV9ncm91bmQnKSBjb250aW51ZTsgLy8gRHJhd24gYXMgbHVzaCBncmFzcy9lYXJ0aCBpbiBkcmF3TG9iYnlTdHJ1Y3R1cmVzXG5cbiAgICAgIGNvbnN0IGR5biA9IHBsYXRNYXAuZ2V0KHBsYXQuaWQpO1xuICAgICAgY29uc3QgeCA9IGR5biA/IGR5bi5jdXJyWCA6IHBsYXQueDtcbiAgICAgIGNvbnN0IHkgPSBkeW4gPyBkeW4uY3VyclkgOiBwbGF0Lnk7XG4gICAgICBjb25zdCBhY3RpdmUgPSBkeW4gPyBkeW4uYWN0aXZlIDogcGxhdC5hY3RpdmU7XG4gICAgICBjb25zdCBhbmdsZSA9IGR5biA/IGR5bi5hbmdsZSA6IDA7XG4gICAgICBjb25zdCBmYWxsU3RhdGUgPSBkeW4gPyBkeW4uZmFsbFN0YXRlIDogJ2lkbGUnO1xuICAgICAgY29uc3QgcGFsID0gQ09MT1JfUEFMRVRURVtwbGF0LmNvbG9yXTtcblxuICAgICAgaWYgKCFhY3RpdmUpIHtcbiAgICAgICAgZy5saW5lU3R5bGUoMywgcGFsLmZpbGwsIDAuMzgpO1xuICAgICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIHBsYXQudywgcGxhdC5oLCA3KTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHNoYWtlWCA9IGZhbGxTdGF0ZSA9PT0gJ3NoYWtpbmcnID8gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNiA6IDA7XG4gICAgICBjb25zdCBkcmF3WCA9IHggKyBzaGFrZVg7XG4gICAgICBjb25zdCBkcmF3WSA9IHk7XG5cbiAgICAgIGlmIChwbGF0LmtpbmQgPT09ICdvbmVfd2F5X3dhbGwnKSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MzhiZGY4LCAwLjQ1KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoZHJhd1gsIGRyYXdZLCBwbGF0LncsIHBsYXQuaCwgNSk7XG4gICAgICAgIGcubGluZVN0eWxlKDMsIDB4MDI4NGM3LCAxKTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChkcmF3WCwgZHJhd1ksIHBsYXQudywgcGxhdC5oLCA1KTtcbiAgICAgICAgY29uc3QgbWlkWSA9IGRyYXdZICsgcGxhdC5oIC8gMjtcbiAgICAgICAgZy5saW5lU3R5bGUoMy41LCAweGZmZmZmZiwgMSk7XG4gICAgICAgIGcubGluZUJldHdlZW4oZHJhd1ggKyA0LCBtaWRZIC0gMTAsIGRyYXdYICsgcGxhdC53IC0gMywgbWlkWSk7XG4gICAgICAgIGcubGluZUJldHdlZW4oZHJhd1ggKyBwbGF0LncgLSAzLCBtaWRZLCBkcmF3WCArIDQsIG1pZFkgKyAxMCk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAocGxhdC5raW5kID09PSAncm90YXRpbmcnKSB7XG4gICAgICAgIGNvbnN0IGN4ID0gZHJhd1ggKyBwbGF0LncgLyAyO1xuICAgICAgICBjb25zdCBjeSA9IGRyYXdZICsgcGxhdC5oIC8gMjtcbiAgICAgICAgY29uc3QgaHcgPSBwbGF0LncgLyAyO1xuICAgICAgICBjb25zdCBoaCA9IHBsYXQuaCAvIDI7XG4gICAgICAgIGNvbnN0IGNvcyA9IE1hdGguY29zKGFuZ2xlKTtcbiAgICAgICAgY29uc3Qgc2luID0gTWF0aC5zaW4oYW5nbGUpO1xuICAgICAgICBjb25zdCBwdHMgPSBbXG4gICAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoY3ggKyAoLWh3ICogY29zIC0gLWhoICogc2luKSwgY3kgKyAoLWh3ICogc2luICsgLWhoICogY29zKSksXG4gICAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoY3ggKyAoaHcgKiBjb3MgLSAtaGggKiBzaW4pLCBjeSArIChodyAqIHNpbiArIC1oaCAqIGNvcykpLFxuICAgICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGN4ICsgKGh3ICogY29zIC0gaGggKiBzaW4pLCBjeSArIChodyAqIHNpbiArIGhoICogY29zKSksXG4gICAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoY3ggKyAoLWh3ICogY29zIC0gaGggKiBzaW4pLCBjeSArICgtaHcgKiBzaW4gKyBoaCAqIGNvcykpLFxuICAgICAgICBdO1xuICAgICAgICBnLmZpbGxTdHlsZShwYWwuZmlsbCwgMSk7XG4gICAgICAgIGcuZmlsbFBvaW50cyhwdHMsIHRydWUpO1xuICAgICAgICBnLmxpbmVTdHlsZSgzLjUsIDB4MWUyOTNiLCAxKTtcbiAgICAgICAgZy5zdHJva2VQb2ludHMocHRzLCB0cnVlKTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZWYwOGEsIDEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUoY3gsIGN5LCA4KTtcbiAgICAgICAgZy5saW5lU3R5bGUoMi41LCAweDFlMjkzYiwgMSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgOCk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBTb2Z0IGRyb3Agc2hhZG93IGZvciBwb3AgY2FydG9vbiBkZXB0aFxuICAgICAgZy5maWxsU3R5bGUoMHgwZjE3MmEsIDAuMTgpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoZHJhd1ggKyAzLCBkcmF3WSArIDUsIHBsYXQudywgcGxhdC5oLCA3KTtcblxuICAgICAgLy8gUGxhdGZvcm0gZmlsbFxuICAgICAgbGV0IGFscGhhID0gMTtcbiAgICAgIGlmIChwbGF0LmtpbmQgPT09ICdkaXNhcHBlYXJpbmcnKSB7XG4gICAgICAgIGNvbnN0IGN5Y2xlID0gKHRoaXMuZWxhcHNlZCArIChwbGF0LnBoYXNlID8/IDApKSAlIDQuMjtcbiAgICAgICAgaWYgKGN5Y2xlID4gMi4xNSAmJiBjeWNsZSA8IDIuNzUpIHtcbiAgICAgICAgICBhbHBoYSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMyKSA+IDAgPyAxIDogMC40NTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgZy5maWxsU3R5bGUocGFsLmZpbGwsIGFscGhhKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGRyYXdYLCBkcmF3WSwgcGxhdC53LCBwbGF0LmgsIDcpO1xuXG4gICAgICAvLyBHbG9zc3kgY2FydG9vbiB0b3AgaGlnaGxpZ2h0XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgcGxhdC5jb2xvciA9PT0gJ2JsYWNrJyA/IDAuMTggOiAwLjM4KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGRyYXdYICsgNCwgZHJhd1kgKyAzLCBwbGF0LncgLSA4LCA2LCAzKTtcblxuICAgICAgLy8gQm9sZCBjYXJ0b29uIGluayBvdXRsaW5lXG4gICAgICBnLmxpbmVTdHlsZSgzLjUsIDB4MWUyOTNiLCAxKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoZHJhd1gsIGRyYXdZLCBwbGF0LncsIHBsYXQuaCwgNyk7XG5cbiAgICAgIC8vIEdpbW1pY2sgb3ZlcmxheXNcbiAgICAgIGlmIChwbGF0LmtpbmQgPT09ICdjb252ZXlvcicpIHtcbiAgICAgICAgY29uc3QgZGlyID0gKHBsYXQuY29udmV5b3JTcGVlZCA/PyAxMjApID49IDAgPyAxIDogLTE7XG4gICAgICAgIGNvbnN0IHNjcm9sbCA9ICgodGhpcy5lbGFwc2VkICogNzUgKiBkaXIpICUgMjQgKyAyNCkgJSAyNDtcbiAgICAgICAgZy5saW5lU3R5bGUoMywgMHgxZTI5M2IsIDAuODUpO1xuICAgICAgICBmb3IgKGxldCBjeCA9IGRyYXdYICsgMTAgKyBzY3JvbGw7IGN4IDwgZHJhd1ggKyBwbGF0LncgLSAxMDsgY3ggKz0gMjQpIHtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKGN4IC0gNSAqIGRpciwgZHJhd1kgKyA3LCBjeCArIDQgKiBkaXIsIGRyYXdZICsgcGxhdC5oIC8gMik7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihjeCArIDQgKiBkaXIsIGRyYXdZICsgcGxhdC5oIC8gMiwgY3ggLSA1ICogZGlyLCBkcmF3WSArIHBsYXQuaCAtIDcpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHBsYXQua2luZCA9PT0gJ2ljZScpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhiYWU2ZmQsIDAuOCk7XG4gICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGRyYXdYICsgMywgZHJhd1kgKyAyLCBwbGF0LncgLSA2LCAxMCwgNCk7XG4gICAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhmZmZmZmYsIDAuOTUpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKGRyYXdYICsgMTQsIGRyYXdZICsgMTUsIGRyYXdYICsgMzgsIGRyYXdZICsgNyk7XG4gICAgICAgIGcubGluZUJldHdlZW4oZHJhd1ggKyA2OCwgZHJhd1kgKyAxNiwgZHJhd1ggKyA5NCwgZHJhd1kgKyA3KTtcbiAgICAgIH0gZWxzZSBpZiAocGxhdC5raW5kID09PSAnbW92aW5nJykge1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGRyYXdYICsgMTIsIGRyYXdZICsgcGxhdC5oIC8gMiwgNC41KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGRyYXdYICsgcGxhdC53IC0gMTIsIGRyYXdZICsgcGxhdC5oIC8gMiwgNC41KTtcbiAgICAgIH0gZWxzZSBpZiAocGxhdC5raW5kID09PSAnZmFsbGluZycpIHtcbiAgICAgICAgZy5saW5lU3R5bGUoMi41LCAweDFlMjkzYiwgMC43NSk7XG4gICAgICAgIGcubGluZUJldHdlZW4oZHJhd1ggKyBwbGF0LncgKiAwLjM1LCBkcmF3WSArIDIsIGRyYXdYICsgcGxhdC53ICogMC40MiwgZHJhd1kgKyBwbGF0LmggLSAyKTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihkcmF3WCArIHBsYXQudyAqIDAuNjUsIGRyYXdZICsgMiwgZHJhd1ggKyBwbGF0LncgKiAwLjU4LCBkcmF3WSArIHBsYXQuaCAtIDIpO1xuICAgICAgfSBlbHNlIGlmIChwbGF0LmtpbmQgPT09ICdkb29yJykge1xuICAgICAgICBnLmxpbmVTdHlsZSgzLCAweGZlZjA4YSwgMC45NSk7XG4gICAgICAgIGZvciAobGV0IGR5ID0gZHJhd1kgKyAxMjsgZHkgPCBkcmF3WSArIHBsYXQuaCAtIDg7IGR5ICs9IDE4KSB7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihkcmF3WCArIDQsIGR5LCBkcmF3WCArIHBsYXQudyAtIDQsIGR5ICsgOCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBXYWxsLWtpY2sgY2hpbW5leSBhcnJvd3NcbiAgICBpZiAoIXRoaXMuYmx1ZXByaW50LmlzTG9iYnkpIHtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4ZmZmZmZmLCAwLjU1KTtcbiAgICAgIGZvciAobGV0IHd5ID0gNTYwOyB3eSA+PSA0MjA7IHd5IC09IDQ1KSB7XG4gICAgICAgIGcubGluZUJldHdlZW4oMTQ3OCwgd3ksIDE0OTIsIHd5IC0gMTQpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKDE0OTIsIHd5IC0gMTQsIDE1MDYsIHd5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBTcGlubmluZyBCdXp6c2F3c1xuICAgIGZvciAoY29uc3Qgc2F3IG9mIHRoaXMuYmx1ZXByaW50LnNhd3MpIHtcbiAgICAgIGNvbnN0IGR5biA9IHNhd01hcC5nZXQoc2F3LmlkKTtcbiAgICAgIGNvbnN0IHN4ID0gZHluID8gZHluLmN1cnJYIDogc2F3Lng7XG4gICAgICBjb25zdCBzeSA9IGR5biA/IGR5bi5jdXJyWSA6IHNhdy55O1xuICAgICAgY29uc3QgYW5nID0gZHluID8gZHluLmFuZ2xlIDogMDtcblxuICAgICAgLy8gVHJhY2sgbGluZVxuICAgICAgaWYgKHNhdy5tb3ZlUmFuZ2UpIHtcbiAgICAgICAgZy5saW5lU3R5bGUoNCwgMHgzMzQxNTUsIDAuNCk7XG4gICAgICAgIGlmIChzYXcubW92ZUF4aXMgPT09ICd5Jykge1xuICAgICAgICAgIGcubGluZUJldHdlZW4oc2F3LngsIHNhdy55IC0gc2F3Lm1vdmVSYW5nZSwgc2F3LngsIHNhdy55ICsgc2F3Lm1vdmVSYW5nZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihzYXcueCAtIHNhdy5tb3ZlUmFuZ2UsIHNhdy55LCBzYXcueCArIHNhdy5tb3ZlUmFuZ2UsIHNhdy55KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBNZXRhbGxpYyBzYXcgdGVldGhcbiAgICAgIGNvbnN0IHRlZXRoID0gMTA7XG4gICAgICBjb25zdCBwdHM6IFBoYXNlci5NYXRoLlZlY3RvcjJbXSA9IFtdO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0ZWV0aCAqIDI7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gYW5nICsgKGkgKiBNYXRoLlBJKSAvIHRlZXRoO1xuICAgICAgICBjb25zdCByYWQgPSBpICUgMiA9PT0gMCA/IHNhdy5yICsgNSA6IHNhdy5yIC0gNDtcbiAgICAgICAgcHRzLnB1c2gobmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoc3ggKyBNYXRoLmNvcyhhKSAqIHJhZCwgc3kgKyBNYXRoLnNpbihhKSAqIHJhZCkpO1xuICAgICAgfVxuICAgICAgZy5maWxsU3R5bGUoMHhlMmU4ZjAsIDEpO1xuICAgICAgZy5maWxsUG9pbnRzKHB0cywgdHJ1ZSk7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweDFlMjkzYiwgMSk7XG4gICAgICBnLnN0cm9rZVBvaW50cyhwdHMsIHRydWUpO1xuXG4gICAgICAvLyBSZWQtb3JhbmdlIGh1YlxuICAgICAgZy5maWxsU3R5bGUoMHhlZjQ0NDQsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHN4LCBzeSwgc2F3LnIgKiAwLjQyKTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHgxZTI5M2IsIDEpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoc3gsIHN5LCBzYXcuciAqIDAuNDIpO1xuICAgIH1cblxuICAgIC8vIDUuIFNwaWtlc1xuICAgIGZvciAoY29uc3Qgc3Agb2YgdGhpcy5ibHVlcHJpbnQuc3Bpa2VzKSB7XG4gICAgICBjb25zdCB0ZWV0aCA9IE1hdGgubWF4KDMsIE1hdGguZmxvb3Ioc3AudyAvIDE1KSk7XG4gICAgICBjb25zdCB0dyA9IHNwLncgLyB0ZWV0aDtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZjFmNWY5LCAxKTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHgxZTI5M2IsIDEpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0ZWV0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHN4ID0gc3AueCArIGkgKiB0dztcbiAgICAgICAgZy5maWxsVHJpYW5nbGUoc3gsIHNwLnkgKyBzcC5oLCBzeCArIHR3IC8gMiwgc3AueSwgc3ggKyB0dywgc3AueSArIHNwLmgpO1xuICAgICAgICBnLnN0cm9rZVRyaWFuZ2xlKHN4LCBzcC55ICsgc3AuaCwgc3ggKyB0dyAvIDIsIHNwLnksIHN4ICsgdHcsIHNwLnkgKyBzcC5oKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBMYXNlcnNcbiAgICBmb3IgKGNvbnN0IGwgb2YgdGhpcy5ibHVlcHJpbnQubGFzZXJzKSB7XG4gICAgICBjb25zdCBkeW4gPSBsYXNlck1hcC5nZXQobC5pZCk7XG4gICAgICBjb25zdCBhY3RpdmUgPSBkeW4gPyBkeW4uYWN0aXZlIDogbC5hY3RpdmU7XG4gICAgICBjb25zdCB3YXJuaW5nID0gZHluID8gZHluLndhcm5pbmcgOiBsLndhcm5pbmc7XG5cbiAgICAgIGcuZmlsbFN0eWxlKDB4NDc1NTY5LCAxKTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHgwZjE3MmEsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGwueDEsIGwueTEsIDkpO1xuICAgICAgZy5zdHJva2VDaXJjbGUobC54MSwgbC55MSwgOSk7XG4gICAgICBnLmZpbGxDaXJjbGUobC54MiwgbC55MiwgOSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShsLngyLCBsLnkyLCA5KTtcblxuICAgICAgaWYgKGFjdGl2ZSkge1xuICAgICAgICBnLmxpbmVTdHlsZSgxMCwgMHhlZjQ0NDQsIDAuMzUpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKGwueDEsIGwueTEsIGwueDIsIGwueTIpO1xuICAgICAgICBnLmxpbmVTdHlsZSg0LjUsIDB4ZmYyYTU1LCAxKTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihsLngxLCBsLnkxLCBsLngyLCBsLnkyKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMS41LCAweGZmZmZmZiwgMC45NSk7XG4gICAgICAgIGcubGluZUJldHdlZW4obC54MSwgbC55MSwgbC54MiwgbC55Mik7XG4gICAgICB9IGVsc2UgaWYgKHdhcm5pbmcpIHtcbiAgICAgICAgY29uc3QgYmxpbmsgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyOCkgPiAwID8gMC44NSA6IDAuMjU7XG4gICAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhmOTczMTYsIGJsaW5rKTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihsLngxLCBsLnkxLCBsLngyLCBsLnkyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA3LiBXYXJwIFBvcnRhbHNcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy5ibHVlcHJpbnQud2FycHMpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDUpICogMC4xMjtcbiAgICAgIGcuZmlsbFN0eWxlKHcuY29sb3JIZXgsIDAuMjgpO1xuICAgICAgZy5maWxsQ2lyY2xlKHcueCwgdy55LCAyNiAqIHB1bHNlKTtcbiAgICAgIGcubGluZVN0eWxlKDQsIHcuY29sb3JIZXgsIDEpO1xuICAgICAgZy5zdHJva2VDaXJjbGUody54LCB3LnksIDIwICogcHVsc2UpO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZmZmZmZiwgMC45KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHcueCwgdy55LCAxMSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIHcuY29sb3JIZXgsIDAuNjUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUody50YXJnZXRYLCB3LnRhcmdldFksIDE0KTtcbiAgICB9XG5cbiAgICAvLyA4LiBTd2l0Y2hlc1xuICAgIGZvciAoY29uc3Qgc3cgb2YgdGhpcy5ibHVlcHJpbnQuc3dpdGNoZXMpIHtcbiAgICAgIGNvbnN0IGR5biA9IHN3TWFwLmdldChzdy5pZCk7XG4gICAgICBjb25zdCBwcmVzc2VkID0gZHluID8gZHluLnByZXNzZWQgOiBzdy5wcmVzc2VkO1xuICAgICAgZy5maWxsU3R5bGUocHJlc3NlZCA/IDB4MjJjNTVlIDogMHhlZjQ0NDQsIDEpO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweDFlMjkzYiwgMSk7XG4gICAgICBjb25zdCBoID0gcHJlc3NlZCA/IDUgOiBzdy5oO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3Qoc3cueCwgc3cueSArIChzdy5oIC0gaCksIHN3LncsIGgsIDQpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChzdy54LCBzdy55ICsgKHN3LmggLSBoKSwgc3cudywgaCwgNCk7XG4gICAgfVxuXG4gICAgLy8gOS4gU3luYyBUcmFtcG9saW5lcywgQ3JhdGVzLCBDaGVja3BvaW50cywgQ29pbnNcbiAgICBmb3IgKGNvbnN0IHRyIG9mIHNuYXAudHJhbXBvbGluZXMpIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy50cmFtcG9saW5lU3ByaXRlcy5nZXQodHIuaWQpO1xuICAgICAgaWYgKHNwKSB7XG4gICAgICAgIGNvbnN0IHN0cmV0Y2ggPSAxICsgdHIuYm91bmNlQW5pbSAqIDAuMzU7XG4gICAgICAgIHNwLnNldFNjYWxlKDAuMiAvIE1hdGguc3FydChzdHJldGNoKSwgMC4yICogc3RyZXRjaCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBjciBvZiBzbmFwLmNyYXRlcykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmNyYXRlU3ByaXRlcy5nZXQoY3IuaWQpO1xuICAgICAgaWYgKHNwKSBzcC5zZXRQb3NpdGlvbihjci54ICsgMjAsIGNyLnkgKyAyMCk7XG4gICAgfVxuXG4gICAgY29uc3QgbG9jYWxQbGF5ZXIgPSBzbmFwLnBsYXllcnMuZmluZCgocCkgPT4gcC5pZCA9PT0gdGhpcy5uZXQubG9jYWxQbGF5ZXJJZCk7XG4gICAgY29uc3QgYWN0aXZlQ3BJZCA9IGxvY2FsUGxheWVyPy5jaGVja3BvaW50SWQgPz8gMDtcbiAgICBmb3IgKGNvbnN0IFtjcElkLCBzcF0gb2YgdGhpcy5jaGVja3BvaW50U3ByaXRlcy5lbnRyaWVzKCkpIHtcbiAgICAgIHNwLnNldEZyYW1lKGFjdGl2ZUNwSWQgPj0gY3BJZCA/IDEgOiAwKTtcbiAgICB9XG5cbiAgICBjb25zdCBjb2xsZWN0ZWRCeUxvY2FsID0gbmV3IFNldChsb2NhbFBsYXllcj8uY29sbGVjdGVkQ29pbklkcyA/PyBbXSk7XG4gICAgZm9yIChjb25zdCBbY29pbklkLCBzcF0gb2YgdGhpcy5jb2luU3ByaXRlcy5lbnRyaWVzKCkpIHtcbiAgICAgIGNvbnN0IHZpc2libGUgPSAhY29sbGVjdGVkQnlMb2NhbC5oYXMoY29pbklkKTtcbiAgICAgIHNwLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgICBpZiAodmlzaWJsZSkge1xuICAgICAgICBzcC5zZXRTY2FsZSgwLjEyNSAqICgwLjg1ICsgTWF0aC5hYnMoTWF0aC5jb3ModGhpcy5lbGFwc2VkICogMy4yICsgY29pbklkKSkgKiAwLjI1KSwgMC4xMjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDEwLiBTeW5jIEN1dGUgQW5pbWFsIFBsYXllcnNcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBzbmFwLnBsYXllcnMuZm9yRWFjaCgocCwgaWR4KSA9PiB7XG4gICAgICBpZiAocC5pc1NwZWN0YXRvcikgcmV0dXJuO1xuICAgICAgYWN0aXZlSWRzLmFkZChwLmlkKTtcbiAgICAgIGxldCB2aXMgPSB0aGlzLnBsYXllclZpc3VhbHMuZ2V0KHAuaWQpO1xuICAgICAgaWYgKCF2aXMpIHtcbiAgICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKHAueCwgcC55LCAnYW5pbWFsX2lkbGUnKTtcbiAgICAgICAgc3ByaXRlLnNldE9yaWdpbigwLjUsIDEpO1xuICAgICAgICBzcHJpdGUuc2V0U2NhbGUoSURMRV9TQ0FMRSk7XG4gICAgICAgIHNwcml0ZS5zZXREZXB0aCgyMCk7XG4gICAgICAgIGlmIChwLmNvbG9ySGV4ICE9PSAweGZmZmZmZikge1xuICAgICAgICAgIHNwcml0ZS5zZXRUaW50KHAuY29sb3JIZXgpO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgaXNNZSA9IHAuaWQgPT09IHRoaXMubmV0LmxvY2FsUGxheWVySWQ7XG4gICAgICAgIGNvbnN0IG5hbWVUZXh0ID0gdGhpcy5hZGQudGV4dChwLngsIHAueSAtIDcyLCBwLm5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBcIidDaGFrcmEgUGV0Y2gnLCAnSGlyYWdpbm8gS2FrdSBHb3RoaWMgUHJvTicsIHNhbnMtc2VyaWZcIixcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiBpc01lID8gJyMwZjE3MmEnIDogJyNmZmZmZmYnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogaXNNZSA/ICcjZmVmMDhhJyA6ICdyZ2JhKDE1LCAyMywgNDIsIDAuODIpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgfSk7XG4gICAgICAgIG5hbWVUZXh0LnNldE9yaWdpbigwLjUsIDEpO1xuICAgICAgICBuYW1lVGV4dC5zZXREZXB0aCgyNCk7XG5cbiAgICAgICAgY29uc3QgYmFkZ2VUZXh0ID0gdGhpcy5hZGQudGV4dChwLngsIHAueSAtIDk2LCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IFwiJ1NwYWNlIE1vbm8nLCBtb25vc3BhY2VcIixcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2RjMjYyNicsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICAgIH0pO1xuICAgICAgICBiYWRnZVRleHQuc2V0T3JpZ2luKDAuNSwgMSk7XG4gICAgICAgIGJhZGdlVGV4dC5zZXREZXB0aCgyNik7XG4gICAgICAgIGJhZGdlVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgICB2aXMgPSB7XG4gICAgICAgICAgc3ByaXRlLFxuICAgICAgICAgIG5hbWVUZXh0LFxuICAgICAgICAgIGJhZGdlVGV4dCxcbiAgICAgICAgICBzbW9vdGhYOiBwLngsXG4gICAgICAgICAgc21vb3RoWTogcC55LFxuICAgICAgICAgIHNxdWFzaFg6IDEsXG4gICAgICAgICAgc3F1YXNoWTogMSxcbiAgICAgICAgICB3YXNPbkdyb3VuZDogcC5vbkdyb3VuZCxcbiAgICAgICAgICB3YXNEYXNoaW5nOiBwLmRhc2hpbmcsXG4gICAgICAgIH07XG4gICAgICAgIHRoaXMucGxheWVyVmlzdWFscy5zZXQocC5pZCwgdmlzKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QocC54IC0gdmlzLnNtb290aFgsIHAueSAtIHZpcy5zbW9vdGhZKTtcbiAgICAgIGlmIChkaXN0ID4gMTQwKSB7XG4gICAgICAgIHZpcy5zbW9vdGhYID0gcC54O1xuICAgICAgICB2aXMuc21vb3RoWSA9IHAueTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGxlcnAgPSBNYXRoLm1pbigxLCBkdCAqIDI0KTtcbiAgICAgICAgdmlzLnNtb290aFggKz0gKHAueCAtIHZpcy5zbW9vdGhYKSAqIGxlcnA7XG4gICAgICAgIHZpcy5zbW9vdGhZICs9IChwLnkgLSB2aXMuc21vb3RoWSkgKiBsZXJwO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnVwZGF0ZVBsYXllclZpc3VhbCh2aXMsIHAsIGlkeCwgc25hcCwgZHQpO1xuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCBbcGlkLCB2aXNdIG9mIHRoaXMucGxheWVyVmlzdWFscy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlSWRzLmhhcyhwaWQpKSB7XG4gICAgICAgIHZpcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB2aXMubmFtZVRleHQuZGVzdHJveSgpO1xuICAgICAgICB2aXMuYmFkZ2VUZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wbGF5ZXJWaXN1YWxzLmRlbGV0ZShwaWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDExLiBGWCBMYXllcjogRHVzdCBwdWZmcywgTnVtYmVyIEZyYWdtZW50cyAmIEZsYXNoXG4gICAgY29uc3QgZnggPSB0aGlzLmZ4R3JhcGhpY3M7XG4gICAgZnguY2xlYXIoKTtcblxuICAgIC8vIExvY2FsIHBsYXllciBnbG93aW5nIGhpZ2hsaWdodCByaW5nIHVuZGVyIGZlZXRcbiAgICBpZiAobG9jYWxQbGF5ZXIgJiYgIWxvY2FsUGxheWVyLmlzU3BlY3RhdG9yICYmICFsb2NhbFBsYXllci5lbGltaW5hdGVkKSB7XG4gICAgICBjb25zdCBsdmlzID0gdGhpcy5wbGF5ZXJWaXN1YWxzLmdldChsb2NhbFBsYXllci5pZCk7XG4gICAgICBpZiAobHZpcykge1xuICAgICAgICBmeC5saW5lU3R5bGUoMywgMHgwZWE1ZTksIDAuODUpO1xuICAgICAgICBmeC5zdHJva2VFbGxpcHNlKGx2aXMuc21vb3RoWCwgbHZpcy5zbW9vdGhZIC0gMiwgNDYsIDEyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5kdXN0UHVmZnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5kdXN0UHVmZnNbaV07XG4gICAgICBwdC54ICs9IHB0LnZ4ICogZHQ7XG4gICAgICBwdC55ICs9IHB0LnZ5ICogZHQ7XG4gICAgICBwdC5saWZlIC09IGR0O1xuICAgICAgaWYgKHB0LmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLmR1c3RQdWZmcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgYSA9IE1hdGgubWF4KDAsIHB0LmxpZmUgLyBwdC5tYXhMaWZlKTtcbiAgICAgIGZ4LmZpbGxTdHlsZShwdC5jb2xvciwgYSAqIDAuODUpO1xuICAgICAgZnguZmlsbENpcmNsZShwdC54LCBwdC55LCBwdC5yICogYSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMubnVtYmVyRnJhZ21lbnRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBuZiA9IHRoaXMubnVtYmVyRnJhZ21lbnRzW2ldO1xuICAgICAgbmYudGV4dE9iai54ICs9IG5mLnZ4ICogZHQ7XG4gICAgICBuZi50ZXh0T2JqLnkgKz0gbmYudnkgKiBkdDtcbiAgICAgIG5mLnZ5ICs9IDQyMCAqIGR0O1xuICAgICAgbmYudGV4dE9iai5yb3RhdGlvbiArPSBuZi52ciAqIGR0O1xuICAgICAgbmYubGlmZSAtPSBkdDtcbiAgICAgIGlmIChuZi5saWZlIDw9IDApIHtcbiAgICAgICAgbmYudGV4dE9iai5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMubnVtYmVyRnJhZ21lbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBuZi50ZXh0T2JqLnNldEFscGhhKE1hdGgubWluKDEsIChuZi5saWZlIC8gbmYubWF4TGlmZSkgKiAxLjQpKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5yZWRGbGFzaEFscGhhID4gMCkge1xuICAgICAgdGhpcy5yZWRGbGFzaEFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy5yZWRGbGFzaEFscGhhIC0gZHQgKiAxLjUpO1xuICAgICAgZnguZmlsbFN0eWxlKDB4ZWY0NDQ0LCB0aGlzLnJlZEZsYXNoQWxwaGEpO1xuICAgICAgZnguZmlsbFJlY3QoLTEwMCwgLTEwMCwgV09STERfV0lEVEggKyAyMDAsIFdPUkxEX0hFSUdIVCArIDIwMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TG9iYnlTdHJ1Y3R1cmVzKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgc25hcDogV29ybGRTbmFwc2hvdCk6IHZvaWQge1xuICAgIC8vIDEuIEx1c2ggQ2FydG9vbiBHcmFzcyArIEVhcnRoIEdyb3VuZCAoeTogNzc1Li45MDApXG4gICAgZy5maWxsU3R5bGUoMHhiNDUzMDksIDEpO1xuICAgIGcuZmlsbFJlY3QoMCwgNzk1LCBXT1JMRF9XSURUSCwgMTEwKTtcbiAgICBnLmZpbGxTdHlsZSgweDkyNDAwZSwgMSk7XG4gICAgZy5maWxsUmVjdCgwLCA4NjgsIFdPUkxEX1dJRFRILCAzNik7XG4gICAgLy8gR3Jhc3MgdG9wIHN0cmlwXG4gICAgZy5maWxsU3R5bGUoMHg0YWRlODAsIDEpO1xuICAgIGcuZmlsbFJlY3QoMCwgNzc1LCBXT1JMRF9XSURUSCwgMjQpO1xuICAgIGcuZmlsbFN0eWxlKDB4ODZlZmFjLCAwLjgpO1xuICAgIGcuZmlsbFJlY3QoMCwgNzc1LCBXT1JMRF9XSURUSCwgOCk7XG4gICAgZy5saW5lU3R5bGUoNCwgMHgxZTI5M2IsIDEpO1xuICAgIGcubGluZUJldHdlZW4oMCwgNzc1LCBXT1JMRF9XSURUSCwgNzc1KTtcblxuICAgIC8vIDIuIExlZnQgU2lkZTogUlVMRSBNQUtFUiBCdWlsZGluZyAoeDogNTUuLjI3NSwgeTogNTQ1Li43NzUpXG4gICAgZy5maWxsU3R5bGUoMHg2MzY2ZjEsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KDU1LCA1NTUsIDIyMCwgMjIwLCAxNCk7XG4gICAgZy5saW5lU3R5bGUoNC41LCAweDFlMjkzYiwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCg1NSwgNTU1LCAyMjAsIDIyMCwgMTQpO1xuICAgIC8vIFBpdGNoZWQgY2FydG9vbiByb29mXG4gICAgZy5maWxsU3R5bGUoMHhmNDNmNWUsIDEpO1xuICAgIGcuZmlsbFRyaWFuZ2xlKDM1LCA1NjAsIDE2NSwgNDg4LCAyOTUsIDU2MCk7XG4gICAgZy5saW5lU3R5bGUoNC41LCAweDFlMjkzYiwgMSk7XG4gICAgZy5zdHJva2VUcmlhbmdsZSgzNSwgNTYwLCAxNjUsIDQ4OCwgMjk1LCA1NjApO1xuICAgIC8vIERvb3JcbiAgICBnLmZpbGxTdHlsZSgweDFlMjkzYiwgMC44NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoMTI4LCA3MDUsIDc0LCA3MCwgOCk7XG4gICAgZy5saW5lU3R5bGUoMywgMHhmZWYwOGEsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoMTI4LCA3MDUsIDc0LCA3MCwgOCk7XG5cbiAgICAvLyBVcGRhdGUgbGl2ZSBydWxlIHByb2dyZXNzIGZhY2FkZSB0ZXh0XG4gICAgaWYgKHRoaXMubG9iYnlSdWxlUHJvZ3Jlc3NUZXh0KSB7XG4gICAgICB0aGlzLmxvYmJ5UnVsZVByb2dyZXNzVGV4dC5zZXRUZXh0KGAke3NuYXAucnVsZVByb2dyZXNzQ291bnR9IC8gMTBgKTtcbiAgICB9XG5cbiAgICAvLyAzLiBSaWdodCBTaWRlOiBTVEFSVCBHYXRlICh4OiAxMzU1Li4xNTM1LCB5OiA1NjUuLjc3NSlcbiAgICBnLmZpbGxTdHlsZSgweGVmNDQ0NCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoMTM2MCwgNTY1LCAyNCwgMjEwLCA2KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgxNTA2LCA1NjUsIDI0LCAyMTAsIDYpO1xuICAgIGcuZmlsbFN0eWxlKDB4Zjk3MzE2LCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgxMzQ1LCA1NTgsIDIwMCwgOTUsIDE0KTtcbiAgICBnLmxpbmVTdHlsZSg0LjUsIDB4MWUyOTNiLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KDEzNjAsIDU2NSwgMjQsIDIxMCwgNik7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgxNTA2LCA1NjUsIDI0LCAyMTAsIDYpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoMTM0NSwgNTU4LCAyMDAsIDk1LCAxNCk7XG4gICAgLy8gR2xvd2luZyBhcmNod2F5IGludGVyaW9yXG4gICAgY29uc3QgcHVsc2UgPSAwLjI4ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNCkgKiAwLjE7XG4gICAgZy5maWxsU3R5bGUoMHhmZWYwOGEsIHB1bHNlKTtcbiAgICBnLmZpbGxSZWN0KDEzODYsIDY1NSwgMTE4LCAxMjApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQbGF5ZXJWaXN1YWwoXG4gICAgdmlzOiBQbGF5ZXJWaXN1YWwsXG4gICAgcDogUGxheWVyU2ltU3RhdGUsXG4gICAgaWR4OiBudW1iZXIsXG4gICAgc25hcDogV29ybGRTbmFwc2hvdCxcbiAgICBkdDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHNwID0gdmlzLnNwcml0ZTtcbiAgICBzcC5zZXRQb3NpdGlvbih2aXMuc21vb3RoWCwgdmlzLnNtb290aFkpO1xuICAgIHNwLnNldEZsaXBYKHAuZmFjaW5nIDwgMCk7XG5cbiAgICAvLyBUcmlnZ2VyIGNvbWljYWwgc3F1YXNoICYgc3RyZXRjaCBvbiB0YWtlb2ZmLCBsYW5kaW5nLCBkYXNoXG4gICAgaWYgKHZpcy53YXNPbkdyb3VuZCAmJiAhcC5vbkdyb3VuZCAmJiBwLnZ5IDwgLTEwMCkge1xuICAgICAgdmlzLnNxdWFzaFggPSAwLjgyO1xuICAgICAgdmlzLnNxdWFzaFkgPSAxLjI0O1xuICAgICAgdGhpcy5zcGF3bkR1c3QodmlzLnNtb290aFgsIHZpcy5zbW9vdGhZLCAweGZmZmZmZiwgNSk7XG4gICAgfSBlbHNlIGlmICghdmlzLndhc09uR3JvdW5kICYmIHAub25Hcm91bmQpIHtcbiAgICAgIHZpcy5zcXVhc2hYID0gMS4yNDtcbiAgICAgIHZpcy5zcXVhc2hZID0gMC43ODtcbiAgICAgIHRoaXMuc3Bhd25EdXN0KHZpcy5zbW9vdGhYLCB2aXMuc21vb3RoWSwgMHhlMmU4ZjAsIDQpO1xuICAgIH1cbiAgICBpZiAoIXZpcy53YXNEYXNoaW5nICYmIHAuZGFzaGluZykge1xuICAgICAgdmlzLnNxdWFzaFggPSAxLjM7XG4gICAgICB2aXMuc3F1YXNoWSA9IDAuODtcbiAgICAgIHRoaXMuc3Bhd25EdXN0KHZpcy5zbW9vdGhYLCB2aXMuc21vb3RoWSAtIDIyLCAweDM4YmRmOCwgNik7XG4gICAgfVxuICAgIHZpcy53YXNPbkdyb3VuZCA9IHAub25Hcm91bmQ7XG4gICAgdmlzLndhc0Rhc2hpbmcgPSBwLmRhc2hpbmc7XG5cbiAgICAvLyBTbW9vdGhseSByZWxheCBzcXVhc2gvc3RyZXRjaCBiYWNrIHRvIDFcbiAgICB2aXMuc3F1YXNoWCArPSAoMSAtIHZpcy5zcXVhc2hYKSAqIE1hdGgubWluKDEsIGR0ICogMTQpO1xuICAgIHZpcy5zcXVhc2hZICs9ICgxIC0gdmlzLnNxdWFzaFkpICogTWF0aC5taW4oMSwgZHQgKiAxNCk7XG5cbiAgICAvLyBBbmltYXRpb24gc3dpdGNoaW5nIHdpdGggbWF0Y2hlZCBzY2FsZSAoMjU2cHggaWRsZSB2cyA1MTJweCBydW4gc2hlZXQhKVxuICAgIGNvbnN0IHNwZWVkID0gTWF0aC5hYnMocC52eCk7XG4gICAgbGV0IGJhc2VTY2FsZSA9IElETEVfU0NBTEU7XG4gICAgaWYgKCFwLm9uR3JvdW5kICYmICFwLm9uTGFkZGVyKSB7XG4gICAgICBpZiAoc3AuYW5pbXMuaXNQbGF5aW5nKSBzcC5hbmltcy5zdG9wKCk7XG4gICAgICBzcC5zZXRUZXh0dXJlKCdhbmltYWxfcnVuJywgNik7XG4gICAgICBiYXNlU2NhbGUgPSBSVU5fU0NBTEU7XG4gICAgfSBlbHNlIGlmIChzcGVlZCA+IDI2KSB7XG4gICAgICBpZiAoc3AuYW5pbXMuY3VycmVudEFuaW0/LmtleSAhPT0gJ2FuaW1hbF9ydW5fbG9vcCcpIHtcbiAgICAgICAgc3AucGxheSgnYW5pbWFsX3J1bl9sb29wJywgdHJ1ZSk7XG4gICAgICB9XG4gICAgICBzcC5hbmltcy50aW1lU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChzcGVlZCAvIDIzMCwgMC43NSwgMS41NSk7XG4gICAgICBiYXNlU2NhbGUgPSBSVU5fU0NBTEU7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmIChzcC5hbmltcy5pc1BsYXlpbmcpIHNwLmFuaW1zLnN0b3AoKTtcbiAgICAgIHNwLnNldFRleHR1cmUoJ2FuaW1hbF9pZGxlJyk7XG4gICAgICBiYXNlU2NhbGUgPSBJRExFX1NDQUxFO1xuICAgIH1cblxuICAgIGNvbnN0IGNyb3VjaE11bHQgPSBwLmNyb3VjaGluZyA/IDAuNjggOiAxO1xuICAgIHNwLnNldFNjYWxlKGJhc2VTY2FsZSAqIHZpcy5zcXVhc2hYLCBiYXNlU2NhbGUgKiB2aXMuc3F1YXNoWSAqIGNyb3VjaE11bHQpO1xuICAgIHNwLnNldFJvdGF0aW9uKHAuZGFzaGluZyA/IHAuZmFjaW5nICogMC4xNCA6IChwLnZ4IC8gMzIwKSAqIDAuMDYpO1xuXG4gICAgLy8gVHJhbnNwYXJlbmN5IHN0YXRlc1xuICAgIGlmIChwLmVsaW1pbmF0ZWQpIHtcbiAgICAgIHNwLnNldEFscGhhKDAuMjgpO1xuICAgIH0gZWxzZSBpZiAocC5maW5pc2hlZCkge1xuICAgICAgc3Auc2V0QWxwaGEoMC44KTtcbiAgICB9IGVsc2UgaWYgKHAuZ3JhY2VUaW1lciA+IDAgJiYgc25hcC5waGFzZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBzcC5zZXRBbHBoYSgwLjU1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMjYpICogMC4zKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3Auc2V0QWxwaGEoMSk7XG4gICAgfVxuXG4gICAgLy8gT3ZlcmhlYWQgTmFtZXBsYXRlIChQMS9QMiArIG5hbWUgKyByZWFkeS9nb2FsKVxuICAgIGNvbnN0IGlzUmVhZHkgPSBzbmFwLnBoYXNlID09PSAnbG9iYnknICYmIHNuYXAucmVhZHlQbGF5ZXJJZHMuaW5jbHVkZXMocC5pZCk7XG4gICAgY29uc3Qgc3RhdHVzU3VmZml4ID1cbiAgICAgIHAuZmluaXNoZWQgPyAnIFx1MjYwNUdPQUwnIDogcC5lbGltaW5hdGVkID8gJyBcdTI3MTVcdTgxMzFcdTg0M0QnIDogaXNSZWFkeSA/ICcgXHUyNzEzJyA6ICcnO1xuICAgIGNvbnN0IHBUYWcgPSBgUCR7aWR4ICsgMX1gO1xuICAgIGNvbnN0IHByZWZpeCA9IHAuaXNCb3QgfHwgcC5uYW1lLnN0YXJ0c1dpdGgocFRhZykgPyAnJyA6IGAke3BUYWd9IGA7XG4gICAgdmlzLm5hbWVUZXh0LnNldFBvc2l0aW9uKHZpcy5zbW9vdGhYLCB2aXMuc21vb3RoWSAtIChwLmNyb3VjaGluZyA/IDUwIDogNzIpKTtcbiAgICB2aXMubmFtZVRleHQuc2V0VGV4dChgJHtwcmVmaXh9JHtwLm5hbWV9JHtzdGF0dXNTdWZmaXh9YCk7XG5cbiAgICAvLyBSZWNlbnQgVmlvbGF0aW9uIFRhZyAoT05MWSBydWxlIG51bWJlciEpXG4gICAgY29uc3QgbGF0ZXN0Rm9yUGxheWVyID0gWy4uLnNuYXAucmVjZW50VmlvbGF0aW9uc11cbiAgICAgIC5yZXZlcnNlKClcbiAgICAgIC5maW5kKCh2KSA9PiB2LnBsYXllcklkID09PSBwLmlkKTtcbiAgICBpZiAobGF0ZXN0Rm9yUGxheWVyICYmIHNuYXAucGhhc2UgPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgbnVtcyA9IGxhdGVzdEZvclBsYXllci5ydWxlTnVtYmVyc1xuICAgICAgICAubWFwKChuKSA9PiBgUlVMRSAke1N0cmluZyhuKS5wYWRTdGFydCgyLCAnMCcpfWApXG4gICAgICAgIC5qb2luKCcgJiAnKTtcbiAgICAgIHZpcy5iYWRnZVRleHQuc2V0VGV4dChudW1zKTtcbiAgICAgIHZpcy5iYWRnZVRleHQuc2V0UG9zaXRpb24odmlzLnNtb290aFgsIHZpcy5zbW9vdGhZIC0gOTgpO1xuICAgICAgdmlzLmJhZGdlVGV4dC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB2aXMuYmFkZ2VUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxufVxuIiwgImNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmV4cG9ydCBjb25zdCBQbGF0Zm9ybSA9IHtcbiAgYXN5bmMgbG9hZERhdGE8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICAgIHRyeSB7XG4gICAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2UpIHtcbiAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICAgICAgbmV3IFByb21pc2U8VD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShkZWZhdWx0VmFsdWUpLCA2MDApKSxcbiAgICAgICAgXSk7XG4gICAgICAgIHJldHVybiByZXMgPz8gZGVmYXVsdFZhbHVlO1xuICAgICAgfVxuICAgICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGBub3J1bGVzXyR7a2V5fWApO1xuICAgICAgaWYgKHJhdyAhPT0gbnVsbCkge1xuICAgICAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICBpZiAobWVtb3J5RmFsbGJhY2suaGFzKGtleSkpIHtcbiAgICAgICAgcmV0dXJuIG1lbW9yeUZhbGxiYWNrLmdldChrZXkpIGFzIFQ7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH0sXG5cbiAgYXN5bmMgc2F2ZURhdGE8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgbWVtb3J5RmFsbGJhY2suc2V0KGtleSwgdmFsdWUpO1xuICAgIHRyeSB7XG4gICAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2UpIHtcbiAgICAgICAgYXdhaXQgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShgbm9ydWxlc18ke2tleX1gLCBKU09OLnN0cmluZ2lmeSh2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU2FmZSBmYWxsYmFjayBpbiBzYW5kYm94ZWQgaWZyYW1lc1xuICAgIH1cbiAgfSxcblxuICBzZXRUb3VjaENvbnRyb2xzKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICBpZiAoIXdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkKSByZXR1cm47XG4gICAgICBpZiAoIWFjdGl2ZSkge1xuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5nYW1lcGFkLnNldENvbnRyb2xzKG51bGwpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB3aW5kb3cucGlsbG93Zm9ydC5nYW1lcGFkLnNldENvbnRyb2xzKHtcbiAgICAgICAgZHBhZDogJ3dhc2QnLFxuICAgICAgICBhOiB7IGxhYmVsOiAnXHUzMEI4XHUzMEUzXHUzMEYzXHUzMEQ3Jywga2V5OiAnU3BhY2UnIH0sXG4gICAgICAgIGI6IHsgbGFiZWw6ICdcdTMwQzBcdTMwQzNcdTMwQjdcdTMwRTUnLCBrZXk6ICdTaGlmdCcgfSxcbiAgICAgICAgeDogeyBsYWJlbDogJ1x1MzA1N1x1MzA4M1x1MzA0Q1x1MzA4MCcsIGtleTogJ1MnIH0sXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBpZiBnYW1lcGFkIFNESyBub3QgbG9hZGVkXG4gICAgfVxuICB9LFxufTtcbiIsICJ0eXBlIFNmeEtleSA9XG4gIHwgJ2p1bXAnXG4gIHwgJ2Rhc2gnXG4gIHwgJ2NvaW4nXG4gIHwgJ2NoZWNrcG9pbnQnXG4gIHwgJ3Zpb2xhdGlvbidcbiAgfCAnYm91bmNlJ1xuICB8ICd3YXJwJ1xuICB8ICdnb2FsJ1xuICB8ICdjbGljayc7XG5cbmNvbnN0IFNGWF9QQVRIUzogUmVjb3JkPFNmeEtleSwgc3RyaW5nPiA9IHtcbiAganVtcDogJ2Fzc2V0cy9hdWRpby9zZnhfanVtcC53YXYnLFxuICBkYXNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9kYXNoLndhdicsXG4gIGNvaW46ICdhc3NldHMvYXVkaW8vc2Z4X2NvaW4ud2F2JyxcbiAgY2hlY2twb2ludDogJ2Fzc2V0cy9hdWRpby9zZnhfY2hlY2twb2ludC53YXYnLFxuICB2aW9sYXRpb246ICdhc3NldHMvYXVkaW8vc2Z4X3Zpb2xhdGlvbi53YXYnLFxuICBib3VuY2U6ICdhc3NldHMvYXVkaW8vc2Z4X2JvdW5jZS53YXYnLFxuICB3YXJwOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJwLndhdicsXG4gIGdvYWw6ICdhc3NldHMvYXVkaW8vc2Z4X2dvYWwud2F2JyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgU291bmRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeEtleSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwdWJsaWMgbXV0ZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5wcmVsb2FkU2Z4KCk7XG4gICAgICB9XG4gICAgICB0aGlzLmJnbUVsID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vYmdtX2xhYi5tcDMnKTtcbiAgICAgIHRoaXMuYmdtRWwubG9vcCA9IHRydWU7XG4gICAgICB0aGlzLmJnbUVsLnZvbHVtZSA9IDAuMjg7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcHJlbG9hZFNmeCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgZm9yIChjb25zdCBba2V5LCB1cmxdIG9mIE9iamVjdC5lbnRyaWVzKFNGWF9QQVRIUykgYXMgQXJyYXk8W1NmeEtleSwgc3RyaW5nXT4pIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKHVybCk7XG4gICAgICAgIGlmICghcmVzLm9rKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgYXJyID0gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IHRoaXMuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnIpO1xuICAgICAgICB0aGlzLmJ1ZmZlcnMuc2V0KGtleSwgYnVmKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmUgZmV0Y2gvZGVjb2RlIGZhaWx1cmVzXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZTtcbiAgICBpZiAodGhpcy5iZ21FbCkge1xuICAgICAgaWYgKG11dGUpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjU1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChrZXkpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBwbGF5YmFjayBlcnJvcnNcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHNvdW5kTWFuYWdlciA9IG5ldyBTb3VuZE1hbmFnZXIoKTtcbiIsICJpbXBvcnQgdHlwZSB7IFN0YWdlSWQsIFN0cnVjdHVyZWRSdWxlIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBSZXBsYXlSZWNvcmRlciwgVmlvbGF0aW9uQ2xpcCB9IGZyb20gJy4uL2dhbWUvcmVwbGF5UmVjb3JkZXInO1xuaW1wb3J0IHsgQ09MT1JfUEFMRVRURSwgY3JlYXRlU3RhZ2VCbHVlcHJpbnQsIFdPUkxEX0hFSUdIVCwgV09STERfV0lEVEggfSBmcm9tICcuLi9zaGFyZWQvc3RhZ2VEYXRhJztcblxuZXhwb3J0IHR5cGUgQ29uZmlkZW5jZUxldmVsID0gJ3Vua25vd24nIHwgJ2ludmVzdGlnYXRpbmcnIHwgJ2xpa2VseScgfCAnY29uZmlybWVkJztcblxuZXhwb3J0IGludGVyZmFjZSBSdWxlTGFiUGFnZSB7XG4gIHJ1bGVJZDogbnVtYmVyO1xuICBjb25maWRlbmNlOiBDb25maWRlbmNlTGV2ZWw7XG4gIG5vdGVzOiBzdHJpbmc7XG4gIGh5cG90aGVzZXM6IHN0cmluZ1tdO1xufVxuXG5jb25zdCBDT05GX01FVEE6IFJlY29yZDxDb25maWRlbmNlTGV2ZWwsIHsgbGFiZWw6IHN0cmluZzsgY2xzOiBzdHJpbmcgfT4gPSB7XG4gIHVua25vd246IHsgbGFiZWw6ICdcdTRFMERcdTY2MEUnLCBjbHM6ICdjb25mLXVua25vd24nIH0sXG4gIGludmVzdGlnYXRpbmc6IHsgbGFiZWw6ICdcdThBQkZcdTY3RkJcdTRFMkQnLCBjbHM6ICdjb25mLWludmVzdGlnYXRpbmcnIH0sXG4gIGxpa2VseTogeyBsYWJlbDogJ1x1MzA3Qlx1MzA3Q1x1NzhCQVx1NUI5QScsIGNsczogJ2NvbmYtbGlrZWx5JyB9LFxuICBjb25maXJtZWQ6IHsgbGFiZWw6ICdcdTc4QkFcdTVCOUEnLCBjbHM6ICdjb25mLWNvbmZpcm1lZCcgfSxcbn07XG5cbmNvbnN0IENPTkZfT1JERVI6IENvbmZpZGVuY2VMZXZlbFtdID0gWyd1bmtub3duJywgJ2ludmVzdGlnYXRpbmcnLCAnbGlrZWx5JywgJ2NvbmZpcm1lZCddO1xuXG5leHBvcnQgY2xhc3MgUnVsZUxhYkNvbnRyb2xsZXIge1xuICBwdWJsaWMgcGFnZXM6IFJlY29yZDxudW1iZXIsIFJ1bGVMYWJQYWdlPiA9IHt9O1xuICBwdWJsaWMgYWN0aXZlUnVsZUlkID0gMTtcbiAgcHVibGljIGlzT3BlbiA9IGZhbHNlO1xuICBwdWJsaWMgY3VycmVudFN0YWdlSWQ6IFN0YWdlSWQgPSAnc2t5X2F0aGxldGljJztcblxuICBwcml2YXRlIHJlY29yZGVyOiBSZXBsYXlSZWNvcmRlcjtcbiAgcHJpdmF0ZSBjb250YWluZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG9uQ2xvc2U/OiAoKSA9PiB2b2lkO1xuXG4gIC8vIExpZ2h0d2VpZ2h0IHJlcGxheSBzdGF0ZVxuICBwcml2YXRlIGFjdGl2ZUNsaXBJbmRleCA9IDA7XG4gIHByaXZhdGUgcGxheWhlYWQgPSAwOyAvLyBmcmFtZSBpbmRleCAoZmxvYXQpXG4gIHByaXZhdGUgcGxheWluZyA9IGZhbHNlO1xuICBwcml2YXRlIHBsYXliYWNrU3BlZWQgPSAxLjA7XG4gIHByaXZhdGUgcmFmSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RSYWZUaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcihyZWNvcmRlcjogUmVwbGF5UmVjb3JkZXIsIGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsIG9uQ2xvc2U/OiAoKSA9PiB2b2lkKSB7XG4gICAgdGhpcy5yZWNvcmRlciA9IHJlY29yZGVyO1xuICAgIHRoaXMuY29udGFpbmVyID0gY29udGFpbmVyO1xuICAgIHRoaXMub25DbG9zZSA9IG9uQ2xvc2U7XG4gICAgdGhpcy5yZXNldEFsbCgpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXRBbGwoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gMTA7IGkrKykge1xuICAgICAgdGhpcy5wYWdlc1tpXSA9IHtcbiAgICAgICAgcnVsZUlkOiBpLFxuICAgICAgICBjb25maWRlbmNlOiAndW5rbm93bicsXG4gICAgICAgIG5vdGVzOiAnJyxcbiAgICAgICAgaHlwb3RoZXNlczogW10sXG4gICAgICB9O1xuICAgIH1cbiAgICB0aGlzLmFjdGl2ZVJ1bGVJZCA9IDE7XG4gICAgdGhpcy5hY3RpdmVDbGlwSW5kZXggPSAwO1xuICAgIHRoaXMucGxheWhlYWQgPSAwO1xuICAgIHRoaXMucGxheWluZyA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIG9wZW4ocnVsZUlkPzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHJ1bGVJZCAmJiBydWxlSWQgPj0gMSAmJiBydWxlSWQgPD0gMTApIHtcbiAgICAgIHRoaXMuYWN0aXZlUnVsZUlkID0gcnVsZUlkO1xuICAgICAgdGhpcy5hY3RpdmVDbGlwSW5kZXggPSAwO1xuICAgICAgdGhpcy5wbGF5aGVhZCA9IDA7XG4gICAgICB0aGlzLnBsYXlpbmcgPSBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5pc09wZW4gPSB0cnVlO1xuICAgIHRoaXMuY29udGFpbmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVuZGVyKCk7XG4gICAgdGhpcy5zdGFydFJlcGxheUxvb3AoKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmlzT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMucGxheWluZyA9IGZhbHNlO1xuICAgIHRoaXMuY29udGFpbmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnJhZklkICE9PSBudWxsKSB7XG4gICAgICBjYW5jZWxBbmltYXRpb25GcmFtZSh0aGlzLnJhZklkKTtcbiAgICAgIHRoaXMucmFmSWQgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLm9uQ2xvc2U/LigpO1xuICB9XG5cbiAgcHVibGljIG5vdGlmeU5ld1Zpb2xhdGlvbihydWxlTnVtYmVyczogbnVtYmVyW10pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaXNPcGVuKSByZXR1cm47XG4gICAgaWYgKHJ1bGVOdW1iZXJzLmluY2x1ZGVzKHRoaXMuYWN0aXZlUnVsZUlkKSkge1xuICAgICAgdGhpcy5hY3RpdmVDbGlwSW5kZXggPSAwO1xuICAgICAgdGhpcy5wbGF5aGVhZCA9IDA7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBVcGRhdGUgdGFiIGJhZGdlcyB3aXRob3V0IGRpc3R1cmJpbmcgYWN0aXZlIHRleHQgaW5wdXRzXG4gICAgICB0aGlzLnVwZGF0ZVRhYkJhZGdlc09ubHkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRhYkJhZGdlc09ubHkoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gMTA7IGkrKykge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5jb250YWluZXIucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oYC5ybC10YWJbZGF0YS1ydWxlPVwiJHtpfVwiXWApO1xuICAgICAgaWYgKCFidG4pIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY250ID0gdGhpcy5yZWNvcmRlci5jbGlwc0J5UnVsZS5nZXQoaSk/Lmxlbmd0aCA/PyAwO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2hhcy12aW9sJywgY250ID4gMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRBY3RpdmVDbGlwKCk6IFZpb2xhdGlvbkNsaXAgfCBudWxsIHtcbiAgICBjb25zdCBjbGlwcyA9IHRoaXMucmVjb3JkZXIuY2xpcHNCeVJ1bGUuZ2V0KHRoaXMuYWN0aXZlUnVsZUlkKSA/PyBbXTtcbiAgICBpZiAoY2xpcHMubGVuZ3RoID09PSAwKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBpZHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihjbGlwcy5sZW5ndGggLSAxLCB0aGlzLmFjdGl2ZUNsaXBJbmRleCkpO1xuICAgIHJldHVybiBjbGlwc1tpZHhdO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFJlcGxheUxvb3AoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucmFmSWQgIT09IG51bGwpIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgIHRoaXMubGFzdFJhZlRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCB0aWNrID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNPcGVuKSByZXR1cm47XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKChub3cgLSB0aGlzLmxhc3RSYWZUaW1lKSAvIDEwMDAsIDAuMSk7XG4gICAgICB0aGlzLmxhc3RSYWZUaW1lID0gbm93O1xuXG4gICAgICBjb25zdCBjbGlwID0gdGhpcy5nZXRBY3RpdmVDbGlwKCk7XG4gICAgICBpZiAoY2xpcCAmJiBjbGlwLmZyYW1lcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGlmICh0aGlzLnBsYXlpbmcpIHtcbiAgICAgICAgICB0aGlzLnBsYXloZWFkICs9IGR0ICogMTUgKiB0aGlzLnBsYXliYWNrU3BlZWQ7XG4gICAgICAgICAgaWYgKHRoaXMucGxheWhlYWQgPj0gY2xpcC5mcmFtZXMubGVuZ3RoIC0gMSkge1xuICAgICAgICAgICAgdGhpcy5wbGF5aGVhZCA9IGNsaXAuZnJhbWVzLmxlbmd0aCAtIDE7XG4gICAgICAgICAgICB0aGlzLnBsYXlpbmcgPSBmYWxzZTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29uc3Qgc2xpZGVyID0gdGhpcy5jb250YWluZXIucXVlcnlTZWxlY3RvcjxIVE1MSW5wdXRFbGVtZW50PignI3JsLXNlZWsnKTtcbiAgICAgICAgICBpZiAoc2xpZGVyKSBzbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZCh0aGlzLnBsYXloZWFkKSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5kcmF3UmVwbGF5RnJhbWUoY2xpcCwgTWF0aC5yb3VuZCh0aGlzLnBsYXloZWFkKSk7XG4gICAgICB9XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JlcGxheUZyYW1lKGNsaXA6IFZpb2xhdGlvbkNsaXAsIGZyYW1lSWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjYW52YXMgPSB0aGlzLmNvbnRhaW5lci5xdWVyeVNlbGVjdG9yPEhUTUxDYW52YXNFbGVtZW50PignI3JsLXJlcGxheS1jYW52YXMnKTtcbiAgICBpZiAoIWNhbnZhcykgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG5cbiAgICBjb25zdCB3ID0gY2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSBjYW52YXMuaGVpZ2h0O1xuICAgIGNvbnN0IHN4ID0gdyAvIFdPUkxEX1dJRFRIO1xuICAgIGNvbnN0IHN5ID0gaCAvIFdPUkxEX0hFSUdIVDtcblxuICAgIC8vIEJyaWdodCBza3kgYmFja2Ryb3BcbiAgICBjdHguZmlsbFN0eWxlID0gJyNiYWU2ZmQnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIERyYXcgc2ltcGxpZmllZCBzdGFnZSBwbGF0Zm9ybXMgZm9yIHNwYXRpYWwgY29udGV4dFxuICAgIGNvbnN0IGJwID0gY3JlYXRlU3RhZ2VCbHVlcHJpbnQodGhpcy5jdXJyZW50U3RhZ2VJZCk7XG4gICAgZm9yIChjb25zdCBwbCBvZiBicC5wbGF0Zm9ybXMpIHtcbiAgICAgIGNvbnN0IGNzcyA9IENPTE9SX1BBTEVUVEVbcGwuY29sb3JdPy5jc3MgPz8gJyM2NDc0OGInO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGNzcztcbiAgICAgIGN0eC5maWxsUmVjdChwbC54ICogc3gsIHBsLnkgKiBzeSwgTWF0aC5tYXgoMiwgcGwudyAqIHN4KSwgTWF0aC5tYXgoMiwgcGwuaCAqIHN5KSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFlMjkzYic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMC44O1xuICAgICAgY3R4LnN0cm9rZVJlY3QocGwueCAqIHN4LCBwbC55ICogc3ksIE1hdGgubWF4KDIsIHBsLncgKiBzeCksIE1hdGgubWF4KDIsIHBsLmggKiBzeSkpO1xuICAgIH1cblxuICAgIGNvbnN0IGlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKGNsaXAuZnJhbWVzLmxlbmd0aCAtIDEsIGZyYW1lSWR4KSk7XG4gICAgY29uc3QgZnJhbWUgPSBjbGlwLmZyYW1lc1tpZHhdO1xuICAgIGlmICghZnJhbWUpIHJldHVybjtcblxuICAgIC8vIERyYXcgNS1zZWNvbmQgbW90aW9uIHRyYWlsIHVwIHRvIGN1cnJlbnQgZnJhbWVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y5NzMxNic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IGlkeDsgaSsrKSB7XG4gICAgICBjb25zdCBmID0gY2xpcC5mcmFtZXNbaV07XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhmLnggKiBzeCwgKGYueSAtIDIwKSAqIHN5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhmLnggKiBzeCwgKGYueSAtIDIwKSAqIHN5KTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTmVhcmJ5IHBsYXllcnNcbiAgICBmb3IgKGNvbnN0IG5wIG9mIGZyYW1lLm5lYXJieVBsYXllcnMpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzYzNjZmMSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG5wLnggKiBzeCwgKG5wLnkgLSAyMikgKiBzeSwgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBWaW9sYXRvciBtYXJrZXIgKyBmYWNpbmcgYXJyb3dcbiAgICBjb25zdCBweCA9IGZyYW1lLnggKiBzeDtcbiAgICBjb25zdCBweSA9IChmcmFtZS55IC0gMjIpICogc3k7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmVmMDhhJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzBmMTcyYSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocHgsIHB5LCA1LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMGYxNzJhJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgIGN0eC5saW5lVG8ocHggKyBmcmFtZS5mYWNpbmcgKiA5LCBweSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gVmlvbGF0aW9uIG1hcmtlciBhdCBlbmQgb2YgY2xpcFxuICAgIGNvbnN0IGlzVmlvbGF0aW9uTW9tZW50ID0gaWR4ID49IGNsaXAuZnJhbWVzLmxlbmd0aCAtIDI7XG4gICAgaWYgKGlzVmlvbGF0aW9uTW9tZW50KSB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2RjMjYyNic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjbGlwLnggKiBzeCwgY2xpcC55ICogc3ksIDExLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNkYzI2MjYnO1xuICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LmZpbGxUZXh0KGBcdUQ4M0RcdURDQTUgUlVMRSAke1N0cmluZyhjbGlwLnJ1bGVOdW1iZXIpLnBhZFN0YXJ0KDIsICcwJyl9YCwgTWF0aC5tYXgoNCwgTWF0aC5taW4odyAtIDg2LCBjbGlwLnggKiBzeCAtIDMyKSksIE1hdGgubWF4KDE0LCBjbGlwLnkgKiBzeSAtIDE0KSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGxpdmUgZnJhbWUgdGVsZW1ldHJ5IGJhclxuICAgIGNvbnN0IGluZm9FbCA9IHRoaXMuY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNybC1mcmFtZS1pbmZvJyk7XG4gICAgaWYgKGluZm9FbCkge1xuICAgICAgY29uc3QgY29sTGFiZWwgPSBDT0xPUl9QQUxFVFRFW2ZyYW1lLmZsb29yQ29sb3JdPy5sYWJlbCA/PyAnXHU2QTE5XHU2RTk2JztcbiAgICAgIGNvbnN0IGFjdHM6IHN0cmluZ1tdID0gW107XG4gICAgICBpZiAoIWZyYW1lLm9uR3JvdW5kKSBhY3RzLnB1c2goJ1x1N0E3QVx1NEUyRCcpO1xuICAgICAgaWYgKGZyYW1lLmRhc2hpbmcpIGFjdHMucHVzaCgnXHUzMEMwXHUzMEMzXHUzMEI3XHUzMEU1Jyk7XG4gICAgICBpZiAoZnJhbWUuY3JvdWNoaW5nKSBhY3RzLnB1c2goJ1x1MzA1N1x1MzA4M1x1MzA0Q1x1MzA3RicpO1xuICAgICAgaWYgKGZyYW1lLm9uTGFkZGVyKSBhY3RzLnB1c2goJ1x1MzA2Rlx1MzA1N1x1MzA1NCcpO1xuICAgICAgaWYgKGZyYW1lLm9uSWNlKSBhY3RzLnB1c2goJ1x1NkMzNycpO1xuICAgICAgaWYgKGFjdHMubGVuZ3RoID09PSAwKSBhY3RzLnB1c2goJ1x1NTczMFx1NEUwQScpO1xuICAgICAgaW5mb0VsLnRleHRDb250ZW50ID0gYHQ9JHtmcmFtZS50LnRvRml4ZWQoMSl9cyB8IFx1NUU4QToke2NvbExhYmVsfSB8ICR7YWN0cy5qb2luKCdcdTMwRkInKX0gfCBcdTkwMjNcdTdEOUFKOiR7ZnJhbWUuY29uc2VjdXRpdmVKdW1wc30gfCBcdTMwQjNcdTMwQTRcdTMwRjM6JHtmcmFtZS5jb2luc31gO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgcGFnZSA9IHRoaXMucGFnZXNbdGhpcy5hY3RpdmVSdWxlSWRdO1xuICAgIGNvbnN0IGNsaXBzID0gdGhpcy5yZWNvcmRlci5jbGlwc0J5UnVsZS5nZXQodGhpcy5hY3RpdmVSdWxlSWQpID8/IFtdO1xuICAgIGNvbnN0IHN0YXRzID0gdGhpcy5yZWNvcmRlci5hbmFseXplUnVsZU9ic2VydmF0aW9ucyh0aGlzLmFjdGl2ZVJ1bGVJZCk7XG4gICAgY29uc3QgYWN0aXZlQ2xpcCA9IHRoaXMuZ2V0QWN0aXZlQ2xpcCgpO1xuICAgIGNvbnN0IG1heEZyYW1lID0gYWN0aXZlQ2xpcCA/IE1hdGgubWF4KDAsIGFjdGl2ZUNsaXAuZnJhbWVzLmxlbmd0aCAtIDEpIDogMDtcblxuICAgIHRoaXMuY29udGFpbmVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJybC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8aDM+XHVEODNEXHVEQ0QzIFJVTEUgTEFCIChcdTUwMEJcdTRFQkFcdTYzQThcdTc0MDZcdTMwQ0VcdTMwRkNcdTMwQzgpPC9oMz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmwtc3ViXCI+XHU4QTY2XHU1NDA4XHUzMDZGXHU0RTAwXHU2NjQyXHU1MDVDXHU2QjYyXHUzMDU3XHUzMDdFXHUzMDVCXHUzMDkzXHUzMEZCXHU0RUQ2XHUzMEQ3XHUzMEVDXHUzMEE0XHUzMEU0XHUzMEZDXHUzMDZCXHUzMDZGXHU5NzVFXHU1MTZDXHU5NThCPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwibnItYnRuLXNtXCIgaWQ9XCJybC1jbG9zZVwiPlx1MjcxNSBcdTk1ODlcdTMwNThcdTMwOEI8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPVwicmwtdGFic1wiPlxuICAgICAgICAke0FycmF5LmZyb20oeyBsZW5ndGg6IDEwIH0sIChfLCBpKSA9PiB7XG4gICAgICAgICAgY29uc3QgbiA9IGkgKyAxO1xuICAgICAgICAgIGNvbnN0IGNudCA9IHRoaXMucmVjb3JkZXIuY2xpcHNCeVJ1bGUuZ2V0KG4pPy5sZW5ndGggPz8gMDtcbiAgICAgICAgICBjb25zdCBhY3RpdmUgPSBuID09PSB0aGlzLmFjdGl2ZVJ1bGVJZCA/ICdhY3RpdmUnIDogJyc7XG4gICAgICAgICAgY29uc3QgaGFzViA9IGNudCA+IDAgPyAnaGFzLXZpb2wnIDogJyc7XG4gICAgICAgICAgcmV0dXJuIGA8YnV0dG9uIGNsYXNzPVwicmwtdGFiICR7YWN0aXZlfSAke2hhc1Z9XCIgZGF0YS1ydWxlPVwiJHtufVwiPiR7U3RyaW5nKG4pLnBhZFN0YXJ0KDIsICcwJyl9PC9idXR0b24+YDtcbiAgICAgICAgfSkuam9pbignJyl9XG4gICAgICA8L2Rpdj5cblxuICAgICAgPGRpdiBjbGFzcz1cInJsLWJvZHlcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJsLXBhZ2UtaGVhZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJybC1ydWxlLXRpdGxlXCI+UlVMRSAke1N0cmluZyhwYWdlLnJ1bGVJZCkucGFkU3RhcnQoMiwgJzAnKX0gPHNwYW4gY2xhc3M9XCJybC12aW9sLWJhZGdlXCI+XHU5MDU1XHU1M0NEICR7Y2xpcHMubGVuZ3RofVx1NTZERTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmwtY29uZi1ncm91cFwiPlxuICAgICAgICAgICAgJHtDT05GX09SREVSLm1hcChcbiAgICAgICAgICAgICAgKGMpID0+IGA8YnV0dG9uIGNsYXNzPVwicmwtY29uZi1idG4gJHtDT05GX01FVEFbY10uY2xzfSAke3BhZ2UuY29uZmlkZW5jZSA9PT0gYyA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1jb25mPVwiJHtjfVwiPiR7Q09ORl9NRVRBW2NdLmxhYmVsfTwvYnV0dG9uPmBcbiAgICAgICAgICAgICkuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJybC1zZWN0aW9uXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJsLXNlYy10aXRsZVwiPlx1RDgzRFx1RENBMSBcdTRFRUVcdThBQUNcdTMwRUFcdTMwQjlcdTMwQzhcdUZGMDhcdTg5MDdcdTY1NzBcdThGRkRcdTUyQTBPS1x1RkYwOTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJybC1oeXAtbGlzdFwiPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgcGFnZS5oeXBvdGhlc2VzLmxlbmd0aCA9PT0gMFxuICAgICAgICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJybC1lbXB0eVwiPlx1MzA3RVx1MzA2MFx1NEVFRVx1OEFBQ1x1MzA0Q1x1MzA0Mlx1MzA4QVx1MzA3RVx1MzA1Qlx1MzA5MzwvZGl2PmBcbiAgICAgICAgICAgICAgICA6IHBhZ2UuaHlwb3RoZXNlc1xuICAgICAgICAgICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAgICAgICAgIChoLCBpZHgpID0+IGBcbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJybC1oeXAtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgIDxpbnB1dCBjbGFzcz1cInJsLWh5cC1lZGl0XCIgZGF0YS1oaWR4PVwiJHtpZHh9XCIgdHlwZT1cInRleHRcIiB2YWx1ZT1cIiR7dGhpcy5lc2NhcGVIdG1sKGgpfVwiIC8+XG4gICAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJybC1kZWwtYnRuXCIgZGF0YS1oZGVsPVwiJHtpZHh9XCI+XHUyNzE1PC9idXR0b24+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgICAgICAgICAgIClcbiAgICAgICAgICAgICAgICAgICAgLmpvaW4oJycpXG4gICAgICAgICAgICB9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJsLWh5cC1hZGQtcm93XCI+XG4gICAgICAgICAgICA8aW5wdXQgaWQ9XCJybC1oeXAtbmV3XCIgdHlwZT1cInRleHRcIiBwbGFjZWhvbGRlcj1cIlx1NEVFRVx1OEFBQ1x1MzA5Mlx1NTE2NVx1NTI5Qlx1RkYwOFx1NEY4Qlx1RkYxQVx1OEQ2NFx1MzA0NFx1NUU4QVx1MzA5Mlx1OEUwRlx1MzA4MFx1MzA2OFx1MzBBMlx1MzBBNlx1MzBDOFx1RkYxRlx1RkYwOVwiIC8+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwibnItYnRuLXNtIG5yLWJ0bi1hY2NlbnRcIiBpZD1cInJsLWh5cC1hZGRcIj5cdThGRkRcdTUyQTA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJsLXNlY3Rpb25cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicmwtc2VjLXRpdGxlXCI+XHVEODNEXHVEQ0REIFx1ODFFQVx1NzUzMVx1MzBFMVx1MzBFMjwvZGl2PlxuICAgICAgICAgIDx0ZXh0YXJlYSBpZD1cInJsLW5vdGVzXCIgcm93cz1cIjJcIiBwbGFjZWhvbGRlcj1cIlx1NkMxN1x1MzA2NVx1MzA0NFx1MzA1Rlx1MzA1M1x1MzA2OFx1MzA5Mlx1ODFFQVx1NzUzMVx1MzA2Qlx1MzBFMVx1MzBFMlx1MjAyNlwiPiR7dGhpcy5lc2NhcGVIdG1sKHBhZ2Uubm90ZXMpfTwvdGV4dGFyZWE+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJybC1zZWN0aW9uXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJsLXNlYy10aXRsZVwiPlx1RDgzRFx1RENDQSBcdTgxRUFcdTUyRDVcdTg5QjNcdTZFMkNcdTMwN0VcdTMwNjhcdTMwODFcdUZGMDhcdTg5QjNcdTZFMkNcdTMwQzdcdTMwRkNcdTMwQkZcdTMwNkVcdTMwN0ZcdUZGMDk8L2Rpdj5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgc3RhdHMubGVuZ3RoID09PSAwXG4gICAgICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJybC1lbXB0eVwiPlx1MzA1M1x1MzA2RVx1NzU2QVx1NTNGN1x1MzA2RVx1OTA1NVx1NTNDRFx1MzA0Q1x1OEExOFx1OTMzMlx1MzA1NVx1MzA4Q1x1MzA4Qlx1MzA2OFx1NTBCRVx1NTQxMVx1MzA0Q1x1ODg2OFx1NzkzQVx1MzA1NVx1MzA4Q1x1MzA3RVx1MzA1OTwvZGl2PmBcbiAgICAgICAgICAgICAgOiBgPGRpdiBjbGFzcz1cInJsLXN0YXRzLWdyaWRcIj5cbiAgICAgICAgICAgICAgICAgICR7c3RhdHNcbiAgICAgICAgICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgICAgICAgICAocykgPT4gYDxzcGFuIGNsYXNzPVwicmwtc3RhdC1jaGlwXCI+JHtzLmxhYmVsfVx1RkYxQTxiPiR7cy5jb3VudH0vJHtzLnRvdGFsfVx1NTZERTwvYj48L3NwYW4+YFxuICAgICAgICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgfVxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwicmwtc2VjdGlvblwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJybC1zZWMtdGl0bGVcIj5cdUQ4M0RcdURDREMgXHU5MDU1XHU1M0NEXHU1QzY1XHU2Qjc0XHVGRjA4XHUzMDUzXHUzMDZFXHU3NTZBXHU1M0Y3XHVGRjA5PC9kaXY+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIGNsaXBzLmxlbmd0aCA9PT0gMFxuICAgICAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwicmwtZW1wdHlcIj5cdTMwN0VcdTMwNjBcdTkwNTVcdTUzQ0RcdTMwNkZcdTc2N0FcdTc1MUZcdTMwNTdcdTMwNjZcdTMwNDRcdTMwN0VcdTMwNUJcdTMwOTM8L2Rpdj5gXG4gICAgICAgICAgICAgIDogYDxkaXYgY2xhc3M9XCJybC1oaXN0LWxpc3RcIj5cbiAgICAgICAgICAgICAgICAgICR7Y2xpcHNcbiAgICAgICAgICAgICAgICAgICAgLnNsaWNlKDAsIDUpXG4gICAgICAgICAgICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAgICAgICAgICAgKGMpID0+IGA8ZGl2IGNsYXNzPVwicmwtaGlzdC1pdGVtXCI+PGI+JHtjLm1hdGNoVGltZS50b0ZpeGVkKDEpfVx1NzlEMjwvYj4gXHUyMDE0ICR7dGhpcy5lc2NhcGVIdG1sKGMucGxheWVyTmFtZSl9PC9kaXY+YFxuICAgICAgICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgfVxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwicmwtc2VjdGlvblwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJybC1zZWMtdGl0bGVcIj5cdUQ4M0NcdURGOUUgXHU5MDU1XHU1M0NEXHU3NkY0XHU1MjRENVx1NzlEMlx1MzBFQVx1MzBEN1x1MzBFQ1x1MzBBNDwvZGl2PlxuICAgICAgICAgICR7XG4gICAgICAgICAgICAhYWN0aXZlQ2xpcFxuICAgICAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwicmwtZW1wdHlcIj5cdTMwRUFcdTMwRDdcdTMwRUNcdTMwQTRcdThBMThcdTkzMzJcdTMwNkZcdTMwN0VcdTMwNjBcdTMwNDJcdTMwOEFcdTMwN0VcdTMwNUJcdTMwOTM8L2Rpdj5gXG4gICAgICAgICAgICAgIDogYFxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJybC1jbGlwLXBpY2tlclwiPlxuICAgICAgICAgICAgICAgICAgJHtjbGlwc1xuICAgICAgICAgICAgICAgICAgICAuc2xpY2UoMCwgNSlcbiAgICAgICAgICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgICAgICAgICAoYywgaWR4KSA9PiBgPGJ1dHRvbiBjbGFzcz1cInJsLWNsaXAtYnRuICR7aWR4ID09PSB0aGlzLmFjdGl2ZUNsaXBJbmRleCA/ICdhY3RpdmUnIDogJyd9XCIgZGF0YS1jaWR4PVwiJHtpZHh9XCI+IyR7aWR4ICsgMX0gJHt0aGlzLmVzY2FwZUh0bWwoYy5wbGF5ZXJOYW1lKX0gKCR7Yy5tYXRjaFRpbWUudG9GaXhlZCgwKX1zKTwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgICAgICAgKVxuICAgICAgICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgPGNhbnZhcyBpZD1cInJsLXJlcGxheS1jYW52YXNcIiB3aWR0aD1cIjMyMFwiIGhlaWdodD1cIjE3MFwiPjwvY2FudmFzPlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJybC1mcmFtZS1pbmZvXCIgaWQ9XCJybC1mcmFtZS1pbmZvXCI+PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInJsLXJlcGxheS1jb250cm9sc1wiPlxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInJsLWN0cmwtYnRuXCIgaWQ9XCJybC1wbGF5XCI+XHUyNUI2PC9idXR0b24+XG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicmwtY3RybC1idG5cIiBpZD1cInJsLXBhdXNlXCI+XHUyM0Y4PC9idXR0b24+XG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicmwtY3RybC1idG4gJHt0aGlzLnBsYXliYWNrU3BlZWQgPT09IDAuNSA/ICdhY3RpdmUnIDogJyd9XCIgaWQ9XCJybC1oYWxmXCI+MC41eDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInJsLWN0cmwtYnRuICR7dGhpcy5wbGF5YmFja1NwZWVkID09PSAwLjI1ID8gJ2FjdGl2ZScgOiAnJ31cIiBpZD1cInJsLXF1YXJ0ZXJcIj4wLjI1eDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInJsLWN0cmwtYnRuXCIgaWQ9XCJybC1zdGVwLWJhY2tcIj5cdTIzRUU8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJybC1jdHJsLWJ0blwiIGlkPVwicmwtc3RlcC1md2RcIj5cdTIzRUQ8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgIDxpbnB1dCBpZD1cInJsLXNlZWtcIiB0eXBlPVwicmFuZ2VcIiBtaW49XCIwXCIgbWF4PVwiJHttYXhGcmFtZX1cIiB2YWx1ZT1cIiR7TWF0aC5taW4obWF4RnJhbWUsIE1hdGgucm91bmQodGhpcy5wbGF5aGVhZCkpfVwiIC8+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIGBcbiAgICAgICAgICB9XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMuYmluZFJlbmRlcmVkRXZlbnRzKGFjdGl2ZUNsaXApO1xuICAgIGlmIChhY3RpdmVDbGlwKSB7XG4gICAgICB0aGlzLmRyYXdSZXBsYXlGcmFtZShhY3RpdmVDbGlwLCBNYXRoLm1pbihtYXhGcmFtZSwgTWF0aC5yb3VuZCh0aGlzLnBsYXloZWFkKSkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZFJlbmRlcmVkRXZlbnRzKGFjdGl2ZUNsaXA6IFZpb2xhdGlvbkNsaXAgfCBudWxsKTogdm9pZCB7XG4gICAgY29uc3QgcGFnZSA9IHRoaXMucGFnZXNbdGhpcy5hY3RpdmVSdWxlSWRdO1xuXG4gICAgdGhpcy5jb250YWluZXIucXVlcnlTZWxlY3RvcignI3JsLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jbG9zZSgpKTtcblxuICAgIHRoaXMuY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcucmwtdGFiJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYWN0aXZlUnVsZUlkID0gTnVtYmVyKGJ0bi5kYXRhc2V0LnJ1bGUpO1xuICAgICAgICB0aGlzLmFjdGl2ZUNsaXBJbmRleCA9IDA7XG4gICAgICAgIHRoaXMucGxheWhlYWQgPSAwO1xuICAgICAgICB0aGlzLnBsYXlpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jb250YWluZXIucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5ybC1jb25mLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBwYWdlLmNvbmZpZGVuY2UgPSBidG4uZGF0YXNldC5jb25mIGFzIENvbmZpZGVuY2VMZXZlbDtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgY29uc3QgYWRkSHlwID0gKCkgPT4ge1xuICAgICAgY29uc3QgaW5wID0gdGhpcy5jb250YWluZXIucXVlcnlTZWxlY3RvcjxIVE1MSW5wdXRFbGVtZW50PignI3JsLWh5cC1uZXcnKTtcbiAgICAgIGNvbnN0IHZhbCA9IGlucD8udmFsdWUudHJpbSgpID8/ICcnO1xuICAgICAgaWYgKCF2YWwpIHJldHVybjtcbiAgICAgIHBhZ2UuaHlwb3RoZXNlcy5wdXNoKHZhbCk7XG4gICAgICB0aGlzLnJlbmRlcigpO1xuICAgIH07XG4gICAgdGhpcy5jb250YWluZXIucXVlcnlTZWxlY3RvcignI3JsLWh5cC1hZGQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBhZGRIeXApO1xuICAgIHRoaXMuY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNybC1oeXAtbmV3Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKChlIGFzIEtleWJvYXJkRXZlbnQpLmtleSA9PT0gJ0VudGVyJykgYWRkSHlwKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbnRhaW5lci5xdWVyeVNlbGVjdG9yQWxsPEhUTUxJbnB1dEVsZW1lbnQ+KCcucmwtaHlwLWVkaXQnKS5mb3JFYWNoKChpbnApID0+IHtcbiAgICAgIGlucC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGlucC5kYXRhc2V0LmhpZHgpO1xuICAgICAgICBwYWdlLmh5cG90aGVzZXNbaWR4XSA9IGlucC52YWx1ZTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICAgIHRoaXMuY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1oZGVsXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBwYWdlLmh5cG90aGVzZXMuc3BsaWNlKE51bWJlcihidG4uZGF0YXNldC5oZGVsKSwgMSk7XG4gICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3I8SFRNTFRleHRBcmVhRWxlbWVudD4oJyNybC1ub3RlcycpPy5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIChlKSA9PiB7XG4gICAgICBwYWdlLm5vdGVzID0gKGUudGFyZ2V0IGFzIEhUTUxUZXh0QXJlYUVsZW1lbnQpLnZhbHVlO1xuICAgIH0pO1xuXG4gICAgLy8gQ2xpcCBzd2l0Y2hlciAmIFJlcGxheSBjb250cm9sc1xuICAgIHRoaXMuY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcucmwtY2xpcC1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hY3RpdmVDbGlwSW5kZXggPSBOdW1iZXIoYnRuLmRhdGFzZXQuY2lkeCk7XG4gICAgICAgIHRoaXMucGxheWhlYWQgPSAwO1xuICAgICAgICB0aGlzLnBsYXlpbmcgPSB0cnVlO1xuICAgICAgICB0aGlzLnJlbmRlcigpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBpZiAoYWN0aXZlQ2xpcCkge1xuICAgICAgY29uc3QgbWF4RnJhbWUgPSBNYXRoLm1heCgwLCBhY3RpdmVDbGlwLmZyYW1lcy5sZW5ndGggLSAxKTtcbiAgICAgIHRoaXMuY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNybC1wbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5wbGF5aGVhZCA+PSBtYXhGcmFtZSkgdGhpcy5wbGF5aGVhZCA9IDA7XG4gICAgICAgIHRoaXMucGxheWJhY2tTcGVlZCA9IDEuMDtcbiAgICAgICAgdGhpcy5wbGF5aW5nID0gdHJ1ZTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jb250YWluZXIucXVlcnlTZWxlY3RvcignI3JsLXBhdXNlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnBsYXlpbmcgPSBmYWxzZTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jb250YWluZXIucXVlcnlTZWxlY3RvcignI3JsLWhhbGYnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMucGxheWJhY2tTcGVlZCA9IDAuNTtcbiAgICAgICAgdGhpcy5wbGF5aW5nID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5yZW5kZXIoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jb250YWluZXIucXVlcnlTZWxlY3RvcignI3JsLXF1YXJ0ZXInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMucGxheWJhY2tTcGVlZCA9IDAuMjU7XG4gICAgICAgIHRoaXMucGxheWluZyA9IHRydWU7XG4gICAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNybC1zdGVwLWJhY2snKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMucGxheWluZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLnBsYXloZWFkID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCh0aGlzLnBsYXloZWFkKSAtIDEpO1xuICAgICAgICBjb25zdCBzbGlkZXIgPSB0aGlzLmNvbnRhaW5lci5xdWVyeVNlbGVjdG9yPEhUTUxJbnB1dEVsZW1lbnQ+KCcjcmwtc2VlaycpO1xuICAgICAgICBpZiAoc2xpZGVyKSBzbGlkZXIudmFsdWUgPSBTdHJpbmcodGhpcy5wbGF5aGVhZCk7XG4gICAgICAgIHRoaXMuZHJhd1JlcGxheUZyYW1lKGFjdGl2ZUNsaXAsIHRoaXMucGxheWhlYWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmNvbnRhaW5lci5xdWVyeVNlbGVjdG9yKCcjcmwtc3RlcC1md2QnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMucGxheWluZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLnBsYXloZWFkID0gTWF0aC5taW4obWF4RnJhbWUsIE1hdGgucm91bmQodGhpcy5wbGF5aGVhZCkgKyAxKTtcbiAgICAgICAgY29uc3Qgc2xpZGVyID0gdGhpcy5jb250YWluZXIucXVlcnlTZWxlY3RvcjxIVE1MSW5wdXRFbGVtZW50PignI3JsLXNlZWsnKTtcbiAgICAgICAgaWYgKHNsaWRlcikgc2xpZGVyLnZhbHVlID0gU3RyaW5nKHRoaXMucGxheWhlYWQpO1xuICAgICAgICB0aGlzLmRyYXdSZXBsYXlGcmFtZShhY3RpdmVDbGlwLCB0aGlzLnBsYXloZWFkKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jb250YWluZXIucXVlcnlTZWxlY3RvcjxIVE1MSW5wdXRFbGVtZW50PignI3JsLXNlZWsnKT8uYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoZSkgPT4ge1xuICAgICAgICB0aGlzLnBsYXlpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5wbGF5aGVhZCA9IE51bWJlcigoZS50YXJnZXQgYXMgSFRNTElucHV0RWxlbWVudCkudmFsdWUpO1xuICAgICAgICB0aGlzLmRyYXdSZXBsYXlGcmFtZShhY3RpdmVDbGlwLCB0aGlzLnBsYXloZWFkKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRDb21iaW5lZEh5cG90aGVzaXNUZXh0KHJ1bGVJZDogbnVtYmVyKTogc3RyaW5nIHtcbiAgICBjb25zdCBwID0gdGhpcy5wYWdlc1tydWxlSWRdO1xuICAgIGlmICghcCkgcmV0dXJuICcnO1xuICAgIHJldHVybiBbLi4ucC5oeXBvdGhlc2VzLCBwLm5vdGVzXS5tYXAoKHMpID0+IHMudHJpbSgpKS5maWx0ZXIoQm9vbGVhbikuam9pbignIC8gJyk7XG4gIH1cblxuICBwdWJsaWMgZXZhbHVhdGVNYXRjaGVzKHJ1bGVzOiBTdHJ1Y3R1cmVkUnVsZVtdKTogeyBoaXRzOiBudW1iZXI7IG1hdGNoZWRJZHM6IFNldDxudW1iZXI+IH0ge1xuICAgIGNvbnN0IGtleXdvcmRzID0gW1xuICAgICAgJ1x1OEQ2NCcsICdcdTk3NTInLCAnXHU5RUM0JywgJ1x1N0REMScsICdcdTdEMkInLCAnXHU3NjdEJywgJ1x1OUVEMicsICdcdTMwQjhcdTMwRTNcdTMwRjNcdTMwRDcnLCAnXHUzMEMwXHUzMEMzXHUzMEI3XHUzMEU1JywgJ1x1N0E3QVx1NEUyRCcsXG4gICAgICAnXHU4RkZEXHUzMDQ0XHU4RDhBJywgJ1x1MzBCM1x1MzBBNFx1MzBGMycsICdcdTUwNzZcdTY1NzAnLCAnXHU1OTQ3XHU2NTcwJywgJ1x1OTgyRFx1NEUwQScsICdcdTk3NTlcdTZCNjInLCAnXHU2QjYyXHUzMDdFJywgJ1x1NThDMScsICdcdTMwRUZcdTMwRkNcdTMwRDcnLFxuICAgICAgJ1x1NkMzNycsICdcdTMwNTdcdTMwODNcdTMwNEMnLCAnXHUzMDZGXHUzMDU3XHUzMDU0JywgJ1x1MzBDOFx1MzBFOVx1MzBGM1x1MzBERFx1MzBFQVx1MzBGMycsICdcdTkwMjNcdTdEOUEnLCAnXHU1NDBDXHUzMDU4XHU4MjcyJyxcbiAgICBdO1xuICAgIGNvbnN0IG1hdGNoZWRJZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBmb3IgKGNvbnN0IHIgb2YgcnVsZXMpIHtcbiAgICAgIGNvbnN0IGNvbWJpbmVkID0gdGhpcy5nZXRDb21iaW5lZEh5cG90aGVzaXNUZXh0KHIuaWQpO1xuICAgICAgaWYgKGNvbWJpbmVkLmxlbmd0aCA8IDIpIGNvbnRpbnVlO1xuICAgICAgZm9yIChjb25zdCBrdyBvZiBrZXl3b3Jkcykge1xuICAgICAgICBpZiAoci5vcmlnaW5hbFRleHQuaW5jbHVkZXMoa3cpICYmIGNvbWJpbmVkLmluY2x1ZGVzKGt3KSkge1xuICAgICAgICAgIG1hdGNoZWRJZHMuYWRkKHIuaWQpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB7IGhpdHM6IG1hdGNoZWRJZHMuc2l6ZSwgbWF0Y2hlZElkcyB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlc2NhcGVIdG1sKHM6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHNcbiAgICAgIC5yZXBsYWNlKC8mL2csICcmYW1wOycpXG4gICAgICAucmVwbGFjZSgvPC9nLCAnJmx0OycpXG4gICAgICAucmVwbGFjZSgvPi9nLCAnJmd0OycpXG4gICAgICAucmVwbGFjZSgvXCIvZywgJyZxdW90OycpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBHYW1lTW9kZSxcbiAgU2NyZWVuU3RhdGUsXG4gIFN0YWdlSWQsXG4gIFN0cnVjdHVyZWRSdWxlLFxuICBWaW9sYXRpb25FdmVudCxcbiAgV29ybGRTbmFwc2hvdCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBDbGllbnROZXQgfSBmcm9tICcuLi9uZXQvY2xpZW50TmV0JztcbmltcG9ydCB7IFNUQUdFX0NBVEFMT0cgfSBmcm9tICcuLi9zaGFyZWQvc3RhZ2VEYXRhJztcbmltcG9ydCB7IFBsYXRmb3JtIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgc291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8vc291bmRNYW5hZ2VyJztcbmltcG9ydCB7IFJlcGxheVJlY29yZGVyIH0gZnJvbSAnLi4vZ2FtZS9yZXBsYXlSZWNvcmRlcic7XG5pbXBvcnQgeyBSdWxlTGFiQ29udHJvbGxlciB9IGZyb20gJy4vcnVsZUxhYic7XG5cbmV4cG9ydCBjbGFzcyBVSUNvbnRyb2xsZXIge1xuICBwcml2YXRlIG5ldDogQ2xpZW50TmV0O1xuICBwcml2YXRlIHJvb3Q6IEhUTUxFbGVtZW50O1xuICBwdWJsaWMgcmVjb3JkZXI6IFJlcGxheVJlY29yZGVyO1xuICBwdWJsaWMgcnVsZUxhYiE6IFJ1bGVMYWJDb250cm9sbGVyO1xuXG4gIHB1YmxpYyBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHVibGljIHNlbGVjdGVkTW9kZTogR2FtZU1vZGUgPSAnQ0xBU1NJQyc7XG4gIHB1YmxpYyBuaWNrbmFtZSA9ICdQMSc7XG4gIHB1YmxpYyByb29tQ29kZSA9ICdQT1AwMSc7XG5cbiAgLy8gRnJlZS10ZXh0IDEwLXJ1bGUgc2xvdHMgKFJVTEUgMDEuLjEwKVxuICBwdWJsaWMgcnVsZUlucHV0czogc3RyaW5nW10gPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiAxMCB9LCAoKSA9PiAnJyk7XG4gIHB1YmxpYyB2YWxpZGF0ZWRSdWxlczogQXJyYXk8U3RydWN0dXJlZFJ1bGUgfCBudWxsPiA9IEFycmF5LmZyb20oeyBsZW5ndGg6IDEwIH0sICgpID0+IG51bGwpO1xuICBwdWJsaWMgcnVsZVN0YXR1c2VzOiBBcnJheTx7IG9rOiBib29sZWFuOyBtc2c6IHN0cmluZzsgc3VtbWFyeT86IHN0cmluZyB9PiA9IEFycmF5LmZyb20oXG4gICAgeyBsZW5ndGg6IDEwIH0sXG4gICAgKCkgPT4gKHsgb2s6IGZhbHNlLCBtc2c6ICcnIH0pXG4gICk7XG4gIHByaXZhdGUgZm9jdXNlZFJ1bGVTbG90ID0gMDtcblxuICBwcml2YXRlIHRpdGxlRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBsb2JieUJhckVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbG9iYnlXaWRnZXRzRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFnZVByZXZpZXdFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmFua0xpc3RFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVkaXRvckVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcnVsZUxhYkVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2FtZW92ZXJFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZpb2xhdGlvbkJhbm5lckVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RFbCE6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgYmFubmVyVGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0R2FtZW92ZXJTaG93biA9IGZhbHNlO1xuICBwcml2YXRlIHN0YWdlUHJldmlld09wZW4gPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihuZXQ6IENsaWVudE5ldCwgcm9vdDogSFRNTEVsZW1lbnQsIHJlY29yZGVyOiBSZXBsYXlSZWNvcmRlcikge1xuICAgIHRoaXMubmV0ID0gbmV0O1xuICAgIHRoaXMucm9vdCA9IHJvb3Q7XG4gICAgdGhpcy5yZWNvcmRlciA9IHJlY29yZGVyO1xuICAgIHRoaXMucm9vbUNvZGUgPSBuZXQucm9vbUNvZGU7XG4gICAgdGhpcy5idWlsZERvbSgpO1xuICAgIHRoaXMuaHlkcmF0ZVNhdmVkUHJvZmlsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZWRQcm9maWxlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgUGxhdGZvcm0ubG9hZERhdGE8eyBuaWNrbmFtZT86IHN0cmluZyB9PigncHJvZmlsZScsIHt9KTtcbiAgICBpZiAoc2F2ZWQ/Lm5pY2tuYW1lKSB7XG4gICAgICB0aGlzLm5pY2tuYW1lID0gc2F2ZWQubmlja25hbWU7XG4gICAgICBjb25zdCBpbnAgPSB0aGlzLnRpdGxlRWwucXVlcnlTZWxlY3RvcjxIVE1MSW5wdXRFbGVtZW50PignI25yLW5pY2tuYW1lJyk7XG4gICAgICBpZiAoaW5wKSBpbnAudmFsdWUgPSB0aGlzLm5pY2tuYW1lO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGREb20oKTogdm9pZCB7XG4gICAgdGhpcy5yb290LmlubmVySFRNTCA9ICcnO1xuXG4gICAgLy8gMS4gUExBWUFCTEUgTE9CQlkgQ09NUEFDVCBUT1AgQkFSXG4gICAgdGhpcy5sb2JieUJhckVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgdGhpcy5sb2JieUJhckVsLmNsYXNzTmFtZSA9ICduci1sb2JieS1iYXIgaGlkZGVuJztcbiAgICB0aGlzLmxvYmJ5QmFyRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm5yLWxiLWxlZnRcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJuci1sYi1yb29tXCIgaWQ9XCJsYi1yb29tLWNvZGVcIj5ST09NIDogJHt0aGlzLnJvb21Db2RlfTwvc3Bhbj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm5yLWxiLWJ0blwiIGlkPVwibGItY29weS1pbnZpdGVcIiB0aXRsZT1cIlx1NjJEQlx1NUY4NVVSTFx1MzA5Mlx1MzBCM1x1MzBENFx1MzBGQ1wiPlx1RDgzRFx1REQxNyBcdTYyREJcdTVGODU8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm5yLWxiLWNlbnRlclwiPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwibnItbGItYnRuXCIgaWQ9XCJsYi1zdGFnZS1idG5cIj5cdUQ4M0RcdURERkEgXHUzMEI5XHUzMEM2XHUzMEZDXHUzMEI4PC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1sYi1idG5cIiBpZD1cImxiLXB1Yi1idG5cIj5cdUQ4M0NcdURGMTAgXHU1MTZDXHU5NThCPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1sYi1idG5cIiBpZD1cImxiLWNwdS1idG5cIj5cdUQ4M0VcdUREMTYgQ1BVOk9OPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1sYi1idG4gbnItbGItcnVsZS1idG5cIiBpZD1cImxiLXJ1bGUtYnRuXCI+XHUyNzBGIFx1MzBFQlx1MzBGQ1x1MzBFQlx1NEY1Q1x1NjIxMCAoMC8xMCk8L2J1dHRvbj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm5yLWxiLWJ0biBuci1sYi1yZWFkeS1idG5cIiBpZD1cImxiLXJlYWR5LWJ0blwiPlx1MjcxMyBcdTZFOTZcdTUwOTlPSzwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwibnItbGItYnRuIG5yLWxiLXN0YXJ0LWJ0blwiIGlkPVwibGItc3RhcnQtYnRuXCI+XHUyNUI2IFx1OEE2Nlx1NTQwOFx1OTU4Qlx1NTlDQjwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibnItbGItcmlnaHRcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJuci1sYi1wbGF5ZXJzXCIgaWQ9XCJsYi1wbGF5ZXItY291bnRcIj40IC8gOCBQTEFZRVJTPC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLnJvb3QuYXBwZW5kQ2hpbGQodGhpcy5sb2JieUJhckVsKTtcblxuICAgIC8vIDFiLiBOT04tQkxPQ0tJTkcgTE9CQlkgTUlOSS1XSURHRVRTIChMZWZ0IFBMQVlFUlMgbGlzdCArIFRvcC1SaWdodCBSVUxFUyBSRUFEWSBiYWRnZSlcbiAgICB0aGlzLmxvYmJ5V2lkZ2V0c0VsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgdGhpcy5sb2JieVdpZGdldHNFbC5jbGFzc05hbWUgPSAnbnItbG9iYnktd2lkZ2V0cyBoaWRkZW4nO1xuICAgIHRoaXMubG9iYnlXaWRnZXRzRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm5yLWx3LXBsYXllcnNcIiBpZD1cImx3LXBsYXllcnMtYm94XCI+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibnItbHctc3RhdHVzXCIgaWQ9XCJsdy1zdGF0dXMtYm94XCI+UlVMRVMgUkVBRFkgMCAvIDEwPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLnJvb3QuYXBwZW5kQ2hpbGQodGhpcy5sb2JieVdpZGdldHNFbCk7XG5cbiAgICAvLyAxYy4gU1RBR0UgU0VMRUNUIE1JTkktUE9QT1ZFUlxuICAgIHRoaXMuc3RhZ2VQcmV2aWV3RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0aGlzLnN0YWdlUHJldmlld0VsLmNsYXNzTmFtZSA9ICduci1zdGFnZS1wb3BvdmVyIGhpZGRlbic7XG4gICAgdGhpcy5zdGFnZVByZXZpZXdFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibnItc3AtaGVhZFwiPlxuICAgICAgICA8c3Bhbj5cdUQ4M0RcdURERkEgXHUzMEI5XHUzMEM2XHUzMEZDXHUzMEI4XHU5MDc4XHU2MjlFPC9zcGFuPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwibnItYnRuLXhzLWxpZ2h0XCIgaWQ9XCJzcC1jbG9zZVwiPlx1MjcxNTwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibnItc3AtbGlzdFwiPlxuICAgICAgICAke1NUQUdFX0NBVEFMT0cubWFwKFxuICAgICAgICAgIChzdCkgPT4gYFxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1zcC1jYXJkXCIgZGF0YS1zdGFnZT1cIiR7c3QuaWR9XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibnItc3AtZG90XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7c3QuYmFkZ2VDb2xvcn1cIj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJuci1zcC1uYW1lXCI+JHtzdC5uYW1lfTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibnItc3Atc3ViXCI+JHtzdC5zdWJ0aXRsZX08L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvYnV0dG9uPmBcbiAgICAgICAgKS5qb2luKCcnKX1cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5yb290LmFwcGVuZENoaWxkKHRoaXMuc3RhZ2VQcmV2aWV3RWwpO1xuXG4gICAgLy8gMi4gSU4tR0FNRSBUT1AgSFVEIChOTyBSVUxFUyBsb2dvLCBUaW1lciwgUlVMRSAwMS0xMCwgVmlvbGF0aW9ucywgUlVMRSBMQUIgYnV0dG9uKVxuICAgIHRoaXMuaHVkRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0aGlzLmh1ZEVsLmNsYXNzTmFtZSA9ICduci1odWQgaGlkZGVuJztcbiAgICB0aGlzLmh1ZEVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJuci1odWQtbGVmdFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibnItaHVkLWxvZ29cIj5OTyBSVUxFUzwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibnItdGltZXJcIiBpZD1cIm5yLXRpbWVyXCI+MDU6MDA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm5yLXZpb2wtcGlsbFwiIGlkPVwibnItdmlvbC1waWxsXCI+XHU5MDU1XHU1M0NEIFx1MDBENzA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cIm5yLXJ1bGUtc3RyaXBcIiBpZD1cIm5yLXJ1bGUtc3RyaXBcIj5cbiAgICAgICAgJHtBcnJheS5mcm9tKHsgbGVuZ3RoOiAxMCB9LCAoXywgaSkgPT4ge1xuICAgICAgICAgIGNvbnN0IG4gPSBpICsgMTtcbiAgICAgICAgICBjb25zdCBwYWQgPSBTdHJpbmcobikucGFkU3RhcnQoMiwgJzAnKTtcbiAgICAgICAgICByZXR1cm4gYDxidXR0b24gY2xhc3M9XCJuci1ydWxlLWNoaXBcIiBkYXRhLXJ1bGU9XCIke259XCIgdGl0bGU9XCJSVUxFICR7cGFkfSBcdTMwOTJSVUxFIExBQlx1MzA2N1x1OTU4Qlx1MzA0RlwiPiR7cGFkfTwvYnV0dG9uPmA7XG4gICAgICAgIH0pLmpvaW4oJycpfVxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwibnItaHVkLXJpZ2h0XCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1idG4tc20gbnItYnRuLW1lbW9cIiBpZD1cIm5yLWJ0bi1ub3RlYm9va1wiPlx1RDgzRFx1RENEMyBSVUxFIExBQjwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwibnItYnRuLXNtXCIgaWQ9XCJuci1idG4tbXV0ZVwiIHRpdGxlPVwiXHU5N0YzXHU5MUNGXCI+XHVEODNEXHVERDBBPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1idG4tc21cIiBpZD1cIm5yLWJ0bi1sb2JieVwiIHRpdGxlPVwiXHUzMEVEXHUzMEQzXHUzMEZDXHUzMDc4XCI+XHVEODNDXHVERkUwPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMucm9vdC5hcHBlbmRDaGlsZCh0aGlzLmh1ZEVsKTtcblxuICAgIC8vIDJiLiBDT01QQUNUIExFRlQgTElWRSBSQU5LIExJU1QgKG5vbi1ibG9ja2luZylcbiAgICB0aGlzLnJhbmtMaXN0RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0aGlzLnJhbmtMaXN0RWwuY2xhc3NOYW1lID0gJ25yLWxpdmUtcmFuayBoaWRkZW4nO1xuICAgIHRoaXMucm9vdC5hcHBlbmRDaGlsZCh0aGlzLnJhbmtMaXN0RWwpO1xuXG4gICAgLy8gMy4gQ0VOVEVSIFZJT0xBVElPTiBCQU5ORVIgKE9OTFkgcnVsZSBudW1iZXI6IFx1MjVCMiBSVUxFIDA0KVxuICAgIHRoaXMudmlvbGF0aW9uQmFubmVyRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICB0aGlzLnZpb2xhdGlvbkJhbm5lckVsLmNsYXNzTmFtZSA9ICduci12aW9sYXRpb24tYmFubmVyIGhpZGRlbic7XG4gICAgdGhpcy5yb290LmFwcGVuZENoaWxkKHRoaXMudmlvbGF0aW9uQmFubmVyRWwpO1xuXG4gICAgLy8gM2IuIFRPQVNUIE5PVElGSUNBVElPTlxuICAgIHRoaXMudG9hc3RFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc05hbWUgPSAnbnItdG9hc3QgaGlkZGVuJztcbiAgICB0aGlzLnJvb3QuYXBwZW5kQ2hpbGQodGhpcy50b2FzdEVsKTtcblxuICAgIC8vIDQuIEJSSUdIVCBDQVJUT09OIFRJVExFIC8gUk9PTSBFTlRSWSBPVkVSTEFZXG4gICAgdGhpcy50aXRsZUVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgdGhpcy50aXRsZUVsLmNsYXNzTmFtZSA9ICduci1vdmVybGF5JztcbiAgICB0aGlzLnRpdGxlRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm5yLXRpdGxlLWNhcmRcIj5cbiAgICAgICAgPGgxIGNsYXNzPVwibnItdGl0bGUtbG9nb1wiPk5PIFJVTEVTPC9oMT5cbiAgICAgICAgPHAgY2xhc3M9XCJuci10aXRsZS1zdWJcIj5cdTIwMTUgXHUzMEVCXHUzMEZDXHUzMEVCXHUzMDZFXHUzMDZBXHUzMDQ0XHUzMEEyXHUzMEI5XHUzMEVDXHUzMEMxXHUzMEMzXHUzMEFGIFx1MjAxNTwvcD5cbiAgICAgICAgPHAgY2xhc3M9XCJuci10YWdsaW5lXCI+MTBcdTUwMEJcdTMwNkVcdTk2QTBcdTMwNTdcdTMwRUJcdTMwRkNcdTMwRUJcdTMwOTJcdTYzQThcdTc0MDZcdTMwNTdcdTMwNkFcdTMwNENcdTMwODlcdTMwQjRcdTMwRkNcdTMwRUJcdTMwOTJcdTc2RUVcdTYzMDdcdTMwNUJcdUZGMDE8L3A+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm5yLWxvYmJ5LWlucHV0c1wiPlxuICAgICAgICAgIDxsYWJlbCBjbGFzcz1cIm5yLWZpZWxkXCI+XG4gICAgICAgICAgICA8c3Bhbj5cdTMwNkFcdTMwN0VcdTMwNDg8L3NwYW4+XG4gICAgICAgICAgICA8aW5wdXQgaWQ9XCJuci1uaWNrbmFtZVwiIHR5cGU9XCJ0ZXh0XCIgbWF4bGVuZ3RoPVwiMTJcIiB2YWx1ZT1cIiR7dGhpcy5uaWNrbmFtZX1cIiAvPlxuICAgICAgICAgIDwvbGFiZWw+XG4gICAgICAgICAgPGxhYmVsIGNsYXNzPVwibnItZmllbGRcIj5cbiAgICAgICAgICAgIDxzcGFuPlx1MzBFQlx1MzBGQ1x1MzBFMFx1MzBCM1x1MzBGQ1x1MzBDOTwvc3Bhbj5cbiAgICAgICAgICAgIDxpbnB1dCBpZD1cIm5yLXJvb21jb2RlXCIgdHlwZT1cInRleHRcIiBtYXhsZW5ndGg9XCIxMFwiIHZhbHVlPVwiJHt0aGlzLnJvb21Db2RlfVwiIC8+XG4gICAgICAgICAgPC9sYWJlbD5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm5yLWN0YS1yb3dcIj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwibnItYnRuLXByaW1hcnlcIiBpZD1cIm5yLWVudGVyLWxvYmJ5XCIgYXJpYS1sYWJlbD1cIlN0YXJ0IFBsYXkgXHUzMEVEXHUzMEQzXHUzMEZDXHUzMDZCXHU1MTY1XHUzMDhCXCI+XHUyNUI2IFx1MzBFRFx1MzBEM1x1MzBGQ1x1MzA2Qlx1NTE2NVx1MzA4QjwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1idG4tc3VubnlcIiBpZD1cIm5yLXF1aWNrLXN0YXJ0XCI+XHUyNkExIFx1MzA1OVx1MzA1MFx1OEE2Nlx1NTQwOFx1OTU4Qlx1NTlDQjwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1idG4tc2Vjb25kYXJ5XCIgaWQ9XCJuci1xdWljay1tYXRjaFwiPlx1RDgzQ1x1REYxMCBcdTMwQUZcdTMwQTRcdTMwQzNcdTMwQUZcdTMwREVcdTMwQzNcdTMwQzE8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm5yLWNvbnRyb2xzLWhpbnRcIj5cbiAgICAgICAgICA8c3Bhbj48Yj5BIC8gRDwvYj4gXHU3OUZCXHU1MkQ1PC9zcGFuPlxuICAgICAgICAgIDxzcGFuPjxiPlNwYWNlPC9iPiBcdTMwQjhcdTMwRTNcdTMwRjNcdTMwRDcgLyBcdTU4QzFcdTMwQURcdTMwQzNcdTMwQUY8L3NwYW4+XG4gICAgICAgICAgPHNwYW4+PGI+U2hpZnQ8L2I+IFx1MzBDMFx1MzBDM1x1MzBCN1x1MzBFNTwvc3Bhbj5cbiAgICAgICAgICA8c3Bhbj48Yj5TPC9iPiBcdTMwNTdcdTMwODNcdTMwNENcdTMwODA8L3NwYW4+XG4gICAgICAgICAgPHNwYW4+PGI+VGFiPC9iPiBSVUxFIExBQjwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMucm9vdC5hcHBlbmRDaGlsZCh0aGlzLnRpdGxlRWwpO1xuXG4gICAgLy8gNS4gRlJFRS1URVhUIDEwLVJVTEUgQ1JFQVRJT04gTU9EQUwgKDItY29sdW1uOiBMZWZ0IGlucHV0cyArIFJpZ2h0IExpdmUgUHJldmlldyAmIFdhaXRpbmcgUGxheWVycylcbiAgICB0aGlzLmVkaXRvckVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgdGhpcy5lZGl0b3JFbC5jbGFzc05hbWUgPSAnbnItb3ZlcmxheSBoaWRkZW4nO1xuICAgIHRoaXMuZWRpdG9yRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm5yLW1vZGFsIG5yLWVkaXRvci1tb2RhbFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibnItbW9kYWwtaGVhZGVyXCI+XG4gICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgIDxoMj5cdTI3MEYgXHU5NkEwXHUzMDU3XHUzMEVCXHUzMEZDXHUzMEVCXHU0RjVDXHU2MjEwXHVGRjA4UlVMRSAwMVx1MzAxQzEwXHVGRjA5PC9oMj5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwibnItbXV0ZWRcIj5cdTgxRUFcdTc1MzFcdTMwNkFcdTY1RTVcdTY3MkNcdThBOUVcdTMwNjcxMFx1NTAwQlx1MzA2RVx1MzBFQlx1MzBGQ1x1MzBFQlx1MzA5Mlx1NTE2NVx1NTI5Qlx1MzAwMkFJXHU1QkU5XHU2N0ZCXHUzMDY3XHU1MjI0XHU1QjlBXHU1M0VGXHU4MEZEXHU2MDI3XHUzMDkyXHUzMEMxXHUzMEE3XHUzMEMzXHUzMEFGXHUzMDU3XHUzMDdFXHUzMDU5XHUzMDAyPC9wPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1idG4tc21cIiBpZD1cIm5yLWVkaXRvci1iYWNrXCI+XHUyMTkwIFx1MzBFRFx1MzBEM1x1MzBGQ1x1MzA3ODwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm5yLWVkaXRvci1ncmlkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm5yLWVkaXRvci1zbG90c1wiIGlkPVwibnItZWRpdG9yLXNsb3RzXCI+PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm5yLWVkaXRvci1zaWRlXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibnItc2lkZS1jYXJkXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJuci1zaWRlLXRpdGxlXCI+XHVEODNEXHVERDBEIFx1MzBFOVx1MzBBNFx1MzBENlx1MzBEN1x1MzBFQ1x1MzBEM1x1MzBFNVx1MzBGQzwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibnItc2lkZS1ib2R5XCIgaWQ9XCJuci1lZGl0b3ItcHJldmlld1wiPlx1NURFNlx1MzA2RVx1MzBFQlx1MzBGQ1x1MzBFQlx1NkIwNFx1MzA5Mlx1OTA3OFx1MzA5M1x1MzA2N1x1MzAwQ0FJXHU1QkU5XHU2N0ZCXHUzMDBEXHUzMDkyXHU2MkJDXHUzMDU5XHUzMDY4XHU1MjI0XHU1QjlBXHUzMEVEXHUzMEI4XHUzMEMzXHUzMEFGXHUzMDkyXHU3OEJBXHU4QThEXHUzMDY3XHUzMDREXHUzMDdFXHUzMDU5XHUzMDAyPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJuci1zaWRlLWNhcmRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm5yLXNpZGUtdGl0bGVcIj5cdUQ4M0NcdURGQUUgXHUzMEVEXHUzMEQzXHUzMEZDXHU1Rjg1XHU2QTVGXHU0RTJEPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJuci1zaWRlLWJvZHlcIiBpZD1cIm5yLWVkaXRvci13YWl0aW5nXCI+PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJuci1tb2RhbC1mb290ZXJcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm5yLWVkaXRvci1jb3VudFwiIGlkPVwibnItZWRpdG9yLWNvdW50XCI+XHU1QkU5XHU2N0ZCXHU5MDFBXHU5MDRFXHVGRjFBMCAvIDEwPC9zcGFuPlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7Z2FwOjhweDtmbGV4LXdyYXA6d3JhcDtcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1idG4tc2Vjb25kYXJ5XCIgaWQ9XCJuci1ydWxlLWNsZWFyXCI+XHVEODNEXHVEREQxIFx1NTE2OFx1NkQ4OFx1NTNCQjwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm5yLWJ0bi1zdW5ueVwiIGlkPVwibnItcnVsZS1hdXRvZmlsbFwiPlx1RDgzQ1x1REZCMiBcdTgxRUFcdTUyRDVcdTc1MUZcdTYyMTA8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1idG4tcHJpbWFyeVwiIGlkPVwibnItcnVsZS1sYXVuY2hcIj5cdTI1QjYgXHUzMEVCXHUzMEZDXHUzMEVCXHU3OEJBXHU1QjlBXHUzMEZCXHU5NThCXHU1OUNCPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLnJvb3QuYXBwZW5kQ2hpbGQodGhpcy5lZGl0b3JFbCk7XG5cbiAgICAvLyA2LiBGVUxMIFJVTEUgTEFCIFNMSURFLU9WRVIgKE5PTi1CTE9DS0lORylcbiAgICB0aGlzLnJ1bGVMYWJFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMucnVsZUxhYkVsLmNsYXNzTmFtZSA9ICdybC1wYW5lbCBoaWRkZW4nO1xuICAgIHRoaXMucm9vdC5hcHBlbmRDaGlsZCh0aGlzLnJ1bGVMYWJFbCk7XG4gICAgdGhpcy5ydWxlTGFiID0gbmV3IFJ1bGVMYWJDb250cm9sbGVyKHRoaXMucmVjb3JkZXIsIHRoaXMucnVsZUxhYkVsLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2xvYmJ5Jykge1xuICAgICAgICBQbGF0Zm9ybS5zZXRUb3VjaENvbnRyb2xzKHRydWUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gNy4gUE9TVC1HQU1FIFJVTEUgRVhQT1NFRCAoUG9kaXVtLCBBd2FyZHMsIFRvcCA1IFZpb2xhdGVkLCAxMCBSdWxlIENhcmRzKVxuICAgIHRoaXMuZ2FtZW92ZXJFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHRoaXMuZ2FtZW92ZXJFbC5jbGFzc05hbWUgPSAnbnItb3ZlcmxheSBoaWRkZW4nO1xuICAgIHRoaXMuZ2FtZW92ZXJFbC5pbm5lckhUTUwgPSBgPGRpdiBjbGFzcz1cIm5yLW1vZGFsIG5yLXJlc3VsdC1tb2RhbFwiIGlkPVwibnItcmVzdWx0LWJvZHlcIj48L2Rpdj5gO1xuICAgIHRoaXMucm9vdC5hcHBlbmRDaGlsZCh0aGlzLmdhbWVvdmVyRWwpO1xuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgcmVhZElucHV0cyA9ICgpID0+IHtcbiAgICAgIGNvbnN0IG5pY2tFbCA9IHRoaXMudGl0bGVFbC5xdWVyeVNlbGVjdG9yPEhUTUxJbnB1dEVsZW1lbnQ+KCcjbnItbmlja25hbWUnKTtcbiAgICAgIGNvbnN0IHJvb21FbCA9IHRoaXMudGl0bGVFbC5xdWVyeVNlbGVjdG9yPEhUTUxJbnB1dEVsZW1lbnQ+KCcjbnItcm9vbWNvZGUnKTtcbiAgICAgIHRoaXMubmlja25hbWUgPSAobmlja0VsPy52YWx1ZS50cmltKCkgfHwgJ1AxJykuc2xpY2UoMCwgMTIpO1xuICAgICAgdGhpcy5yb29tQ29kZSA9IChyb29tRWw/LnZhbHVlLnRyaW0oKS50b1VwcGVyQ2FzZSgpIHx8ICdQT1AwMScpLnNsaWNlKDAsIDEwKTtcbiAgICAgIFBsYXRmb3JtLnNhdmVEYXRhKCdwcm9maWxlJywgeyBuaWNrbmFtZTogdGhpcy5uaWNrbmFtZSB9KTtcbiAgICB9O1xuXG4gICAgdGhpcy50aXRsZUVsLnF1ZXJ5U2VsZWN0b3IoJyNuci1lbnRlci1sb2JieScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2soKTtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgcmVhZElucHV0cygpO1xuICAgICAgdGhpcy5uZXQudHJ5Q29ubmVjdE9ubGluZSh0aGlzLnJvb21Db2RlLCB0aGlzLm5pY2tuYW1lKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB0aGlzLmVudGVyTG9iYnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGl0bGVFbC5xdWVyeVNlbGVjdG9yKCcjbnItcXVpY2stc3RhcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIudW5sb2NrKCk7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgIHJlYWRJbnB1dHMoKTtcbiAgICAgIHRoaXMuc3RhcnRNYXRjaE5vdygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50aXRsZUVsLnF1ZXJ5U2VsZWN0b3IoJyNuci1xdWljay1tYXRjaCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2soKTtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgcmVhZElucHV0cygpO1xuICAgICAgdGhpcy5uZXQudHJ5Q29ubmVjdE9ubGluZSgnUVVJQ0snLCB0aGlzLm5pY2tuYW1lKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB0aGlzLmVudGVyTG9iYnkoKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdcdTMwQUZcdTMwQTRcdTMwQzNcdTMwQUZcdTMwREVcdTMwQzNcdTMwQzFcdTMwNkVcdTMwRURcdTMwRDNcdTMwRkNcdTMwNkJcdTUzQzJcdTUyQTBcdTMwNTdcdTMwN0VcdTMwNTdcdTMwNUZcdUZGMDEnKTtcbiAgICB9KTtcblxuICAgIC8vIExvYmJ5IFRvcCBCYXJcbiAgICB0aGlzLmxvYmJ5QmFyRWwucXVlcnlTZWxlY3RvcignI2xiLWNvcHktaW52aXRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBjb25zdCB1cmwgPSBgJHt3aW5kb3cubG9jYXRpb24ub3JpZ2lufSR7d2luZG93LmxvY2F0aW9uLnBhdGhuYW1lfT9yb29tPSR7ZW5jb2RlVVJJQ29tcG9uZW50KHRoaXMubmV0LnJvb21Db2RlKX1gO1xuICAgICAgbmF2aWdhdG9yLmNsaXBib2FyZD8ud3JpdGVUZXh0KHVybCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYFx1NjJEQlx1NUY4NVVSTFx1MzA5Mlx1MzBCM1x1MzBENFx1MzBGQ1x1MzA1N1x1MzA3RVx1MzA1N1x1MzA1Rlx1RkYwMSAoUk9PTTogJHt0aGlzLm5ldC5yb29tQ29kZX0pYCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYmJ5QmFyRWwucXVlcnlTZWxlY3RvcignI2xiLXN0YWdlLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGFnZVByZXZpZXdPcGVuID0gIXRoaXMuc3RhZ2VQcmV2aWV3T3BlbjtcbiAgICAgIHRoaXMuc3RhZ2VQcmV2aWV3RWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXRoaXMuc3RhZ2VQcmV2aWV3T3Blbik7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN0YWdlUHJldmlld0VsLnF1ZXJ5U2VsZWN0b3IoJyNzcC1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhZ2VQcmV2aWV3T3BlbiA9IGZhbHNlO1xuICAgICAgdGhpcy5zdGFnZVByZXZpZXdFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3RhZ2VQcmV2aWV3RWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5uci1zcC1jYXJkJykuZm9yRWFjaCgoY2FyZCkgPT4ge1xuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIGNvbnN0IHN0SWQgPSBjYXJkLmRhdGFzZXQuc3RhZ2UgYXMgU3RhZ2VJZDtcbiAgICAgICAgdGhpcy5uZXQudXBkYXRlUm9vbVNldHRpbmdzKHsgc3RhZ2VJZDogc3RJZCB9KTtcbiAgICAgICAgdGhpcy5zdGFnZVByZXZpZXdPcGVuID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc3RhZ2VQcmV2aWV3RWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIGNvbnN0IG1ldGEgPSBTVEFHRV9DQVRBTE9HLmZpbmQoKHMpID0+IHMuaWQgPT09IHN0SWQpO1xuICAgICAgICBpZiAobWV0YSkgdGhpcy5zaG93VG9hc3QoYFx1MzBCOVx1MzBDNlx1MzBGQ1x1MzBCOFx1MzA5Mlx1MzAwQyR7bWV0YS5uYW1lfVx1MzAwRFx1MzA2Qlx1NTkwOVx1NjZGNFx1MzA1N1x1MzA3RVx1MzA1N1x1MzA1RmApO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYmJ5QmFyRWwucXVlcnlTZWxlY3RvcignI2xiLXB1Yi1idG4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMubmV0LnVwZGF0ZVJvb21TZXR0aW5ncyh7IGlzUHVibGljOiAhdGhpcy5uZXQubGF0ZXN0U25hcHNob3QuaXNQdWJsaWMgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYmJ5QmFyRWwucXVlcnlTZWxlY3RvcignI2xiLWNwdS1idG4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMubmV0LnVwZGF0ZVJvb21TZXR0aW5ncyh7IGNwdUVuYWJsZWQ6ICF0aGlzLm5ldC5sYXRlc3RTbmFwc2hvdC5jcHVFbmFibGVkIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2JieUJhckVsLnF1ZXJ5U2VsZWN0b3IoJyNsYi1ydWxlLWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuUnVsZUVkaXRvcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2JieUJhckVsLnF1ZXJ5U2VsZWN0b3IoJyNsYi1yZWFkeS1idG4nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMubmV0LnRvZ2dsZVJlYWR5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYmJ5QmFyRWwucXVlcnlTZWxlY3RvcignI2xiLXN0YXJ0LWJ0bicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgY29uc3QgcmVhZHlSdWxlcyA9IHRoaXMudmFsaWRhdGVkUnVsZXMuZmlsdGVyKChyKTogciBpcyBTdHJ1Y3R1cmVkUnVsZSA9PiByICE9PSBudWxsKTtcbiAgICAgIHRoaXMuc3RhcnRNYXRjaE5vdyhyZWFkeVJ1bGVzLmxlbmd0aCA9PT0gMTAgPyByZWFkeVJ1bGVzIDogdW5kZWZpbmVkKTtcbiAgICB9KTtcblxuICAgIC8vIEluLWdhbWUgSFVEXG4gICAgdGhpcy5odWRFbC5xdWVyeVNlbGVjdG9yKCcjbnItYnRuLW5vdGVib29rJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnRvZ2dsZU5vdGVib29rKCk7XG4gICAgfSk7XG4gICAgdGhpcy5odWRFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm5yLXJ1bGUtY2hpcCcpLmZvckVhY2goKGNoaXApID0+IHtcbiAgICAgIGNoaXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgICBjb25zdCBySWQgPSBOdW1iZXIoY2hpcC5kYXRhc2V0LnJ1bGUpO1xuICAgICAgICB0aGlzLnJ1bGVMYWIub3BlbihySWQpO1xuICAgICAgICBQbGF0Zm9ybS5zZXRUb3VjaENvbnRyb2xzKGZhbHNlKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICAgIHRoaXMuaHVkRWwucXVlcnlTZWxlY3RvcignI25yLWJ0bi1tdXRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gc291bmRNYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICAgIChlLmN1cnJlbnRUYXJnZXQgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIH0pO1xuICAgIHRoaXMuaHVkRWwucXVlcnlTZWxlY3RvcignI25yLWJ0bi1sb2JieScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5yZXR1cm5Ub0xvYmJ5KCk7XG4gICAgfSk7XG5cbiAgICAvLyBSdWxlIEVkaXRvclxuICAgIHRoaXMuZWRpdG9yRWwucXVlcnlTZWxlY3RvcignI25yLWVkaXRvci1iYWNrJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVudGVyTG9iYnkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWRpdG9yRWwucXVlcnlTZWxlY3RvcignI25yLXJ1bGUtY2xlYXInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMucnVsZUlucHV0cyA9IEFycmF5LmZyb20oeyBsZW5ndGg6IDEwIH0sICgpID0+ICcnKTtcbiAgICAgIHRoaXMudmFsaWRhdGVkUnVsZXMgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiAxMCB9LCAoKSA9PiBudWxsKTtcbiAgICAgIHRoaXMucnVsZVN0YXR1c2VzID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogMTAgfSwgKCkgPT4gKHsgb2s6IGZhbHNlLCBtc2c6ICcnIH0pKTtcbiAgICAgIHRoaXMuc3luY1J1bGVQcm9ncmVzc1RvUm9vbSgpO1xuICAgICAgdGhpcy5yZW5kZXJSdWxlRWRpdG9yU2xvdHMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWRpdG9yRWwucXVlcnlTZWxlY3RvcignI25yLXJ1bGUtYXV0b2ZpbGwnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBhc3luYyAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgIGNvbnN0IGdlbmVyYXRlZCA9IGF3YWl0IHRoaXMubmV0LmdlbmVyYXRlUnVsZXNXaXRoU2VydmVyT3JMb2NhbCh0aGlzLm5pY2tuYW1lKTtcbiAgICAgIGxldCBnZW5JZHggPSAwO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMDsgaSsrKSB7XG4gICAgICAgIGlmICghdGhpcy52YWxpZGF0ZWRSdWxlc1tpXSkge1xuICAgICAgICAgIHdoaWxlIChcbiAgICAgICAgICAgIGdlbklkeCA8IGdlbmVyYXRlZC5sZW5ndGggJiZcbiAgICAgICAgICAgIHRoaXMudmFsaWRhdGVkUnVsZXMuc29tZSgocikgPT4gciAmJiByLm9yaWdpbmFsVGV4dCA9PT0gZ2VuZXJhdGVkW2dlbklkeF0ub3JpZ2luYWxUZXh0KVxuICAgICAgICAgICkge1xuICAgICAgICAgICAgZ2VuSWR4Kys7XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmIChnZW5JZHggPCBnZW5lcmF0ZWQubGVuZ3RoKSB7XG4gICAgICAgICAgICBjb25zdCByID0geyAuLi5nZW5lcmF0ZWRbZ2VuSWR4XSwgaWQ6IGkgKyAxIH07XG4gICAgICAgICAgICB0aGlzLnZhbGlkYXRlZFJ1bGVzW2ldID0gcjtcbiAgICAgICAgICAgIHRoaXMucnVsZUlucHV0c1tpXSA9IHIub3JpZ2luYWxUZXh0O1xuICAgICAgICAgICAgdGhpcy5ydWxlU3RhdHVzZXNbaV0gPSB7IG9rOiB0cnVlLCBtc2c6ICdPSycsIHN1bW1hcnk6IHIub3JpZ2luYWxUZXh0IH07XG4gICAgICAgICAgICBnZW5JZHgrKztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY1J1bGVQcm9ncmVzc1RvUm9vbSgpO1xuICAgICAgdGhpcy5yZW5kZXJSdWxlRWRpdG9yU2xvdHMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWRpdG9yRWwucXVlcnlTZWxlY3RvcignI25yLXJ1bGUtbGF1bmNoJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgYXN5bmMgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgICAgaWYgKHRoaXMucnVsZUlucHV0c1tpXS50cmltKCkgJiYgIXRoaXMudmFsaWRhdGVkUnVsZXNbaV0pIHtcbiAgICAgICAgICBhd2FpdCB0aGlzLnZhbGlkYXRlU2luZ2xlUnVsZVNsb3QoaSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGNvbnN0IHZhbGlkTGlzdCA9IHRoaXMudmFsaWRhdGVkUnVsZXMuZmlsdGVyKChyKTogciBpcyBTdHJ1Y3R1cmVkUnVsZSA9PiByICE9PSBudWxsKTtcbiAgICAgIGlmICh2YWxpZExpc3QubGVuZ3RoIDwgMTApIHtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoYFx1MzA0Mlx1MzA2OCAkezEwIC0gdmFsaWRMaXN0Lmxlbmd0aH0gXHU1MDBCXHUzMDZFXHUzMEVCXHUzMEZDXHUzMEVCXHUzMDkyXHU1MTY1XHU1MjlCXHVGRjA4XHUzMDdFXHUzMDVGXHUzMDZGXHU4MUVBXHU1MkQ1XHU3NTFGXHU2MjEwXHVGRjA5XHUzMDU3XHUzMDY2XHUzMDRGXHUzMDYwXHUzMDU1XHUzMDQ0XHVGRjAxYCk7XG4gICAgICAgIHRoaXMucmVuZGVyUnVsZUVkaXRvclNsb3RzKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3RhcnRNYXRjaE5vdyh2YWxpZExpc3QubWFwKChyLCBpZHgpID0+ICh7IC4uLnIsIGlkOiBpZHggKyAxIH0pKSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJ1bGVFZGl0b3JTbG90cygpOiB2b2lkIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmVkaXRvckVsLnF1ZXJ5U2VsZWN0b3IoJyNuci1lZGl0b3Itc2xvdHMnKTtcbiAgICBpZiAoIWNvbnRhaW5lcikgcmV0dXJuO1xuXG4gICAgY29udGFpbmVyLmlubmVySFRNTCA9IEFycmF5LmZyb20oeyBsZW5ndGg6IDEwIH0sIChfLCBpKSA9PiB7XG4gICAgICBjb25zdCBwYWQgPSBTdHJpbmcoaSArIDEpLnBhZFN0YXJ0KDIsICcwJyk7XG4gICAgICBjb25zdCBzdCA9IHRoaXMucnVsZVN0YXR1c2VzW2ldO1xuICAgICAgY29uc3Qgc3RhdHVzQ2xzID0gc3QubXNnID8gKHN0Lm9rID8gJ29rJyA6ICdlcnInKSA6ICcnO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm5yLXNsb3Qtcm93ICR7aSA9PT0gdGhpcy5mb2N1c2VkUnVsZVNsb3QgPyAnZm9jdXNlZCcgOiAnJ31cIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm5yLXJ1bGUtYmFkZ2VcIj5SVUxFICR7cGFkfTwvc3Bhbj5cbiAgICAgICAgICA8aW5wdXQgY2xhc3M9XCJuci1zbG90LWlucHV0XCIgZGF0YS1zbG90PVwiJHtpfVwiIHR5cGU9XCJ0ZXh0XCJcbiAgICAgICAgICAgIHZhbHVlPVwiJHt0aGlzLmVzY2FwZUh0bWwodGhpcy5ydWxlSW5wdXRzW2ldKX1cIlxuICAgICAgICAgICAgcGxhY2Vob2xkZXI9XCJcdTRGOEJcdUZGMUFcdThENjRcdTMwNDRcdTVFOEFcdTMwOTJcdThFMEZcdTMwOTNcdTMwNjdcdTMwNkZcdTMwNDRcdTMwNTFcdTMwNkFcdTMwNDQgLyAzXHU1NkRFXHU5MDIzXHU3RDlBXHUzMEI4XHUzMEUzXHUzMEYzXHUzMEQ3XHU3OTgxXHU2QjYyXCIgLz5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwibnItYnRuLXhzLWNoZWNrXCIgZGF0YS1jaGVjaz1cIiR7aX1cIj5BSVx1NUJFOVx1NjdGQjwvYnV0dG9uPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibnItc2xvdC1zdGF0dXMgJHtzdGF0dXNDbHN9XCI+JHt0aGlzLmVzY2FwZUh0bWwoc3QubXNnKX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9KS5qb2luKCcnKTtcblxuICAgIGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yQWxsPEhUTUxJbnB1dEVsZW1lbnQ+KCcubnItc2xvdC1pbnB1dCcpLmZvckVhY2goKGlucCkgPT4ge1xuICAgICAgaW5wLmFkZEV2ZW50TGlzdGVuZXIoJ2ZvY3VzJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmZvY3VzZWRSdWxlU2xvdCA9IE51bWJlcihpbnAuZGF0YXNldC5zbG90KTtcbiAgICAgICAgdGhpcy51cGRhdGVFZGl0b3JQcmV2aWV3KCk7XG4gICAgICB9KTtcbiAgICAgIGlucC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGlucC5kYXRhc2V0LnNsb3QpO1xuICAgICAgICB0aGlzLnJ1bGVJbnB1dHNbaWR4XSA9IGlucC52YWx1ZTtcbiAgICAgICAgdGhpcy52YWxpZGF0ZWRSdWxlc1tpZHhdID0gbnVsbDtcbiAgICAgICAgdGhpcy5ydWxlU3RhdHVzZXNbaWR4XSA9IHsgb2s6IGZhbHNlLCBtc2c6ICcnIH07XG4gICAgICAgIHRoaXMuc3luY1J1bGVQcm9ncmVzc1RvUm9vbSgpO1xuICAgICAgICB0aGlzLnVwZGF0ZUVkaXRvclByZXZpZXcoKTtcbiAgICAgIH0pO1xuICAgICAgaW5wLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgICBpZiAoKGUgYXMgS2V5Ym9hcmRFdmVudCkua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgdGhpcy52YWxpZGF0ZVNpbmdsZVJ1bGVTbG90KE51bWJlcihpbnAuZGF0YXNldC5zbG90KSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1jaGVja10nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmNoZWNrKTtcbiAgICAgICAgdGhpcy5mb2N1c2VkUnVsZVNsb3QgPSBpZHg7XG4gICAgICAgIHRoaXMudmFsaWRhdGVTaW5nbGVSdWxlU2xvdChpZHgpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCB2YWxpZENvdW50ID0gdGhpcy52YWxpZGF0ZWRSdWxlcy5maWx0ZXIoQm9vbGVhbikubGVuZ3RoO1xuICAgIGNvbnN0IGNudEVsID0gdGhpcy5lZGl0b3JFbC5xdWVyeVNlbGVjdG9yKCcjbnItZWRpdG9yLWNvdW50Jyk7XG4gICAgaWYgKGNudEVsKSBjbnRFbC50ZXh0Q29udGVudCA9IGBcdTVCRTlcdTY3RkJcdTkwMUFcdTkwNEVcdUZGMUEke3ZhbGlkQ291bnR9IC8gMTBgO1xuICAgIHRoaXMudXBkYXRlRWRpdG9yUHJldmlldygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVFZGl0b3JQcmV2aWV3KCk6IHZvaWQge1xuICAgIGNvbnN0IHByZXZFbCA9IHRoaXMuZWRpdG9yRWwucXVlcnlTZWxlY3RvcignI25yLWVkaXRvci1wcmV2aWV3Jyk7XG4gICAgaWYgKHByZXZFbCkge1xuICAgICAgY29uc3QgaSA9IHRoaXMuZm9jdXNlZFJ1bGVTbG90O1xuICAgICAgY29uc3QgcGFkID0gU3RyaW5nKGkgKyAxKS5wYWRTdGFydCgyLCAnMCcpO1xuICAgICAgY29uc3QgciA9IHRoaXMudmFsaWRhdGVkUnVsZXNbaV07XG4gICAgICBjb25zdCBzdCA9IHRoaXMucnVsZVN0YXR1c2VzW2ldO1xuICAgICAgaWYgKHIpIHtcbiAgICAgICAgcHJldkVsLmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwibnItcHJldi1va1wiPjxiPlJVTEUgJHtwYWR9IFx1NUJFOVx1NjdGQk9LPC9iPjxicj4ke3RoaXMuZXNjYXBlSHRtbChzdC5zdW1tYXJ5IHx8IHIub3JpZ2luYWxUZXh0KX08L2Rpdj5gO1xuICAgICAgfSBlbHNlIGlmIChzdC5tc2cpIHtcbiAgICAgICAgcHJldkVsLmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwibnItcHJldi1lcnJcIj48Yj5SVUxFICR7cGFkfSBcdTg5ODFcdTRGRUVcdTZCNjM8L2I+PGJyPiR7dGhpcy5lc2NhcGVIdG1sKHN0Lm1zZyl9PC9kaXY+YDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHByZXZFbC50ZXh0Q29udGVudCA9IGBSVUxFICR7cGFkfSBcdTMwOTJcdTUxNjVcdTUyOUJcdTMwNTdcdTMwNjZcdTMwMENBSVx1NUJFOVx1NjdGQlx1MzAwRFx1MzA5Mlx1NjJCQ1x1MzA1N1x1MzA2Nlx1MzA0Rlx1MzA2MFx1MzA1NVx1MzA0NFx1MzAwMmA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3Qgd2FpdEVsID0gdGhpcy5lZGl0b3JFbC5xdWVyeVNlbGVjdG9yKCcjbnItZWRpdG9yLXdhaXRpbmcnKTtcbiAgICBpZiAod2FpdEVsKSB7XG4gICAgICBjb25zdCBwbGF5ZXJzID0gdGhpcy5uZXQubGF0ZXN0U25hcHNob3QucGxheWVycztcbiAgICAgIHdhaXRFbC5pbm5lckhUTUwgPSBwbGF5ZXJzXG4gICAgICAgIC5tYXAoKHApID0+IGA8c3BhbiBjbGFzcz1cIm5yLXdhaXQtY2hpcFwiPiR7dGhpcy5lc2NhcGVIdG1sKHAubmFtZSl9PC9zcGFuPmApXG4gICAgICAgIC5qb2luKCcnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHZhbGlkYXRlU2luZ2xlUnVsZVNsb3QoaWR4OiBudW1iZXIpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCB0ZXh0ID0gKHRoaXMucnVsZUlucHV0c1tpZHhdID8/ICcnKS50cmltKCk7XG4gICAgaWYgKCF0ZXh0KSB7XG4gICAgICB0aGlzLnZhbGlkYXRlZFJ1bGVzW2lkeF0gPSBudWxsO1xuICAgICAgdGhpcy5ydWxlU3RhdHVzZXNbaWR4XSA9IHsgb2s6IGZhbHNlLCBtc2c6ICdcdTg5ODFcdTRGRUVcdTZCNjM6IFx1NTE2NVx1NTI5Qlx1MzA1N1x1MzA2Nlx1MzA0Rlx1MzA2MFx1MzA1NVx1MzA0NCcgfTtcbiAgICAgIHRoaXMuc3luY1J1bGVQcm9ncmVzc1RvUm9vbSgpO1xuICAgICAgdGhpcy5yZW5kZXJSdWxlRWRpdG9yU2xvdHMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBvdGhlcnMgPSB0aGlzLnZhbGlkYXRlZFJ1bGVzLmZpbHRlcihcbiAgICAgIChyLCBpKTogciBpcyBTdHJ1Y3R1cmVkUnVsZSA9PiByICE9PSBudWxsICYmIGkgIT09IGlkeFxuICAgICk7XG4gICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5uZXQucGFyc2VSdWxlV2l0aFNlcnZlck9yTG9jYWwodGV4dCwgb3RoZXJzKTtcbiAgICBpZiAoIXJlcy52YWxpZCB8fCAhcmVzLnJ1bGUpIHtcbiAgICAgIHRoaXMudmFsaWRhdGVkUnVsZXNbaWR4XSA9IG51bGw7XG4gICAgICB0aGlzLnJ1bGVTdGF0dXNlc1tpZHhdID0ge1xuICAgICAgICBvazogZmFsc2UsXG4gICAgICAgIG1zZzogcmVzLnJlYXNvbiB8fCAnXHU4OTgxXHU0RkVFXHU2QjYzXHVGRjFBXHU1MjI1XHUzMDZFXHU4ODY4XHU3M0ZFXHUzMDZCXHU4QTAwXHUzMDQ0XHU2M0RCXHUzMDQ4XHUzMDY2XHUzMDRGXHUzMDYwXHUzMDU1XHUzMDQ0XHUzMDAyJyxcbiAgICAgIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudmFsaWRhdGVkUnVsZXNbaWR4XSA9IHtcbiAgICAgICAgaWQ6IGlkeCArIDEsXG4gICAgICAgIGF1dGhvck5hbWU6IHRoaXMubmlja25hbWUsXG4gICAgICAgIC4uLnJlcy5ydWxlLFxuICAgICAgfTtcbiAgICAgIHRoaXMucnVsZVN0YXR1c2VzW2lkeF0gPSB7XG4gICAgICAgIG9rOiB0cnVlLFxuICAgICAgICBtc2c6ICdPSycsXG4gICAgICAgIHN1bW1hcnk6IHJlcy5ub3JtYWxpemVkU3VtbWFyeSB8fCB0ZXh0LFxuICAgICAgfTtcbiAgICB9XG4gICAgdGhpcy5zeW5jUnVsZVByb2dyZXNzVG9Sb29tKCk7XG4gICAgdGhpcy5yZW5kZXJSdWxlRWRpdG9yU2xvdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1J1bGVQcm9ncmVzc1RvUm9vbSgpOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudCA9IHRoaXMudmFsaWRhdGVkUnVsZXMuZmlsdGVyKEJvb2xlYW4pLmxlbmd0aDtcbiAgICB0aGlzLm5ldC5zZXRSdWxlUHJvZ3Jlc3MoY291bnQpO1xuICB9XG5cbiAgcHVibGljIGVudGVyTG9iYnkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnbG9iYnknO1xuICAgIHRoaXMubGFzdEdhbWVvdmVyU2hvd24gPSBmYWxzZTtcbiAgICB0aGlzLnJ1bGVMYWIuY2xvc2UoKTtcbiAgICB0aGlzLnRpdGxlRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5lZGl0b3JFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmFua0xpc3RFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmdhbWVvdmVyRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy52aW9sYXRpb25CYW5uZXJFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmxvYmJ5QmFyRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5sb2JieVdpZGdldHNFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBQbGF0Zm9ybS5zZXRUb3VjaENvbnRyb2xzKHRydWUpO1xuICB9XG5cbiAgcHVibGljIHJldHVyblRvTG9iYnkoKTogdm9pZCB7XG4gICAgdGhpcy5uZXQucmV0dXJuVG9Mb2JieSgpO1xuICAgIHRoaXMuZW50ZXJMb2JieSgpO1xuICB9XG5cbiAgcHVibGljIG9wZW5SdWxlRWRpdG9yKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3J1bGVfZWRpdG9yJztcbiAgICB0aGlzLnRpdGxlRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdGFnZVByZXZpZXdFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN0YWdlUHJldmlld09wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmVkaXRvckVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVuZGVyUnVsZUVkaXRvclNsb3RzKCk7XG4gICAgUGxhdGZvcm0uc2V0VG91Y2hDb250cm9scyhmYWxzZSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRNYXRjaE5vdyhydWxlcz86IFN0cnVjdHVyZWRSdWxlW10pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmxhc3RHYW1lb3ZlclNob3duID0gZmFsc2U7XG4gICAgdGhpcy5yZWNvcmRlci5yZXNldCgpO1xuICAgIHRoaXMucnVsZUxhYi5yZXNldEFsbCgpO1xuICAgIHRoaXMucnVsZUxhYi5jbG9zZSgpO1xuICAgIHRoaXMudGl0bGVFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmxvYmJ5QmFyRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5sb2JieVdpZGdldHNFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN0YWdlUHJldmlld0VsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZWRpdG9yRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nYW1lb3ZlckVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5yYW5rTGlzdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIFBsYXRmb3JtLnNldFRvdWNoQ29udHJvbHModHJ1ZSk7XG5cbiAgICB0aGlzLm5ldC5zdGFydE1hdGNoKFxuICAgICAgdGhpcy5zZWxlY3RlZE1vZGUsXG4gICAgICBydWxlcyxcbiAgICAgIHRoaXMubmlja25hbWUsXG4gICAgICB0aGlzLnJvb21Db2RlLFxuICAgICAgdGhpcy5uZXQubGF0ZXN0U25hcHNob3Quc3RhZ2VJZFxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTm90ZWJvb2soZm9yY2U/OiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgJiYgdGhpcy5zY3JlZW4gIT09ICdnYW1lb3ZlcicpIHJldHVybjtcbiAgICBjb25zdCB3YW50T3BlbiA9IGZvcmNlICE9PSB1bmRlZmluZWQgPyBmb3JjZSA6ICF0aGlzLnJ1bGVMYWIuaXNPcGVuO1xuICAgIGlmICh3YW50T3Blbikge1xuICAgICAgdGhpcy5ydWxlTGFiLm9wZW4oKTtcbiAgICAgIFBsYXRmb3JtLnNldFRvdWNoQ29udHJvbHMoZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJ1bGVMYWIuY2xvc2UoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KG1zZzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEVsLnRleHRDb250ZW50ID0gbXNnO1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIHRoaXMudG9hc3RUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0sIDI2MDApO1xuICB9XG5cbiAgcHVibGljIG9uVmlvbGF0aW9uKGV2OiBWaW9sYXRpb25FdmVudCk6IHZvaWQge1xuICAgIHRoaXMucmVjb3JkZXIuY2FwdHVyZVZpb2xhdGlvbihldiwgdGhpcy5uZXQubGF0ZXN0U25hcHNob3QpO1xuICAgIHRoaXMucnVsZUxhYi5ub3RpZnlOZXdWaW9sYXRpb24oZXYucnVsZU51bWJlcnMpO1xuXG4gICAgZm9yIChjb25zdCBudW0gb2YgZXYucnVsZU51bWJlcnMpIHtcbiAgICAgIGNvbnN0IGNoaXAgPSB0aGlzLmh1ZEVsLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KGAubnItcnVsZS1jaGlwW2RhdGEtcnVsZT1cIiR7bnVtfVwiXWApO1xuICAgICAgaWYgKGNoaXApIHtcbiAgICAgICAgY2hpcC5jbGFzc0xpc3QucmVtb3ZlKCdmbGFzaCcpO1xuICAgICAgICB2b2lkIGNoaXAub2Zmc2V0V2lkdGg7XG4gICAgICAgIGNoaXAuY2xhc3NMaXN0LmFkZCgnZmxhc2gnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDZW50ZXIgY29taWNhbCBiYW5uZXI6IE9OTFkgcnVsZSBudW1iZXIgKFx1MjVCMiBSVUxFIDA0KSFcbiAgICBjb25zdCBydWxlU3RyID0gZXYucnVsZU51bWJlcnNcbiAgICAgIC5tYXAoKG4pID0+IGBcdTI1QjIgUlVMRSAke1N0cmluZyhuKS5wYWRTdGFydCgyLCAnMCcpfWApXG4gICAgICAuam9pbignICYgJyk7XG4gICAgdGhpcy52aW9sYXRpb25CYW5uZXJFbC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibnItdmItY29kZVwiPiR7cnVsZVN0cn08L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJuci12Yi13aG9cIj4ke3RoaXMuZXNjYXBlSHRtbChldi5wbGF5ZXJOYW1lKX08L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMudmlvbGF0aW9uQmFubmVyRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMuYmFubmVyVGltZW91dCAhPT0gbnVsbCkgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmJhbm5lclRpbWVvdXQpO1xuICAgIHRoaXMuYmFubmVyVGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudmlvbGF0aW9uQmFubmVyRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSwgMTYwMCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlRnJvbVNuYXBzaG90KHNuYXA6IFdvcmxkU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnJ1bGVMYWIuY3VycmVudFN0YWdlSWQgPSBzbmFwLnN0YWdlSWQ7XG4gICAgaWYgKHNuYXAucGhhc2UgPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5yZWNvcmRlci5yZWNvcmRTbmFwc2hvdChzbmFwKTtcbiAgICB9XG5cbiAgICBpZiAoc25hcC5waGFzZSA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuc2NyZWVuID09PSAnbG9iYnknKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMubG9iYnlCYXJFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubG9iYnlXaWRnZXRzRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN0YWdlUHJldmlld0VsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5odWRFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucmFua0xpc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgTG9iYnkgVG9wIEJhciAmIE1pbmktV2lkZ2V0c1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2xvYmJ5JyB8fCB0aGlzLnNjcmVlbiA9PT0gJ3J1bGVfZWRpdG9yJykge1xuICAgICAgY29uc3Qgcm9vbUVsID0gdGhpcy5sb2JieUJhckVsLnF1ZXJ5U2VsZWN0b3IoJyNsYi1yb29tLWNvZGUnKTtcbiAgICAgIGlmIChyb29tRWwpIHJvb21FbC50ZXh0Q29udGVudCA9IGBST09NIDogJHtzbmFwLnJvb21Db2RlfWA7XG4gICAgICBjb25zdCBjbnRFbCA9IHRoaXMubG9iYnlCYXJFbC5xdWVyeVNlbGVjdG9yKCcjbGItcGxheWVyLWNvdW50Jyk7XG4gICAgICBpZiAoY250RWwpIGNudEVsLnRleHRDb250ZW50ID0gYCR7c25hcC5wbGF5ZXJzLmxlbmd0aH0gLyA4IFBMQVlFUlNgO1xuICAgICAgY29uc3QgcHViRWwgPSB0aGlzLmxvYmJ5QmFyRWwucXVlcnlTZWxlY3RvcignI2xiLXB1Yi1idG4nKTtcbiAgICAgIGlmIChwdWJFbCkgcHViRWwudGV4dENvbnRlbnQgPSBzbmFwLmlzUHVibGljID8gJ1x1RDgzQ1x1REYxMCBcdTUxNkNcdTk1OEInIDogJ1x1RDgzRFx1REQxMiBcdTk3NUVcdTUxNkNcdTk1OEInO1xuICAgICAgY29uc3QgY3B1RWwgPSB0aGlzLmxvYmJ5QmFyRWwucXVlcnlTZWxlY3RvcignI2xiLWNwdS1idG4nKTtcbiAgICAgIGlmIChjcHVFbCkgY3B1RWwudGV4dENvbnRlbnQgPSBzbmFwLmNwdUVuYWJsZWQgPyAnXHVEODNFXHVERDE2IENQVTpPTicgOiAnXHVEODNFXHVERDE2IENQVTpPRkYnO1xuICAgICAgY29uc3QgcnVsZUJ0biA9IHRoaXMubG9iYnlCYXJFbC5xdWVyeVNlbGVjdG9yKCcjbGItcnVsZS1idG4nKTtcbiAgICAgIGlmIChydWxlQnRuKSBydWxlQnRuLnRleHRDb250ZW50ID0gYFx1MjcwRiBcdTMwRUJcdTMwRkNcdTMwRUJcdTRGNUNcdTYyMTAgKCR7c25hcC5ydWxlUHJvZ3Jlc3NDb3VudH0vMTApYDtcbiAgICAgIGNvbnN0IHJlYWR5QnRuID0gdGhpcy5sb2JieUJhckVsLnF1ZXJ5U2VsZWN0b3IoJyNsYi1yZWFkeS1idG4nKTtcbiAgICAgIGlmIChyZWFkeUJ0bikge1xuICAgICAgICBjb25zdCBhbVJlYWR5ID0gc25hcC5yZWFkeVBsYXllcklkcy5pbmNsdWRlcyh0aGlzLm5ldC5sb2NhbFBsYXllcklkKTtcbiAgICAgICAgcmVhZHlCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaXMtcmVhZHknLCBhbVJlYWR5KTtcbiAgICAgICAgcmVhZHlCdG4udGV4dENvbnRlbnQgPSBhbVJlYWR5ID8gJ1x1MjcxMyBcdTZFOTZcdTUwOTlcdTVCOENcdTRFODYnIDogJ1x1NkU5Nlx1NTA5OU9LJztcbiAgICAgIH1cbiAgICAgIGNvbnN0IHN0TWV0YSA9IFNUQUdFX0NBVEFMT0cuZmluZCgocykgPT4gcy5pZCA9PT0gc25hcC5zdGFnZUlkKTtcbiAgICAgIGNvbnN0IHN0QnRuID0gdGhpcy5sb2JieUJhckVsLnF1ZXJ5U2VsZWN0b3IoJyNsYi1zdGFnZS1idG4nKTtcbiAgICAgIGlmIChzdEJ0biAmJiBzdE1ldGEpIHN0QnRuLnRleHRDb250ZW50ID0gYFx1RDgzRFx1RERGQSAke3N0TWV0YS5uYW1lfWA7XG5cbiAgICAgIC8vIExlZnQgUExBWUVSUyBtaW5pLWxpc3QgJiBSaWdodCBSVUxFUyBSRUFEWSBiYWRnZVxuICAgICAgY29uc3QgcGxheWVyc0JveCA9IHRoaXMubG9iYnlXaWRnZXRzRWwucXVlcnlTZWxlY3RvcignI2x3LXBsYXllcnMtYm94Jyk7XG4gICAgICBpZiAocGxheWVyc0JveCkge1xuICAgICAgICBwbGF5ZXJzQm94LmlubmVySFRNTCA9XG4gICAgICAgICAgYDxkaXYgY2xhc3M9XCJuci1sdy10aXRsZVwiPlBMQVlFUlM8L2Rpdj5gICtcbiAgICAgICAgICBzbmFwLnBsYXllcnNcbiAgICAgICAgICAgIC5zbGljZSgwLCA4KVxuICAgICAgICAgICAgLm1hcCgocCkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCByZHkgPSBzbmFwLnJlYWR5UGxheWVySWRzLmluY2x1ZGVzKHAuaWQpID8gJ1x1MjcxMycgOiAnXHUyMDI2JztcbiAgICAgICAgICAgICAgcmV0dXJuIGA8ZGl2IGNsYXNzPVwibnItbHctcm93XCI+PHNwYW4+JHt0aGlzLmVzY2FwZUh0bWwocC5uYW1lKX08L3NwYW4+PGI+JHtyZHl9PC9iPjwvZGl2PmA7XG4gICAgICAgICAgICB9KVxuICAgICAgICAgICAgLmpvaW4oJycpO1xuICAgICAgfVxuICAgICAgY29uc3Qgc3RhdHVzQm94ID0gdGhpcy5sb2JieVdpZGdldHNFbC5xdWVyeVNlbGVjdG9yKCcjbHctc3RhdHVzLWJveCcpO1xuICAgICAgaWYgKHN0YXR1c0JveCkge1xuICAgICAgICBzdGF0dXNCb3gudGV4dENvbnRlbnQgPSBgUlVMRVMgUkVBRFkgJHtzbmFwLnJ1bGVQcm9ncmVzc0NvdW50fSAvIDEwYDtcbiAgICAgIH1cblxuICAgICAgdGhpcy5zdGFnZVByZXZpZXdFbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLm5yLXNwLWNhcmQnKS5mb3JFYWNoKChjKSA9PiB7XG4gICAgICAgIGMuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYy5kYXRhc2V0LnN0YWdlID09PSBzbmFwLnN0YWdlSWQpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIEluLUdhbWUgSFVEICYgTGVmdCBMaXZlIFJhbmsgTGlzdFxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBzZWMgPSBNYXRoLmNlaWwoc25hcC50aW1lUmVtYWluaW5nKTtcbiAgICAgIGNvbnN0IG1tID0gU3RyaW5nKE1hdGguZmxvb3Ioc2VjIC8gNjApKS5wYWRTdGFydCgyLCAnMCcpO1xuICAgICAgY29uc3Qgc3MgPSBTdHJpbmcoc2VjICUgNjApLnBhZFN0YXJ0KDIsICcwJyk7XG4gICAgICBjb25zdCB0aW1lckVsID0gdGhpcy5odWRFbC5xdWVyeVNlbGVjdG9yKCcjbnItdGltZXInKTtcbiAgICAgIGlmICh0aW1lckVsKSB0aW1lckVsLnRleHRDb250ZW50ID0gYCR7bW19OiR7c3N9YDtcblxuICAgICAgY29uc3QgbWUgPSBzbmFwLnBsYXllcnMuZmluZCgocCkgPT4gcC5pZCA9PT0gdGhpcy5uZXQubG9jYWxQbGF5ZXJJZCk7XG4gICAgICBjb25zdCB2aW9sRWwgPSB0aGlzLmh1ZEVsLnF1ZXJ5U2VsZWN0b3IoJyNuci12aW9sLXBpbGwnKTtcbiAgICAgIGlmICh2aW9sRWwgJiYgbWUpIHZpb2xFbC50ZXh0Q29udGVudCA9IGBcdTkwNTVcdTUzQ0QgXHUwMEQ3JHttZS52aW9sYXRpb25zfWA7XG5cbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IDEwOyBpKyspIHtcbiAgICAgICAgY29uc3QgY2hpcCA9IHRoaXMuaHVkRWwucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oYC5uci1ydWxlLWNoaXBbZGF0YS1ydWxlPVwiJHtpfVwiXWApO1xuICAgICAgICBpZiAoY2hpcCkge1xuICAgICAgICAgIGNoaXAuY2xhc3NMaXN0LnRvZ2dsZSgndHJpZ2dlcmVkJywgKHNuYXAucnVsZVZpb2xhdGlvbkNvdW50c1tpXSA/PyAwKSA+IDApO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIExpdmUgcmFuayBsaXN0ICh0b3AgNClcbiAgICAgIGNvbnN0IHJhbmtlZCA9IFsuLi5zbmFwLnBsYXllcnNdXG4gICAgICAgIC5maWx0ZXIoKHApID0+ICFwLmlzU3BlY3RhdG9yKVxuICAgICAgICAuc29ydCgoYSwgYikgPT4ge1xuICAgICAgICAgIGlmIChhLmZpbmlzaGVkICYmICFiLmZpbmlzaGVkKSByZXR1cm4gLTE7XG4gICAgICAgICAgaWYgKCFhLmZpbmlzaGVkICYmIGIuZmluaXNoZWQpIHJldHVybiAxO1xuICAgICAgICAgIHJldHVybiBiLnggLSBhLng7XG4gICAgICAgIH0pXG4gICAgICAgIC5zbGljZSgwLCA0KTtcbiAgICAgIHRoaXMucmFua0xpc3RFbC5pbm5lckhUTUwgPSByYW5rZWRcbiAgICAgICAgLm1hcChcbiAgICAgICAgICAocCwgaWR4KSA9PlxuICAgICAgICAgICAgYDxkaXYgY2xhc3M9XCJuci1sci1yb3cgJHtwLmlkID09PSB0aGlzLm5ldC5sb2NhbFBsYXllcklkID8gJ21lJyA6ICcnfVwiPjxzcGFuPiR7aWR4ICsgMX08L3NwYW4+PHNwYW4+JHt0aGlzLmVzY2FwZUh0bWwocC5uYW1lKX08L3NwYW4+PC9kaXY+YFxuICAgICAgICApXG4gICAgICAgIC5qb2luKCcnKTtcblxuICAgICAgaWYgKHNuYXAucGhhc2UgPT09ICdnYW1lb3ZlcicgJiYgIXRoaXMubGFzdEdhbWVvdmVyU2hvd24pIHtcbiAgICAgICAgdGhpcy5sYXN0R2FtZW92ZXJTaG93biA9IHRydWU7XG4gICAgICAgIHRoaXMuc2hvd0dhbWVPdmVyKHNuYXApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0dhbWVPdmVyKHNuYXA6IFdvcmxkU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5yYW5rTGlzdEVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2FtZW92ZXJFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBQbGF0Zm9ybS5zZXRUb3VjaENvbnRyb2xzKGZhbHNlKTtcblxuICAgIGNvbnN0IHJhbmtlZCA9IFsuLi5zbmFwLnBsYXllcnNdXG4gICAgICAuZmlsdGVyKChwKSA9PiAhcC5pc1NwZWN0YXRvcilcbiAgICAgIC5zb3J0KChhLCBiKSA9PiB7XG4gICAgICAgIGlmIChhLmZpbmlzaGVkICYmICFiLmZpbmlzaGVkKSByZXR1cm4gLTE7XG4gICAgICAgIGlmICghYS5maW5pc2hlZCAmJiBiLmZpbmlzaGVkKSByZXR1cm4gMTtcbiAgICAgICAgaWYgKGEuZmluaXNoZWQgJiYgYi5maW5pc2hlZCkgcmV0dXJuIChhLmZpbmlzaFRpbWUgPz8gOTk5KSAtIChiLmZpbmlzaFRpbWUgPz8gOTk5KTtcbiAgICAgICAgaWYgKGEuZWxpbWluYXRlZCAhPT0gYi5lbGltaW5hdGVkKSByZXR1cm4gYS5lbGltaW5hdGVkID8gMSA6IC0xO1xuICAgICAgICByZXR1cm4gYi54IC0gYS54O1xuICAgICAgfSk7XG5cbiAgICBjb25zdCBydWxlcyA9IHNuYXAucmV2ZWFsZWRSdWxlcyA/PyBbXTtcbiAgICBjb25zdCB7IGhpdHMsIG1hdGNoZWRJZHMgfSA9IHRoaXMucnVsZUxhYi5ldmFsdWF0ZU1hdGNoZXMocnVsZXMpO1xuICAgIGNvbnN0IGFjY3VyYWN5UGN0ID0gcnVsZXMubGVuZ3RoID4gMCA/IE1hdGgucm91bmQoKGhpdHMgLyBydWxlcy5sZW5ndGgpICogMTAwKSA6IDA7XG5cbiAgICAvLyBBd2FyZHNcbiAgICBjb25zdCBtb3N0VmlvbFBsYXllciA9IFsuLi5yYW5rZWRdLnNvcnQoKGEsIGIpID0+IGIudmlvbGF0aW9ucyAtIGEudmlvbGF0aW9ucylbMF07XG4gICAgY29uc3QgZmFzdGVzdFBsYXllciA9IHJhbmtlZFswXTtcbiAgICBjb25zdCB0b3A1UnVsZXMgPSBydWxlc1xuICAgICAgLm1hcCgocikgPT4gKHsgcnVsZTogciwgY291bnQ6IHNuYXAucnVsZVZpb2xhdGlvbkNvdW50c1tyLmlkXSA/PyAwIH0pKVxuICAgICAgLnNvcnQoKGEsIGIpID0+IGIuY291bnQgLSBhLmNvdW50KVxuICAgICAgLnNsaWNlKDAsIDUpO1xuICAgIGNvbnN0IHRvcFRyaWNrUnVsZSA9IHRvcDVSdWxlc1swXTtcblxuICAgIGNvbnN0IHBvZGl1bU9yZGVyID0gWzEsIDAsIDIsIDNdLmZpbHRlcigoaWR4KSA9PiBpZHggPCByYW5rZWQubGVuZ3RoKTtcbiAgICBjb25zdCBwb2RpdW1IZWlnaHRzID0gWzEwMCwgNzQsIDU4LCA0NF07XG5cbiAgICBjb25zdCBydWxlQ2FyZHNIdG1sID0gcnVsZXNcbiAgICAgIC5tYXAoKHIpID0+IHtcbiAgICAgICAgY29uc3QgaHlwID0gdGhpcy5ydWxlTGFiLmdldENvbWJpbmVkSHlwb3RoZXNpc1RleHQoci5pZCk7XG4gICAgICAgIGNvbnN0IG1hdGNoZWQgPSBtYXRjaGVkSWRzLmhhcyhyLmlkKTtcbiAgICAgICAgY29uc3QgY250ID0gc25hcC5ydWxlVmlvbGF0aW9uQ291bnRzW3IuaWRdID8/IDA7XG4gICAgICAgIHJldHVybiBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm5yLWV4cG9zZWQtcm93ICR7bWF0Y2hlZCA/ICdoaXQnIDogJyd9XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibnItZXhwb3NlZC1udW1cIj5SVUxFICR7U3RyaW5nKHIuaWQpLnBhZFN0YXJ0KDIsICcwJyl9PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibnItZXhwb3NlZC1tYWluXCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJuci1leHBvc2VkLXRleHRcIj4ke3RoaXMuZXNjYXBlSHRtbChyLm9yaWdpbmFsVGV4dCl9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJuci1leHBvc2VkLW5vdGVcIj5cdTMwNDJcdTMwNkFcdTMwNUZcdTMwNkVcdTRFRUVcdThBQUM6ICR7aHlwID8gdGhpcy5lc2NhcGVIdG1sKGh5cCkgOiAnXHVGRjA4XHU2NzJBXHU4QTE4XHU1MTY1XHVGRjA5J30gJHttYXRjaGVkID8gJ1x1MjcwNSBcdTc2ODRcdTRFMkQhJyA6ICcnfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibnItZXhwb3NlZC1jbnRcIj5cdTkwNTVcdTUzQ0QgJHtjbnR9XHU1NkRFPC9kaXY+XG4gICAgICAgICAgPC9kaXY+YDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBib2R5ID0gdGhpcy5nYW1lb3ZlckVsLnF1ZXJ5U2VsZWN0b3IoJyNuci1yZXN1bHQtYm9keScpITtcbiAgICBib2R5LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJuci1tb2RhbC1oZWFkZXJcIj5cbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8aDI+XHVEODNEXHVERDEzIFJVTEUgRVhQT1NFRCBcdTIwMTQgXHU1MTY4MTBcdTMwRUJcdTMwRkNcdTMwRUJcdTUxNkNcdTk1OEJcdUZGMDE8L2gyPlxuICAgICAgICAgIDxwIGNsYXNzPVwibnItbXV0ZWRcIj5cdTYzQThcdTc0MDZcdTc2ODRcdTRFMkRcdTczODcgPGI+JHthY2N1cmFjeVBjdH0lPC9iPiAoJHtoaXRzfS8ke3J1bGVzLmxlbmd0aH0pPC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm5yLWhpdC1iYWRnZVwiPlx1NzY4NFx1NEUyRCAke2FjY3VyYWN5UGN0fSU8L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPVwibnItcG9kaXVtXCI+XG4gICAgICAgICR7cG9kaXVtT3JkZXJcbiAgICAgICAgICAubWFwKChyYW5rSWR4KSA9PiB7XG4gICAgICAgICAgICBjb25zdCBwID0gcmFua2VkW3JhbmtJZHhdO1xuICAgICAgICAgICAgY29uc3QgaCA9IHBvZGl1bUhlaWdodHNbcmFua0lkeF0gPz8gNDQ7XG4gICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibnItcG9kaXVtLWNvbCByYW5rLSR7cmFua0lkeCArIDF9XCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm5yLXBvZC1uYW1lXCI+JHt0aGlzLmVzY2FwZUh0bWwocC5uYW1lKX08L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibnItcG9kLWJhclwiIHN0eWxlPVwiaGVpZ2h0OiR7aH1weFwiPjxzcGFuPiR7cmFua0lkeCArIDF9XHU0RjREPC9zcGFuPjwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5gO1xuICAgICAgICAgIH0pXG4gICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgPC9kaXY+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJuci1hd2FyZHMtZ3JpZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibnItYXdhcmQtY2FyZFwiPjxzcGFuPlx1RDgzRFx1REQ3NVx1RkUwRiBcdTU0MERcdTYzQTJcdTUwNzVcdThDREU8L3NwYW4+PGI+JHt0aGlzLmVzY2FwZUh0bWwodGhpcy5uaWNrbmFtZSl9ICgke2FjY3VyYWN5UGN0fSUpPC9iPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibnItYXdhcmQtY2FyZFwiPjxzcGFuPlx1MjZBMSBcdTY3MDBcdTkwMUZcdTMwRTlcdTMwRjNcdTMwQ0FcdTMwRkM8L3NwYW4+PGI+JHt0aGlzLmVzY2FwZUh0bWwoZmFzdGVzdFBsYXllcj8ubmFtZSA/PyAnXHUyMDE0Jyl9PC9iPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibnItYXdhcmQtY2FyZFwiPjxzcGFuPlx1RDgzRFx1RENBNSBcdTY3MDBcdTU5MUFcdTkwNTVcdTUzQ0RcdThDREU8L3NwYW4+PGI+JHt0aGlzLmVzY2FwZUh0bWwobW9zdFZpb2xQbGF5ZXI/Lm5hbWUgPz8gJ1x1MjAxNCcpfSAoJHttb3N0VmlvbFBsYXllcj8udmlvbGF0aW9ucyA/PyAwfVx1NTZERSk8L2I+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJuci1hd2FyZC1jYXJkXCI+PHNwYW4+XHVEODNDXHVERkFEIFx1NjcwMFx1NUYzN1x1MzBDOFx1MzBFOVx1MzBDM1x1MzBENzwvc3Bhbj48Yj5SVUxFICR7U3RyaW5nKHRvcFRyaWNrUnVsZT8ucnVsZS5pZCA/PyAxKS5wYWRTdGFydCgyLCAnMCcpfSAoJHt0b3BUcmlja1J1bGU/LmNvdW50ID8/IDB9XHU1NkRFKTwvYj48L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPVwibnItdG9wNS1ib3hcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm5yLXRvcDUtdGl0bGVcIj5cdUQ4M0RcdUREMjUgXHU5MDU1XHU1M0NEXHU2NTcwIFRPUCA1IFx1MzBFQlx1MzBGQ1x1MzBFQjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibnItdG9wNS1yb3dcIj5cbiAgICAgICAgICAke3RvcDVSdWxlc1xuICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgKGl0ZW0pID0+IGA8c3BhbiBjbGFzcz1cIm5yLXRvcDUtY2hpcFwiPlJVTEUgJHtTdHJpbmcoaXRlbS5ydWxlLmlkKS5wYWRTdGFydCgyLCAnMCcpfSAoJHtpdGVtLmNvdW50fVx1NTZERSk8L3NwYW4+YFxuICAgICAgICAgICAgKVxuICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPVwibnItZXhwb3NlZC1saXN0XCI+JHtydWxlQ2FyZHNIdG1sfTwvZGl2PlxuXG4gICAgICA8ZGl2IGNsYXNzPVwibnItbW9kYWwtZm9vdGVyXCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1idG4tc2Vjb25kYXJ5XCIgaWQ9XCJuci1yZXMtbGFiXCI+XHVEODNEXHVEQ0QzIFJVTEUgTEFCXHUzMDkyXHU4OThCXHUzMDhCPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1idG4tc2Vjb25kYXJ5XCIgaWQ9XCJuci1yZXMtbG9iYnlcIj5cdUQ4M0NcdURGRTAgXHUzMEVEXHUzMEQzXHUzMEZDXHUzMDc4XHU2MjNCXHUzMDhCPC9idXR0b24+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJuci1idG4tcHJpbWFyeVwiIGlkPVwibnItcmVzLXJlcGxheVwiPlx1MjVCNiBcdTMwODJcdTMwNDZcdTRFMDBcdTVFQTY8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBib2R5LnF1ZXJ5U2VsZWN0b3IoJyNuci1yZXMtbGFiJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnJ1bGVMYWIub3BlbigpO1xuICAgIH0pO1xuICAgIGJvZHkucXVlcnlTZWxlY3RvcignI25yLXJlcy1sb2JieScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5yZXR1cm5Ub0xvYmJ5KCk7XG4gICAgfSk7XG4gICAgYm9keS5xdWVyeVNlbGVjdG9yKCcjbnItcmVzLXJlcGxheScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGFydE1hdGNoTm93KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGVzY2FwZUh0bWwoczogc3RyaW5nKTogc3RyaW5nIHtcbiAgICByZXR1cm4gc1xuICAgICAgLnJlcGxhY2UoLyYvZywgJyZhbXA7JylcbiAgICAgIC5yZXBsYWNlKC88L2csICcmbHQ7JylcbiAgICAgIC5yZXBsYWNlKC8+L2csICcmZ3Q7JylcbiAgICAgIC5yZXBsYWNlKC9cIi9nLCAnJnF1b3Q7Jyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEZsb29yQ29sb3IsIFZpb2xhdGlvbkV2ZW50LCBXb3JsZFNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgQ09MT1JfUEFMRVRURSB9IGZyb20gJy4uL3NoYXJlZC9zdGFnZURhdGEnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJlcGxheUZyYW1lIHtcbiAgdDogbnVtYmVyOyAvLyBtYXRjaCBlbGFwc2VkIHNlY29uZHNcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGZhY2luZzogMSB8IC0xO1xuICBvbkdyb3VuZDogYm9vbGVhbjtcbiAgb25XYWxsOiAtMSB8IDAgfCAxO1xuICBvbkxhZGRlcjogYm9vbGVhbjtcbiAgb25JY2U6IGJvb2xlYW47XG4gIGRhc2hpbmc6IGJvb2xlYW47XG4gIGNyb3VjaGluZzogYm9vbGVhbjtcbiAgY29uc2VjdXRpdmVKdW1wczogbnVtYmVyO1xuICBmbG9vckNvbG9yOiBGbG9vckNvbG9yO1xuICBjb2luczogbnVtYmVyO1xuICBpZGxlVGltZTogbnVtYmVyO1xuICBuZWFyYnlQbGF5ZXJzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBuYW1lOiBzdHJpbmcgfT47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVmlvbGF0aW9uQ2xpcCB7XG4gIGlkOiBudW1iZXI7XG4gIHJ1bGVOdW1iZXI6IG51bWJlcjtcbiAgcGxheWVySWQ6IHN0cmluZztcbiAgcGxheWVyTmFtZTogc3RyaW5nO1xuICBtYXRjaFRpbWU6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGZyYW1lczogUmVwbGF5RnJhbWVbXTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBPYnNlcnZhdGlvblN0YXQge1xuICBsYWJlbDogc3RyaW5nO1xuICBjb3VudDogbnVtYmVyO1xuICB0b3RhbDogbnVtYmVyO1xufVxuXG5jb25zdCBNQVhfQlVGRkVSX1NFQ09ORFMgPSA1LjI7XG5jb25zdCBTQU1QTEVfSU5URVJWQUxfVElDS1MgPSAyOyAvLyB+MTVIeiBhdCAzMEh6IHNpbSBvciB+MzBIeiBhdCA2MEh6IGxvY2FsIC0+IGxpZ2h0d2VpZ2h0IVxuY29uc3QgTUFYX0NMSVBTX1BFUl9SVUxFID0gMTA7XG5cbmV4cG9ydCBjbGFzcyBSZXBsYXlSZWNvcmRlciB7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8c3RyaW5nLCBSZXBsYXlGcmFtZVtdPigpO1xuICBwdWJsaWMgY2xpcHNCeVJ1bGUgPSBuZXcgTWFwPG51bWJlciwgVmlvbGF0aW9uQ2xpcFtdPigpO1xuICBwcml2YXRlIGxhc3RTYW1wbGVUaWNrID0gLTE7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5yZXNldCgpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KCk6IHZvaWQge1xuICAgIHRoaXMuYnVmZmVycy5jbGVhcigpO1xuICAgIHRoaXMuY2xpcHNCeVJ1bGUuY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSAxMDsgaSsrKSB7XG4gICAgICB0aGlzLmNsaXBzQnlSdWxlLnNldChpLCBbXSk7XG4gICAgfVxuICAgIHRoaXMubGFzdFNhbXBsZVRpY2sgPSAtMTtcbiAgfVxuXG4gIHB1YmxpYyByZWNvcmRTbmFwc2hvdChzbmFwOiBXb3JsZFNuYXBzaG90KTogdm9pZCB7XG4gICAgaWYgKHNuYXAucGhhc2UgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmIChzbmFwLnRpY2sgPT09IHRoaXMubGFzdFNhbXBsZVRpY2spIHJldHVybjtcbiAgICBpZiAodGhpcy5sYXN0U2FtcGxlVGljayA+PSAwICYmIHNuYXAudGljayAtIHRoaXMubGFzdFNhbXBsZVRpY2sgPCBTQU1QTEVfSU5URVJWQUxfVElDS1MpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5sYXN0U2FtcGxlVGljayA9IHNuYXAudGljaztcblxuICAgIGNvbnN0IGVsYXBzZWQgPSBzbmFwLm1hdGNoRHVyYXRpb24gLSBzbmFwLnRpbWVSZW1haW5pbmc7XG4gICAgY29uc3QgYWN0aXZlUGxheWVycyA9IHNuYXAucGxheWVycy5maWx0ZXIoKHApID0+ICFwLmlzU3BlY3RhdG9yICYmICFwLmVsaW1pbmF0ZWQpO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIGFjdGl2ZVBsYXllcnMpIHtcbiAgICAgIGxldCBidWYgPSB0aGlzLmJ1ZmZlcnMuZ2V0KHAuaWQpO1xuICAgICAgaWYgKCFidWYpIHtcbiAgICAgICAgYnVmID0gW107XG4gICAgICAgIHRoaXMuYnVmZmVycy5zZXQocC5pZCwgYnVmKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbmVhcmJ5OiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBuYW1lOiBzdHJpbmcgfT4gPSBbXTtcbiAgICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgYWN0aXZlUGxheWVycykge1xuICAgICAgICBpZiAob3RoZXIuaWQgPT09IHAuaWQpIGNvbnRpbnVlO1xuICAgICAgICBpZiAoTWF0aC5oeXBvdChvdGhlci54IC0gcC54LCBvdGhlci55IC0gcC55KSA8IDE2MCkge1xuICAgICAgICAgIG5lYXJieS5wdXNoKHsgeDogb3RoZXIueCwgeTogb3RoZXIueSwgbmFtZTogb3RoZXIubmFtZSB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBidWYucHVzaCh7XG4gICAgICAgIHQ6IGVsYXBzZWQsXG4gICAgICAgIHg6IHAueCxcbiAgICAgICAgeTogcC55LFxuICAgICAgICB2eDogcC52eCxcbiAgICAgICAgdnk6IHAudnksXG4gICAgICAgIGZhY2luZzogcC5mYWNpbmcsXG4gICAgICAgIG9uR3JvdW5kOiBwLm9uR3JvdW5kLFxuICAgICAgICBvbldhbGw6IHAub25XYWxsLFxuICAgICAgICBvbkxhZGRlcjogcC5vbkxhZGRlcixcbiAgICAgICAgb25JY2U6IHAub25JY2UsXG4gICAgICAgIGRhc2hpbmc6IHAuZGFzaGluZyxcbiAgICAgICAgY3JvdWNoaW5nOiBwLmNyb3VjaGluZyxcbiAgICAgICAgY29uc2VjdXRpdmVKdW1wczogcC5jb25zZWN1dGl2ZUp1bXBzLFxuICAgICAgICBmbG9vckNvbG9yOiBwLmN1cnJlbnRGbG9vckNvbG9yLFxuICAgICAgICBjb2luczogcC5jb2lucyxcbiAgICAgICAgaWRsZVRpbWU6IHAuaWRsZVRpbWUsXG4gICAgICAgIG5lYXJieVBsYXllcnM6IG5lYXJieSxcbiAgICAgIH0pO1xuXG4gICAgICAvLyBLZWVwIHN0cmljdGx5IGxhc3QgNSBzZWNvbmRzXG4gICAgICB3aGlsZSAoYnVmLmxlbmd0aCA+IDAgJiYgZWxhcHNlZCAtIGJ1ZlswXS50ID4gTUFYX0JVRkZFUl9TRUNPTkRTKSB7XG4gICAgICAgIGJ1Zi5zaGlmdCgpO1xuICAgICAgfVxuICAgICAgaWYgKGJ1Zi5sZW5ndGggPiAxNjApIHtcbiAgICAgICAgYnVmLnNwbGljZSgwLCBidWYubGVuZ3RoIC0gMTYwKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY2FwdHVyZVZpb2xhdGlvbihldjogVmlvbGF0aW9uRXZlbnQsIHNuYXA6IFdvcmxkU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCByYXdCdWYgPSB0aGlzLmJ1ZmZlcnMuZ2V0KGV2LnBsYXllcklkKSA/PyBbXTtcbiAgICBjb25zdCBmcmFtZXMgPSByYXdCdWYubWFwKChmKSA9PiAoe1xuICAgICAgLi4uZixcbiAgICAgIG5lYXJieVBsYXllcnM6IGYubmVhcmJ5UGxheWVycy5tYXAoKG5wKSA9PiAoeyAuLi5ucCB9KSksXG4gICAgfSkpO1xuICAgIGNvbnN0IG1hdGNoVGltZSA9IHNuYXAubWF0Y2hEdXJhdGlvbiAtIHNuYXAudGltZVJlbWFpbmluZztcblxuICAgIGZvciAoY29uc3QgcnVsZU51bSBvZiBldi5ydWxlTnVtYmVycykge1xuICAgICAgY29uc3QgbGlzdCA9IHRoaXMuY2xpcHNCeVJ1bGUuZ2V0KHJ1bGVOdW0pID8/IFtdO1xuICAgICAgbGlzdC51bnNoaWZ0KHtcbiAgICAgICAgaWQ6IGV2LmlkLFxuICAgICAgICBydWxlTnVtYmVyOiBydWxlTnVtLFxuICAgICAgICBwbGF5ZXJJZDogZXYucGxheWVySWQsXG4gICAgICAgIHBsYXllck5hbWU6IGV2LnBsYXllck5hbWUsXG4gICAgICAgIG1hdGNoVGltZSxcbiAgICAgICAgeDogZXYueCxcbiAgICAgICAgeTogZXYueSxcbiAgICAgICAgZnJhbWVzLFxuICAgICAgfSk7XG4gICAgICBpZiAobGlzdC5sZW5ndGggPiBNQVhfQ0xJUFNfUEVSX1JVTEUpIGxpc3QucG9wKCk7XG4gICAgICB0aGlzLmNsaXBzQnlSdWxlLnNldChydWxlTnVtLCBsaXN0KTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogUHVyZSBvYnNlcnZhdGlvbi1vbmx5IHN0YXRpc3RpY2FsIHN1bW1hcnkgZm9yIGEgcnVsZSBudW1iZXIuXG4gICAqIE5FVkVSIHBlZWtzIGF0IG9yIHJldmVhbHMgYWN0dWFsIGhpZGRlbiBydWxlc1x1MjAxNGNvbXB1dGVzIHN0cmljdGx5IGZyb20gcmVjb3JkZWQgZnJhbWVzIVxuICAgKi9cbiAgcHVibGljIGFuYWx5emVSdWxlT2JzZXJ2YXRpb25zKHJ1bGVOdW06IG51bWJlcik6IE9ic2VydmF0aW9uU3RhdFtdIHtcbiAgICBjb25zdCBjbGlwcyA9IHRoaXMuY2xpcHNCeVJ1bGUuZ2V0KHJ1bGVOdW0pID8/IFtdO1xuICAgIGlmIChjbGlwcy5sZW5ndGggPT09IDApIHJldHVybiBbXTtcblxuICAgIGNvbnN0IHRvdGFsID0gY2xpcHMubGVuZ3RoO1xuICAgIGxldCBhaXJib3JuZSA9IDA7XG4gICAgbGV0IGRhc2hpbmcgPSAwO1xuICAgIGxldCBjcm91Y2hpbmcgPSAwO1xuICAgIGxldCBvbkxhZGRlciA9IDA7XG4gICAgbGV0IG9uSWNlID0gMDtcbiAgICBsZXQgbXVsdGlKdW1wID0gMDtcbiAgICBsZXQgYWlyVHVybiA9IDA7XG4gICAgbGV0IG5lYXJQbGF5ZXIgPSAwO1xuICAgIGxldCBldmVuQ29pbnMgPSAwO1xuICAgIGxldCBvZGRDb2lucyA9IDA7XG4gICAgbGV0IGlkbGUgPSAwO1xuICAgIGNvbnN0IGNvbG9yQ291bnRzID0gbmV3IE1hcDxGbG9vckNvbG9yLCBudW1iZXI+KCk7XG5cbiAgICBmb3IgKGNvbnN0IGNsaXAgb2YgY2xpcHMpIHtcbiAgICAgIGNvbnN0IGxhc3QgPSBjbGlwLmZyYW1lc1tjbGlwLmZyYW1lcy5sZW5ndGggLSAxXTtcbiAgICAgIGlmICghbGFzdCkgY29udGludWU7XG5cbiAgICAgIGlmICghbGFzdC5vbkdyb3VuZCkgYWlyYm9ybmUrKztcbiAgICAgIGlmIChsYXN0LmRhc2hpbmcpIGRhc2hpbmcrKztcbiAgICAgIGlmIChsYXN0LmNyb3VjaGluZykgY3JvdWNoaW5nKys7XG4gICAgICBpZiAobGFzdC5vbkxhZGRlcikgb25MYWRkZXIrKztcbiAgICAgIGlmIChsYXN0Lm9uSWNlKSBvbkljZSsrO1xuICAgICAgaWYgKGxhc3QuY29uc2VjdXRpdmVKdW1wcyA+PSAyKSBtdWx0aUp1bXArKztcbiAgICAgIGlmIChsYXN0Lm5lYXJieVBsYXllcnMubGVuZ3RoID4gMCkgbmVhclBsYXllcisrO1xuICAgICAgaWYgKGxhc3QuY29pbnMgPiAwICYmIGxhc3QuY29pbnMgJSAyID09PSAwKSBldmVuQ29pbnMrKztcbiAgICAgIGlmIChsYXN0LmNvaW5zICUgMiA9PT0gMSkgb2RkQ29pbnMrKztcbiAgICAgIGlmIChsYXN0LmlkbGVUaW1lID49IDIuNSkgaWRsZSsrO1xuXG4gICAgICBpZiAobGFzdC5vbkdyb3VuZCAmJiBsYXN0LmZsb29yQ29sb3IgIT09ICduZXV0cmFsJykge1xuICAgICAgICBjb2xvckNvdW50cy5zZXQobGFzdC5mbG9vckNvbG9yLCAoY29sb3JDb3VudHMuZ2V0KGxhc3QuZmxvb3JDb2xvcikgPz8gMCkgKyAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgcGxheWVyIHJldmVyc2VkIGhvcml6b250YWwgZGlyZWN0aW9uIHdoaWxlIGFpcmJvcm5lIGluIGxhc3QgMS4yc1xuICAgICAgY29uc3QgcmVjZW50QWlyID0gY2xpcC5mcmFtZXMuZmlsdGVyKChmKSA9PiBsYXN0LnQgLSBmLnQgPCAxLjIgJiYgIWYub25Hcm91bmQpO1xuICAgICAgbGV0IHNhd1BvcyA9IGZhbHNlO1xuICAgICAgbGV0IHNhd05lZyA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCBmIG9mIHJlY2VudEFpcikge1xuICAgICAgICBpZiAoZi52eCA+IDMwKSBzYXdQb3MgPSB0cnVlO1xuICAgICAgICBpZiAoZi52eCA8IC0zMCkgc2F3TmVnID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmIChzYXdQb3MgJiYgc2F3TmVnKSBhaXJUdXJuKys7XG4gICAgfVxuXG4gICAgY29uc3Qgc3RhdHM6IE9ic2VydmF0aW9uU3RhdFtdID0gW107XG4gICAgaWYgKGFpcmJvcm5lID4gMCkgc3RhdHMucHVzaCh7IGxhYmVsOiAnXHU3QTdBXHU0RTJEXHUzMDY3XHUzMDZFXHU5MDU1XHU1M0NEJywgY291bnQ6IGFpcmJvcm5lLCB0b3RhbCB9KTtcbiAgICBpZiAoYWlyVHVybiA+IDApIHN0YXRzLnB1c2goeyBsYWJlbDogJ1x1N0E3QVx1NEUyRFx1MzA2N1x1NjVCOVx1NTQxMVx1OEVFMlx1NjNEQlx1MzA0Mlx1MzA4QScsIGNvdW50OiBhaXJUdXJuLCB0b3RhbCB9KTtcbiAgICBpZiAoZGFzaGluZyA+IDApIHN0YXRzLnB1c2goeyBsYWJlbDogJ1x1MzBDMFx1MzBDM1x1MzBCN1x1MzBFNVx1NEUyRCcsIGNvdW50OiBkYXNoaW5nLCB0b3RhbCB9KTtcbiAgICBpZiAobXVsdGlKdW1wID4gMCkgc3RhdHMucHVzaCh7IGxhYmVsOiAnXHU5MDIzXHU3RDlBXHUzMEI4XHUzMEUzXHUzMEYzXHUzMEQ3XHU0RTJEJywgY291bnQ6IG11bHRpSnVtcCwgdG90YWwgfSk7XG4gICAgaWYgKGNyb3VjaGluZyA+IDApIHN0YXRzLnB1c2goeyBsYWJlbDogJ1x1MzA1N1x1MzA4M1x1MzA0Q1x1MzA3Rlx1NEUyRCcsIGNvdW50OiBjcm91Y2hpbmcsIHRvdGFsIH0pO1xuICAgIGlmIChvbkxhZGRlciA+IDApIHN0YXRzLnB1c2goeyBsYWJlbDogJ1x1MzA2Rlx1MzA1N1x1MzA1NFx1NEUyRCcsIGNvdW50OiBvbkxhZGRlciwgdG90YWwgfSk7XG4gICAgaWYgKG9uSWNlID4gMCkgc3RhdHMucHVzaCh7IGxhYmVsOiAnXHU2QzM3XHUzMDZFXHU1RThBXHUzMDZFXHU0RTBBJywgY291bnQ6IG9uSWNlLCB0b3RhbCB9KTtcbiAgICBpZiAobmVhclBsYXllciA+IDApIHN0YXRzLnB1c2goeyBsYWJlbDogJ1x1NEVENlx1MzBEN1x1MzBFQ1x1MzBBNFx1MzBFNFx1MzBGQ1x1MzA2RVx1OEZEMVx1MzA0RicsIGNvdW50OiBuZWFyUGxheWVyLCB0b3RhbCB9KTtcbiAgICBpZiAoZXZlbkNvaW5zID4gMCkgc3RhdHMucHVzaCh7IGxhYmVsOiAnXHUzMEIzXHUzMEE0XHUzMEYzXHU1MDc2XHU2NTcwXHU2NzlBXHU2MjQwXHU2MzAxJywgY291bnQ6IGV2ZW5Db2lucywgdG90YWwgfSk7XG4gICAgaWYgKG9kZENvaW5zID4gMCkgc3RhdHMucHVzaCh7IGxhYmVsOiAnXHUzMEIzXHUzMEE0XHUzMEYzXHU1OTQ3XHU2NTcwXHU2NzlBXHU2MjQwXHU2MzAxJywgY291bnQ6IG9kZENvaW5zLCB0b3RhbCB9KTtcbiAgICBpZiAoaWRsZSA+IDApIHN0YXRzLnB1c2goeyBsYWJlbDogJ1x1NzZGNFx1NTI0RFx1MzA2Qlx1N0FDQlx1MzA2MVx1NkI2Mlx1MzA3RVx1MzA4QScsIGNvdW50OiBpZGxlLCB0b3RhbCB9KTtcblxuICAgIGZvciAoY29uc3QgW2NvbCwgY250XSBvZiBjb2xvckNvdW50cy5lbnRyaWVzKCkpIHtcbiAgICAgIGNvbnN0IGxhYmVsID0gQ09MT1JfUEFMRVRURVtjb2xdPy5sYWJlbCA/PyBjb2w7XG4gICAgICBzdGF0cy5wdXNoKHsgbGFiZWw6IGAke2xhYmVsfVx1MzA0NFx1NUU4QVx1MzA2RVx1NEUwQWAsIGNvdW50OiBjbnQsIHRvdGFsIH0pO1xuICAgIH1cblxuICAgIHN0YXRzLnNvcnQoKGEsIGIpID0+IGIuY291bnQgLSBhLmNvdW50KTtcbiAgICByZXR1cm4gc3RhdHMuc2xpY2UoMCwgNik7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDb0JaLE1BQU0sY0FBYztBQUNwQixNQUFNLGVBQWU7QUFFckIsTUFBTSxnQkFHVDtBQUFBLElBQ0YsS0FBSyxFQUFFLE1BQU0sVUFBVSxRQUFRLFVBQVUsT0FBTyxVQUFLLEtBQUssVUFBVTtBQUFBLElBQ3BFLE1BQU0sRUFBRSxNQUFNLFNBQVUsUUFBUSxTQUFVLE9BQU8sVUFBSyxLQUFLLFVBQVU7QUFBQSxJQUNyRSxRQUFRLEVBQUUsTUFBTSxVQUFVLFFBQVEsVUFBVSxPQUFPLFVBQUssS0FBSyxVQUFVO0FBQUEsSUFDdkUsT0FBTyxFQUFFLE1BQU0sU0FBVSxRQUFRLFNBQVUsT0FBTyxVQUFLLEtBQUssVUFBVTtBQUFBLElBQ3RFLFFBQVEsRUFBRSxNQUFNLFVBQVUsUUFBUSxTQUFVLE9BQU8sVUFBSyxLQUFLLFVBQVU7QUFBQSxJQUN2RSxPQUFPLEVBQUUsTUFBTSxVQUFVLFFBQVEsU0FBVSxPQUFPLFVBQUssS0FBSyxVQUFVO0FBQUEsSUFDdEUsT0FBTyxFQUFFLE1BQU0sU0FBVSxRQUFRLFFBQVUsT0FBTyxVQUFLLEtBQUssVUFBVTtBQUFBLElBQ3RFLFNBQVMsRUFBRSxNQUFNLFNBQVUsUUFBUSxTQUFVLE9BQU8sZ0JBQU0sS0FBSyxVQUFVO0FBQUEsRUFDM0U7QUFTTyxNQUFNLGdCQUFxQztBQUFBLElBQ2hEO0FBQUEsTUFDRSxJQUFJO0FBQUEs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TyxPQUFRLGFBQWE7QUFDbEUsV0FBTyxLQUFLLFFBQVE7QUFBQSxNQUNsQixRQUFRLE1BQU07QUFBQSxNQUNkLE9BQU8sS0FBSyxHQUFHLFFBQVEsT0FBTyxHQUFHLFdBQVcsTUFBTyxLQUFLO0FBQUEsTUFDeEQsT0FBTyxLQUFLLFNBQVMsY0FBYyxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUksR0FBRyxVQUFVLElBQUk7QUFBQSxNQUN6RSxNQUFNLEtBQUs7QUFBQSxNQUNYLFNBQVMsS0FBSztBQUFBLE1BQ2QsVUFBVSxLQUFLO0FBQUEsTUFDZixVQUFVLEtBQUs7QUFBQSxNQUNmLGVBQWUsS0FBSyxNQUFNLEtBQUssYUFBYTtBQUFBLE1BQzVDLFlBQVksSUFBSSxjQUFjO0FBQUEsTUFDOUIsUUFBUSxLQUNKLEVBQUUsR0FBRyxLQUFLLE1BQU0sR0FBRyxDQUFDLEdBQUcsR0FBRyxLQUFLLE1BQU0sR0FBRyxDQUFDLEdBQUcsT0FBTyxHQUFHLE9BQU8sVUFBVSxHQUFHLFNBQVMsSUFDbkY7QUFBQSxJQUNOO0FBQUEsRUFDRjtBQUVBLE9BQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAicCIsICJwbGF0IiwgIlBoYXNlciIsICJwbGF0IiwgIlBoYXNlciJdCn0K
