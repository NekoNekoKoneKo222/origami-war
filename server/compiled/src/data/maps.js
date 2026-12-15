"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAPS = exports.MAP_LIST = void 0;
exports.MAP_LIST = [
    'ancient_arena',
    'volcanic_ruins',
    'lost_temple',
    'frozen_kingdom',
    'abyss_island',
];
exports.MAPS = {
    ancient_arena: {
        id: 'ancient_arena',
        code: 'ANCIENT ARENA',
        nameJa: '古代闘技場',
        subtitleJa: '石柱と草むらが調和する王道アリーナ',
        gimmickJa: '中央を囲む草むら・破壊可能な石箱・両翼の加速ルーン床',
        floorTexture: 'assets/textures/floor_ancient.png',
        halfWidth: 26,
        halfDepth: 19,
        skyColor: 0x3b4d6b,
        fogColor: 0x2b364d,
        ambientColor: 0xfff2dc,
        sunColor: 0xffe4b8,
        wallColor: 0x8f826b,
        bushColor: 0x2d7a47,
        waterColor: 0x1f7ca8,
        tiles: [
            // Symmetric stone pillars (walls)
            { kind: 'wall', x: -11, z: -7, w: 3.2, d: 3.2, h: 3.2 },
            { kind: 'wall', x: 11, z: -7, w: 3.2, d: 3.2, h: 3.2 },
            { kind: 'wall', x: -11, z: 7, w: 3.2, d: 3.2, h: 3.2 },
            { kind: 'wall', x: 11, z: 7, w: 3.2, d: 3.2, h: 3.2 },
            // Mid-lane L-cover walls
            { kind: 'wall', x: -6.5, z: 0, w: 2.2, d: 5.5, h: 2.4 },
            { kind: 'wall', x: 6.5, z: 0, w: 2.2, d: 5.5, h: 2.4 },
            // Destructible rune crates
            { kind: 'destructible', x: 0, z: -9.5, w: 2.0, d: 2.0, h: 1.6, hp: 5000, maxHp: 5000 },
            { kind: 'destructible', x: 0, z: 9.5, w: 2.0, d: 2.0, h: 1.6, hp: 5000, maxHp: 5000 },
            { kind: 'destructible', x: -16, z: 0, w: 2.0, d: 2.4, h: 1.6, hp: 5000, maxHp: 5000 },
            { kind: 'destructible', x: 16, z: 0, w: 2.0, d: 2.4, h: 1.6, hp: 5000, maxHp: 5000 },
            // Stealth bushes
            { kind: 'bush', x: -3.5, z: -6.5, w: 4.5, d: 3.5, h: 1.5 },
            { kind: 'bush', x: 3.5, z: 6.5, w: 4.5, d: 3.5, h: 1.5 },
            { kind: 'bush', x: -17, z: -10, w: 5.0, d: 4.0, h: 1.5 },
            { kind: 'bush', x: 17, z: 10, w: 5.0, d: 4.0, h: 1.5 },
            // Speed boost pads
            { kind: 'speed', x: 0, z: -13.5, w: 4.5, d: 2.5, h: 0.12 },
            { kind: 'speed', x: 0, z: 13.5, w: 4.5, d: 2.5, h: 0.12 },
        ],
    },
    volcanic_ruins: {
        id: 'volcanic_ruins',
        code: 'VOLCANIC RUINS',
        nameJa: '火山遺跡',
        subtitleJa: '溶岩と黒曜石が燃え盛る灼熱の戦場',
        gimmickJa: '定期的な溶岩噴出（事前警告表示）・ダメージ溶岩床・破壊可能黒曜石',
        floorTexture: 'assets/textures/floor_volcanic.png',
        halfWidth: 26,
        halfDepth: 19,
        skyColor: 0x3b1b18,
        fogColor: 0x301614,
        ambientColor: 0xffbfa3,
        sunColor: 0xff8a4d,
        wallColor: 0x332b2d,
        bushColor: 0x733224,
        waterColor: 0xff4512,
        tiles: [
            { kind: 'wall', x: -12, z: -6, w: 3.0, d: 4.2, h: 3.0 },
            { kind: 'wall', x: 12, z: 6, w: 3.0, d: 4.2, h: 3.0 },
            { kind: 'wall', x: -12, z: 6, w: 3.0, d: 4.2, h: 3.0 },
            { kind: 'wall', x: 12, z: -6, w: 3.0, d: 4.2, h: 3.0 },
            // Damage lava pools
            { kind: 'damage', x: -5.5, z: -9.5, w: 4.5, d: 3.2, h: 0.1 },
            { kind: 'damage', x: 5.5, z: 9.5, w: 4.5, d: 3.2, h: 0.1 },
            // Destructible obsidian
            { kind: 'destructible', x: -6, z: 0, w: 2.2, d: 3.0, h: 1.8, hp: 5500, maxHp: 5500 },
            { kind: 'destructible', x: 6, z: 0, w: 2.2, d: 3.0, h: 1.8, hp: 5500, maxHp: 5500 },
            // Ash-brush stealth zones
            { kind: 'bush', x: 5.5, z: -9.5, w: 4.5, d: 3.5, h: 1.5 },
            { kind: 'bush', x: -5.5, z: 9.5, w: 4.5, d: 3.5, h: 1.5 },
            // Speed thermal vents
            { kind: 'speed', x: -17, z: 0, w: 3.2, d: 4.5, h: 0.12 },
            { kind: 'speed', x: 17, z: 0, w: 3.2, d: 4.5, h: 0.12 },
        ],
    },
    lost_temple: {
        id: 'lost_temple',
        code: 'LOST TEMPLE',
        nameJa: '忘れられた神殿',
        subtitleJa: '深い草むらと遺跡の柱が交錯する密林神殿',
        gimmickJa: '広大な草むらでの奇襲戦・水辺の堀・破壊可能遺跡壁',
        floorTexture: 'assets/textures/floor_temple.png',
        halfWidth: 26,
        halfDepth: 19,
        skyColor: 0x29483c,
        fogColor: 0x223b32,
        ambientColor: 0xdfffe8,
        sunColor: 0xffeeb5,
        wallColor: 0x627361,
        bushColor: 0x1e6b36,
        waterColor: 0x1c8a85,
        tiles: [
            // Water moats
            { kind: 'water', x: 0, z: -11.5, w: 8.5, d: 3.2, h: 0.1 },
            { kind: 'water', x: 0, z: 11.5, w: 8.5, d: 3.2, h: 0.1 },
            // Temple walls
            { kind: 'wall', x: -9.5, z: -4.5, w: 2.6, d: 4.5, h: 3.0 },
            { kind: 'wall', x: 9.5, z: 4.5, w: 2.6, d: 4.5, h: 3.0 },
            { kind: 'wall', x: -9.5, z: 4.5, w: 2.6, d: 4.5, h: 3.0 },
            { kind: 'wall', x: 9.5, z: -4.5, w: 2.6, d: 4.5, h: 3.0 },
            // Lush temple bushes
            { kind: 'bush', x: -16, z: -8, w: 5.5, d: 6.0, h: 1.5 },
            { kind: 'bush', x: 16, z: 8, w: 5.5, d: 6.0, h: 1.5 },
            { kind: 'bush', x: -16, z: 8, w: 5.5, d: 6.0, h: 1.5 },
            { kind: 'bush', x: 16, z: -8, w: 5.5, d: 6.0, h: 1.5 },
            { kind: 'bush', x: 0, z: -5.5, w: 5.0, d: 2.8, h: 1.5 },
            { kind: 'bush', x: 0, z: 5.5, w: 5.0, d: 2.8, h: 1.5 },
            // Destructible relics
            { kind: 'destructible', x: -4.5, z: 0, w: 2.0, d: 2.0, h: 1.6, hp: 4500, maxHp: 4500 },
            { kind: 'destructible', x: 4.5, z: 0, w: 2.0, d: 2.0, h: 1.6, hp: 4500, maxHp: 4500 },
            // Speed pads
            { kind: 'speed', x: -15, z: 0, w: 3.5, d: 3.0, h: 0.12 },
            { kind: 'speed', x: 15, z: 0, w: 3.5, d: 3.0, h: 0.12 },
        ],
    },
    frozen_kingdom: {
        id: 'frozen_kingdom',
        code: 'FROZEN KINGDOM',
        nameJa: '氷結王国',
        subtitleJa: '氷の加速レーンと凍てつく結晶の宮殿',
        gimmickJa: '氷の加速床による高速展開・氷結湖（通行不可）・破壊可能氷壁',
        floorTexture: 'assets/textures/floor_frozen.png',
        halfWidth: 26,
        halfDepth: 19,
        skyColor: 0x3b638a,
        fogColor: 0x2f5173,
        ambientColor: 0xdff4ff,
        sunColor: 0xe6f7ff,
        wallColor: 0x6ea8cc,
        bushColor: 0x38859e,
        waterColor: 0x1c699e,
        tiles: [
            // Ice speed lanes
            { kind: 'speed', x: 0, z: -9.5, w: 12.0, d: 3.0, h: 0.12 },
            { kind: 'speed', x: 0, z: 9.5, w: 12.0, d: 3.0, h: 0.12 },
            // Frozen water hazards
            { kind: 'water', x: -14, z: -9.5, w: 4.5, d: 4.0, h: 0.1 },
            { kind: 'water', x: 14, z: 9.5, w: 4.5, d: 4.0, h: 0.1 },
            // Ice crystal pillars
            { kind: 'wall', x: -8.5, z: 0, w: 2.6, d: 5.5, h: 3.2 },
            { kind: 'wall', x: 8.5, z: 0, w: 2.6, d: 5.5, h: 3.2 },
            { kind: 'wall', x: -16, z: 5, w: 2.8, d: 2.8, h: 2.8 },
            { kind: 'wall', x: 16, z: -5, w: 2.8, d: 2.8, h: 2.8 },
            // Destructible ice blocks
            { kind: 'destructible', x: 0, z: -4.8, w: 2.6, d: 1.8, h: 1.6, hp: 4500, maxHp: 4500 },
            { kind: 'destructible', x: 0, z: 4.8, w: 2.6, d: 1.8, h: 1.6, hp: 4500, maxHp: 4500 },
            // Frost mist bushes
            { kind: 'bush', x: -13, z: 0, w: 4.0, d: 5.0, h: 1.5 },
            { kind: 'bush', x: 13, z: 0, w: 4.0, d: 5.0, h: 1.5 },
        ],
    },
    abyss_island: {
        id: 'abyss_island',
        code: 'ABYSS ISLAND',
        nameJa: '深海の浮島',
        subtitleJa: '蒼き海に囲まれ、橋で繋がる神域の島々',
        gimmickJa: '水域を隔てる3本の橋・遠距離射線と突進スキルが輝く地形',
        floorTexture: 'assets/textures/floor_abyss.png',
        halfWidth: 26,
        halfDepth: 19,
        skyColor: 0x1b4663,
        fogColor: 0x163952,
        ambientColor: 0xcff6ff,
        sunColor: 0xc2f0ff,
        wallColor: 0x3b7387,
        bushColor: 0x1b7a78,
        waterColor: 0x0d5c85,
        tiles: [
            // Water channels forming bridges at z=0 and z=+-13.5
            { kind: 'water', x: -9.5, z: -6.8, w: 3.8, d: 8.2, h: 0.1 },
            { kind: 'water', x: -9.5, z: 6.8, w: 3.8, d: 8.2, h: 0.1 },
            { kind: 'water', x: 9.5, z: -6.8, w: 3.8, d: 8.2, h: 0.1 },
            { kind: 'water', x: 9.5, z: 6.8, w: 3.8, d: 8.2, h: 0.1 },
            // Bridge speed currents
            { kind: 'speed', x: -9.5, z: 0, w: 4.0, d: 3.2, h: 0.12 },
            { kind: 'speed', x: 9.5, z: 0, w: 4.0, d: 3.2, h: 0.12 },
            // Central island cover
            { kind: 'wall', x: 0, z: -7.5, w: 4.2, d: 2.2, h: 2.6 },
            { kind: 'wall', x: 0, z: 7.5, w: 4.2, d: 2.2, h: 2.6 },
            { kind: 'destructible', x: -4.2, z: 0, w: 2.0, d: 2.4, h: 1.6, hp: 5000, maxHp: 5000 },
            { kind: 'destructible', x: 4.2, z: 0, w: 2.0, d: 2.4, h: 1.6, hp: 5000, maxHp: 5000 },
            // Coral bushes
            { kind: 'bush', x: -16.5, z: -6, w: 4.5, d: 4.5, h: 1.5 },
            { kind: 'bush', x: 16.5, z: 6, w: 4.5, d: 4.5, h: 1.5 },
            { kind: 'bush', x: -16.5, z: 6, w: 4.5, d: 4.5, h: 1.5 },
            { kind: 'bush', x: 16.5, z: -6, w: 4.5, d: 4.5, h: 1.5 },
        ],
    },
};
