import {SOULVERSE_STAGES} from './soulverseRoster';
import { StaticObstacle } from '../types';

export const ARENA_HALF_SIZE = 30; // 60x60 playable urban intersection

export interface SpawnPoint {
  x: number;
  z: number;
}

/**
 * CITY CROSSING — Stylized modern Japanese urban intersection
 * Central 4-way road (width 16 along X and Z), crosswalks around center,
 * 4 raised sidewalk plazas in the corners with low-poly buildings, vending machines,
 * planters, and traffic light poles.
 */
export const CITY_CROSSING_SPAWNS: SpawnPoint[] = [
  { x: 0, z: 10 },      // Player spawn: south crosswalk looking north toward center intersection
  { x: 0, z: -12 },
  { x: 12, z: 0 },
  { x: -12, z: 0 },
  { x: 15, z: 15 },
  { x: -15, z: -15 },
  { x: 15, z: -15 },
  { x: -15, z: 15 },
];

export const CITY_CROSSING_OBSTACLES: StaticObstacle[] = [
  // 4 Corner Low-Poly Urban Buildings (outer corners of sidewalks, leaving wide combat lanes)
  { id: 'bldg_nw', kind: 'building', x: -22.5, z: -22.5, w: 11, d: 11, h: 14, color: 0x262b3d, accentColor: 0x7c3aed },
  { id: 'bldg_ne', kind: 'building', x: 22.5, z: -22.5, w: 11, d: 11, h: 16, color: 0x22293b, accentColor: 0x38bdf8 },
  { id: 'bldg_sw', kind: 'building', x: -22.5, z: 22.5, w: 11, d: 11, h: 13, color: 0x282d40, accentColor: 0x6366f1 },
  { id: 'bldg_se', kind: 'building', x: 22.5, z: 22.5, w: 11, d: 11, h: 15, color: 0x242938, accentColor: 0xa855f7 },

  // Mid-sidewalk urban cover blocks (vending machines & concrete planters)
  { id: 'vend_nw', kind: 'vending', x: -13.5, z: -17.5, w: 2.2, d: 1.4, h: 2.8, color: 0xe2e8f0, accentColor: 0x38bdf8 },
  { id: 'vend_ne', kind: 'vending', x: 17.5, z: -13.5, w: 1.4, d: 2.2, h: 2.8, color: 0xe2e8f0, accentColor: 0xf43f5e },
  { id: 'vend_sw', kind: 'vending', x: -17.5, z: 13.5, w: 1.4, d: 2.2, h: 2.8, color: 0xe2e8f0, accentColor: 0xa855f7 },
  { id: 'vend_se', kind: 'vending', x: 13.5, z: 17.5, w: 2.2, d: 1.4, h: 2.8, color: 0xe2e8f0, accentColor: 0xfbbf24 },

  // Street planters providing tactical cover near intersection approaches
  { id: 'planter_nw', kind: 'planter', x: -12.0, z: -12.0, w: 3.0, d: 3.0, h: 1.3, color: 0x475569, accentColor: 0x34d399 },
  { id: 'planter_ne', kind: 'planter', x: 12.0, z: -12.0, w: 3.0, d: 3.0, h: 1.3, color: 0x475569, accentColor: 0x34d399 },
  { id: 'planter_sw', kind: 'planter', x: -12.0, z: 12.0, w: 3.0, d: 3.0, h: 1.3, color: 0x475569, accentColor: 0x34d399 },
  { id: 'planter_se', kind: 'planter', x: 12.0, z: 12.0, w: 3.0, d: 3.0, h: 1.3, color: 0x475569, accentColor: 0x34d399 },

  // 4 Traffic Light Poles at intersection corners
  { id: 'pole_nw', kind: 'traffic_pole', x: -9.2, z: -9.2, w: 0.7, d: 0.7, h: 6.2, color: 0x94a3b8, accentColor: 0xef4444 },
  { id: 'pole_ne', kind: 'traffic_pole', x: 9.2, z: -9.2, w: 0.7, d: 0.7, h: 6.2, color: 0x94a3b8, accentColor: 0x22c55e },
  { id: 'pole_sw', kind: 'traffic_pole', x: -9.2, z: 9.2, w: 0.7, d: 0.7, h: 6.2, color: 0x94a3b8, accentColor: 0x22c55e },
  { id: 'pole_se', kind: 'traffic_pole', x: 9.2, z: 9.2, w: 0.7, d: 0.7, h: 6.2, color: 0x94a3b8, accentColor: 0xef4444 },

  // Tactical urban road medians & crosswalk cover planters (break up 60m open sightlines & create melee approach routes)
  { id: 'planter_road_n', kind: 'planter', x: -3.2, z: -18.0, w: 3.0, d: 2.2, h: 1.4, color: 0x475569, accentColor: 0x34d399 },
  { id: 'planter_road_s', kind: 'planter', x: 3.2, z: 18.0, w: 3.0, d: 2.2, h: 1.4, color: 0x475569, accentColor: 0x34d399 },
  { id: 'planter_road_e', kind: 'planter', x: 18.0, z: -3.2, w: 2.2, d: 3.0, h: 1.4, color: 0x475569, accentColor: 0x34d399 },
  { id: 'planter_road_w', kind: 'planter', x: -18.0, z: 3.2, w: 2.2, d: 3.0, h: 1.4, color: 0x475569, accentColor: 0x34d399 },
  { id: 'planter_cross_nw', kind: 'planter', x: -5.2, z: -5.2, w: 2.4, d: 2.4, h: 1.35, color: 0x475569, accentColor: 0x38bdf8 },
  { id: 'planter_cross_se', kind: 'planter', x: 5.2, z: 5.2, w: 2.4, d: 2.4, h: 1.35, color: 0x475569, accentColor: 0xa855f7 },
];

/**
 * WORLD WITHOUT SUN — Mysterious nocturnal valley biome with crystalline glowing flora,
 * luminescent mist, weathered valley ruins, warm golden lanterns, a distant peak spire,
 * and a cozy illuminated cottage. Preserves full combat visibility and clean tactical lanes.
 */
export const GLOWING_VALLEY_SPAWNS: SpawnPoint[] = [
  { x: 0, z: 11 },
  { x: 0, z: -12 },
  { x: 12, z: 0 },
  { x: -12, z: 0 },
  { x: 15, z: 14 },
  { x: -15, z: -14 },
  { x: 14, z: -15 },
  { x: -14, z: 15 },
];

export const GLOWING_VALLEY_OBSTACLES: StaticObstacle[] = [
  // Weathered valley monolith ruins in 3 corners + Warm lit valley cottage in SW corner
  { id: 'gv_bldg_nw', kind: 'building', x: -22.5, z: -22.5, w: 10.5, d: 10.5, h: 13, color: 0x1e2240, accentColor: 0xffd84d },
  { id: 'gv_bldg_ne', kind: 'building', x: 22.5, z: -22.5, w: 10.5, d: 10.5, h: 15, color: 0x222044, accentColor: 0xa78bfa },
  { id: 'gv_cottage_sw', kind: 'cottage', x: -22.0, z: 22.0, w: 9.2, d: 8.6, h: 6.2, color: 0x2d2a4a, accentColor: 0xffd84d },
  { id: 'gv_bldg_se', kind: 'building', x: 22.5, z: 22.5, w: 10.5, d: 10.5, h: 12, color: 0x202442, accentColor: 0xffd84d },

  // Crystalline glowing yellow flora clusters providing tactical cover
  { id: 'gv_flora_nw', kind: 'glow_flora', x: -11.5, z: -11.5, w: 2.8, d: 2.8, h: 1.4, color: 0x2e2956, accentColor: 0xffd84d },
  { id: 'gv_flora_ne', kind: 'glow_flora', x: 11.5, z: -11.5, w: 2.8, d: 2.8, h: 1.4, color: 0x2e2956, accentColor: 0xffd84d },
  { id: 'gv_flora_sw', kind: 'glow_flora', x: -11.5, z: 11.5, w: 2.8, d: 2.8, h: 1.4, color: 0x2e2956, accentColor: 0xffd84d },
  { id: 'gv_flora_se', kind: 'glow_flora', x: 11.5, z: 11.5, w: 2.8, d: 2.8, h: 1.4, color: 0x2e2956, accentColor: 0xffd84d },
  { id: 'gv_flora_n', kind: 'glow_flora', x: -3.5, z: -17.5, w: 2.8, d: 2.2, h: 1.35, color: 0x2e2956, accentColor: 0xfef08a },
  { id: 'gv_flora_s', kind: 'glow_flora', x: 3.5, z: 17.5, w: 2.8, d: 2.2, h: 1.35, color: 0x2e2956, accentColor: 0xfef08a },
  { id: 'gv_flora_e', kind: 'glow_flora', x: 17.5, z: -3.5, w: 2.2, d: 2.8, h: 1.35, color: 0x2e2956, accentColor: 0xfef08a },
  { id: 'gv_flora_w', kind: 'glow_flora', x: -17.5, z: 3.5, w: 2.2, d: 2.8, h: 1.35, color: 0x2e2956, accentColor: 0xfef08a },

  // Valley warm lantern posts along the central clearing
  { id: 'gv_lantern_nw', kind: 'lantern_post', x: -8.6, z: -8.6, w: 0.75, d: 0.75, h: 4.8, color: 0x312e58, accentColor: 0xffd84d },
  { id: 'gv_lantern_ne', kind: 'lantern_post', x: 8.6, z: -8.6, w: 0.75, d: 0.75, h: 4.8, color: 0x312e58, accentColor: 0xffd84d },
  { id: 'gv_lantern_sw', kind: 'lantern_post', x: -8.6, z: 8.6, w: 0.75, d: 0.75, h: 4.8, color: 0x312e58, accentColor: 0xffd84d },
  { id: 'gv_lantern_se', kind: 'lantern_post', x: 8.6, z: 8.6, w: 0.75, d: 0.75, h: 4.8, color: 0x312e58, accentColor: 0xffd84d },

  // Mid-lane weathered crystalline stone pillars
  { id: 'gv_pillar_nw', kind: 'pillar', x: -5.4, z: -5.0, w: 2.2, d: 2.2, h: 1.8, color: 0x34315a, accentColor: 0xffd84d },
  { id: 'gv_pillar_se', kind: 'pillar', x: 5.4, z: 5.0, w: 2.2, d: 2.2, h: 1.8, color: 0x34315a, accentColor: 0xa78bfa },
];

export interface MapDef {
  id: import('../types').MapId;
  name: string;
  jpName: string;
  desc: string;
  spawns: SpawnPoint[];
  obstacles: StaticObstacle[];
}

export const MAP_DEFINITIONS: Record<import('../types').MapId, MapDef> = {
  city_crossing: {
    id: 'city_crossing',
    name: 'CITY CROSSING',
    jpName: '都市交差点',
    desc: '現代の街の4方向交差点。横断歩道と高架歩道、プランターが並ぶ定番アリーナ。',
    spawns: CITY_CROSSING_SPAWNS,
    obstacles: CITY_CROSSING_OBSTACLES,
  },
  training_grid: {"id": "training_grid", "name": "TRAINING GRID", "jpName": "訓練場", "desc": "広い中央と対称な訓練用遮蔽物。", "spawns": [{"x": 0, "z": 11}, {"x": 0, "z": -11}, {"x": 11, "z": 0}, {"x": -11, "z": 0}, {"x": -22, "z": -22}, {"x": -22, "z": -16}, {"x": -22, "z": -10}, {"x": -22, "z": -4}], "obstacles": [{"id": "training_grid_0", "kind": "pillar", "x": -13, "z": -13, "w": 5, "d": 2, "h": 2, "color": 5797000, "accentColor": 6940415}, {"id": "training_grid_1", "kind": "pillar", "x": 13, "z": 13, "w": 5, "d": 2, "h": 2, "color": 5797000, "accentColor": 6940415}, {"id": "training_grid_2", "kind": "pillar", "x": -13, "z": 13, "w": 2, "d": 5, "h": 2, "color": 5797000, "accentColor": 6940415}, {"id": "training_grid_3", "kind": "pillar", "x": 13, "z": -13, "w": 2, "d": 5, "h": 2, "color": 5797000, "accentColor": 6940415}, {"id": "training_grid_4", "kind": "pillar", "x": 0, "z": -20, "w": 8, "d": 3, "h": 3, "color": 5797000, "accentColor": 6940415}, {"id": "training_grid_5", "kind": "pillar", "x": 0, "z": 20, "w": 8, "d": 3, "h": 3, "color": 5797000, "accentColor": 6940415}]},
  school_courtyard: {"id": "school_courtyard", "name": "SCHOOL COURTYARD", "jpName": "学校中庭", "desc": "校舎と花壇の間で戦う中庭。", "spawns": [{"x": 0, "z": 11}, {"x": 0, "z": -11}, {"x": 14, "z": 14}, {"x": -14, "z": -14}, {"x": 14, "z": -14}, {"x": -14, "z": 14}, {"x": -22, "z": 4}, {"x": -22, "z": 10}], "obstacles": [{"id": "school_courtyard_0", "kind": "building", "x": -22, "z": -15, "w": 10, "d": 24, "h": 7, "color": 12888203, "accentColor": 15321482}, {"id": "school_courtyard_1", "kind": "building", "x": 22, "z": 15, "w": 10, "d": 24, "h": 7, "color": 12888203, "accentColor": 15321482}, {"id": "school_courtyard_2", "kind": "pillar", "x": -12, "z": 0, "w": 3, "d": 7, "h": 1.4, "color": 12888203, "accentColor": 15321482}, {"id": "school_courtyard_3", "kind": "pillar", "x": 12, "z": 0, "w": 3, "d": 7, "h": 1.4, "color": 12888203, "accentColor": 15321482}, {"id": "school_courtyard_4", "kind": "pillar", "x": 0, "z": -18, "w": 8, "d": 2, "h": 1.6, "color": 12888203, "accentColor": 15321482}, {"id": "school_courtyard_5", "kind": "pillar", "x": 0, "z": 18, "w": 8, "d": 2, "h": 1.6, "color": 12888203, "accentColor": 15321482}]},
  toy_factory: {"id": "toy_factory", "name": "TOY FACTORY", "jpName": "玩具工場", "desc": "色鮮やかな大型ブロックと作業台。", "spawns": [{"x": 0, "z": 11}, {"x": 0, "z": -11}, {"x": 11, "z": 0}, {"x": -11, "z": 0}, {"x": 14, "z": 14}, {"x": -14, "z": -14}, {"x": 14, "z": -14}, {"x": -14, "z": 14}], "obstacles": [{"id": "toy_factory_0", "kind": "building", "x": -20, "z": -16, "w": 8, "d": 8, "h": 5, "color": 7429006, "accentColor": 16758601}, {"id": "toy_factory_1", "kind": "building", "x": 20, "z": 16, "w": 8, "d": 8, "h": 5, "color": 7429006, "accentColor": 16758601}, {"id": "toy_factory_2", "kind": "pillar", "x": -20, "z": 16, "w": 8, "d": 8, "h": 3, "color": 7429006, "accentColor": 16758601}, {"id": "toy_factory_3", "kind": "pillar", "x": 20, "z": -16, "w": 8, "d": 8, "h": 3, "color": 7429006, "accentColor": 16758601}, {"id": "toy_factory_4", "kind": "pillar", "x": -7, "z": -6, "w": 5, "d": 3, "h": 2.5, "color": 7429006, "accentColor": 16758601}, {"id": "toy_factory_5", "kind": "pillar", "x": 7, "z": 6, "w": 5, "d": 3, "h": 2.5, "color": 7429006, "accentColor": 16758601}, {"id": "toy_factory_6", "kind": "pillar", "x": -6, "z": 13, "w": 3, "d": 6, "h": 3, "color": 7429006, "accentColor": 16758601}, {"id": "toy_factory_7", "kind": "pillar", "x": 6, "z": -13, "w": 3, "d": 6, "h": 3, "color": 7429006, "accentColor": 16758601}]},
  frozen_lake: {"id": "frozen_lake", "name": "FROZEN LAKE", "jpName": "凍結湖", "desc": "氷の大地と青い結晶の遮蔽物。", "spawns": [{"x": 0, "z": 11}, {"x": 0, "z": -11}, {"x": -22, "z": -22}, {"x": -22, "z": -16}, {"x": -22, "z": -10}, {"x": -22, "z": -4}, {"x": -22, "z": 4}, {"x": -22, "z": 10}], "obstacles": [{"id": "frozen_lake_0", "kind": "building", "x": -16, "z": -16, "w": 4, "d": 5, "h": 5, "color": 10277859, "accentColor": 13235711}, {"id": "frozen_lake_1", "kind": "building", "x": 16, "z": 16, "w": 4, "d": 5, "h": 5, "color": 10277859, "accentColor": 13235711}, {"id": "frozen_lake_2", "kind": "pillar", "x": -16, "z": 16, "w": 5, "d": 4, "h": 3, "color": 10277859, "accentColor": 13235711}, {"id": "frozen_lake_3", "kind": "pillar", "x": 16, "z": -16, "w": 5, "d": 4, "h": 3, "color": 10277859, "accentColor": 13235711}, {"id": "frozen_lake_4", "kind": "pillar", "x": -8, "z": 0, "w": 3, "d": 4, "h": 2, "color": 10277859, "accentColor": 13235711}, {"id": "frozen_lake_5", "kind": "pillar", "x": 8, "z": 0, "w": 3, "d": 4, "h": 2, "color": 10277859, "accentColor": 13235711}, {"id": "frozen_lake_6", "kind": "building", "x": 0, "z": -21, "w": 5, "d": 3, "h": 4, "color": 10277859, "accentColor": 13235711}, {"id": "frozen_lake_7", "kind": "building", "x": 0, "z": 21, "w": 5, "d": 3, "h": 4, "color": 10277859, "accentColor": 13235711}]},
  desert_ruins: {"id": "desert_ruins", "name": "DESERT RUINS", "jpName": "砂漠遺跡", "desc": "古い石壁と柱が立つ砂の闘技場。", "spawns": [{"x": 0, "z": 11}, {"x": 0, "z": -11}, {"x": 11, "z": 0}, {"x": -11, "z": 0}, {"x": -22, "z": -22}, {"x": -22, "z": -16}, {"x": -22, "z": -10}, {"x": -22, "z": -4}], "obstacles": [{"id": "desert_ruins_0", "kind": "building", "x": -17, "z": -15, "w": 3, "d": 14, "h": 4, "color": 10451279, "accentColor": 16768145}, {"id": "desert_ruins_1", "kind": "building", "x": 17, "z": 15, "w": 3, "d": 14, "h": 4, "color": 10451279, "accentColor": 16768145}, {"id": "desert_ruins_2", "kind": "pillar", "x": -17, "z": 15, "w": 8, "d": 3, "h": 3, "color": 10451279, "accentColor": 16768145}, {"id": "desert_ruins_3", "kind": "pillar", "x": 17, "z": -15, "w": 8, "d": 3, "h": 3, "color": 10451279, "accentColor": 16768145}, {"id": "desert_ruins_4", "kind": "building", "x": -6, "z": -6, "w": 3, "d": 3, "h": 5, "color": 10451279, "accentColor": 16768145}, {"id": "desert_ruins_5", "kind": "building", "x": 6, "z": 6, "w": 3, "d": 3, "h": 5, "color": 10451279, "accentColor": 16768145}, {"id": "desert_ruins_6", "kind": "pillar", "x": -6, "z": 12, "w": 3, "d": 3, "h": 3, "color": 10451279, "accentColor": 16768145}, {"id": "desert_ruins_7", "kind": "pillar", "x": 6, "z": -12, "w": 3, "d": 3, "h": 3, "color": 10451279, "accentColor": 16768145}]},
  neon_rooftop: {"id": "neon_rooftop", "name": "NEON ROOFTOP", "jpName": "ネオン屋上", "desc": "ネオンの配線と空調設備のある屋上。", "spawns": [{"x": 0, "z": 11}, {"x": 0, "z": -11}, {"x": 14, "z": 14}, {"x": -14, "z": -14}, {"x": 14, "z": -14}, {"x": -14, "z": 14}, {"x": -22, "z": -10}, {"x": -22, "z": -4}], "obstacles": [{"id": "neon_rooftop_0", "kind": "pillar", "x": -19, "z": -19, "w": 9, "d": 6, "h": 3, "color": 5724027, "accentColor": 5042651}, {"id": "neon_rooftop_1", "kind": "pillar", "x": 19, "z": 19, "w": 9, "d": 6, "h": 3, "color": 5724027, "accentColor": 5042651}, {"id": "neon_rooftop_2", "kind": "pillar", "x": -19, "z": 19, "w": 6, "d": 9, "h": 3, "color": 5724027, "accentColor": 5042651}, {"id": "neon_rooftop_3", "kind": "pillar", "x": 19, "z": -19, "w": 6, "d": 9, "h": 3, "color": 5724027, "accentColor": 5042651}, {"id": "neon_rooftop_4", "kind": "pillar", "x": -10, "z": 0, "w": 3, "d": 8, "h": 2, "color": 5724027, "accentColor": 5042651}, {"id": "neon_rooftop_5", "kind": "pillar", "x": 10, "z": 0, "w": 3, "d": 8, "h": 2, "color": 5724027, "accentColor": 5042651}, {"id": "neon_rooftop_6", "kind": "pillar", "x": 0, "z": -16, "w": 5, "d": 3, "h": 2, "color": 5724027, "accentColor": 5042651}, {"id": "neon_rooftop_7", "kind": "pillar", "x": 0, "z": 16, "w": 5, "d": 3, "h": 2, "color": 5724027, "accentColor": 5042651}]},
  library_hall: {"id": "library_hall", "name": "LIBRARY HALL", "jpName": "図書館", "desc": "背の高い本棚と読書スペース。", "spawns": [{"x": 0, "z": 11}, {"x": 0, "z": -11}, {"x": 11, "z": 0}, {"x": -11, "z": 0}, {"x": 14, "z": 14}, {"x": -14, "z": -14}, {"x": 14, "z": -14}, {"x": -14, "z": 14}], "obstacles": [{"id": "library_hall_0", "kind": "building", "x": -19, "z": 0, "w": 4, "d": 25, "h": 5, "color": 9201997, "accentColor": 15781253}, {"id": "library_hall_1", "kind": "building", "x": 19, "z": 0, "w": 4, "d": 25, "h": 5, "color": 9201997, "accentColor": 15781253}, {"id": "library_hall_2", "kind": "building", "x": -8, "z": -16, "w": 4, "d": 10, "h": 4, "color": 9201997, "accentColor": 15781253}, {"id": "library_hall_3", "kind": "building", "x": 8, "z": 16, "w": 4, "d": 10, "h": 4, "color": 9201997, "accentColor": 15781253}, {"id": "library_hall_4", "kind": "building", "x": 8, "z": -16, "w": 4, "d": 10, "h": 4, "color": 9201997, "accentColor": 15781253}, {"id": "library_hall_5", "kind": "building", "x": -8, "z": 16, "w": 4, "d": 10, "h": 4, "color": 9201997, "accentColor": 15781253}, {"id": "library_hall_6", "kind": "pillar", "x": 0, "z": -5, "w": 5, "d": 2, "h": 1.6, "color": 9201997, "accentColor": 15781253}, {"id": "library_hall_7", "kind": "pillar", "x": 0, "z": 5, "w": 5, "d": 2, "h": 1.6, "color": 9201997, "accentColor": 15781253}]},
  clockwork_station: {"id": "clockwork_station", "name": "CLOCKWORK STATION", "jpName": "時計仕掛けの駅", "desc": "線路を模した床と機械の柱。", "spawns": [{"x": 0, "z": 11}, {"x": 0, "z": -11}, {"x": 11, "z": 0}, {"x": -11, "z": 0}, {"x": 14, "z": 14}, {"x": -14, "z": -14}, {"x": 14, "z": -14}, {"x": -14, "z": 14}], "obstacles": [{"id": "clockwork_station_0", "kind": "building", "x": -22, "z": -18, "w": 8, "d": 8, "h": 6, "color": 9072992, "accentColor": 16103007}, {"id": "clockwork_station_1", "kind": "building", "x": 22, "z": 18, "w": 8, "d": 8, "h": 6, "color": 9072992, "accentColor": 16103007}, {"id": "clockwork_station_2", "kind": "building", "x": -22, "z": 18, "w": 8, "d": 8, "h": 4, "color": 9072992, "accentColor": 16103007}, {"id": "clockwork_station_3", "kind": "building", "x": 22, "z": -18, "w": 8, "d": 8, "h": 4, "color": 9072992, "accentColor": 16103007}, {"id": "clockwork_station_4", "kind": "building", "x": -10, "z": -8, "w": 3, "d": 3, "h": 4, "color": 9072992, "accentColor": 16103007}, {"id": "clockwork_station_5", "kind": "building", "x": 10, "z": 8, "w": 3, "d": 3, "h": 4, "color": 9072992, "accentColor": 16103007}, {"id": "clockwork_station_6", "kind": "building", "x": -10, "z": 8, "w": 3, "d": 3, "h": 4, "color": 9072992, "accentColor": 16103007}, {"id": "clockwork_station_7", "kind": "building", "x": 10, "z": -8, "w": 3, "d": 3, "h": 4, "color": 9072992, "accentColor": 16103007}, {"id": "clockwork_station_8", "kind": "pillar", "x": 0, "z": -20, "w": 10, "d": 2, "h": 2, "color": 9072992, "accentColor": 16103007}, {"id": "clockwork_station_9", "kind": "pillar", "x": 0, "z": 20, "w": 10, "d": 2, "h": 2, "color": 9072992, "accentColor": 16103007}]},
  glowing_valley: {
    id: 'glowing_valley',
    name: 'WORLD WITHOUT SUN',
    jpName: '太陽のない世界',
    desc: '結晶植物と発光する霧が漂う神秘的な夜の渓谷。温かいランタンと小さな家、遠くの尖塔が佇む記念マップ。',
    spawns: GLOWING_VALLEY_SPAWNS,
    obstacles: GLOWING_VALLEY_OBSTACLES,
  },
};

for(const [id,profile] of Object.entries(SOULVERSE_STAGES)){
  Object.assign(MAP_DEFINITIONS[id as import('../types').MapId],profile);
}

export function getMapObstacles(mapId: import('../types').MapId): StaticObstacle[] {
  return (MAP_DEFINITIONS[mapId] ?? MAP_DEFINITIONS.city_crossing).obstacles;
}

export function getMapSpawns(mapId: import('../types').MapId): SpawnPoint[] {
  return (MAP_DEFINITIONS[mapId] ?? MAP_DEFINITIONS.city_crossing).spawns;
}

export const EXTRA_MAP_THEMES: Partial<Record<import('../types').MapId, {sky:number;ground:number;accent:number}>> = {"training_grid": {"sky": 5400711, "ground": 3558241, "accent": 6940415}, "school_courtyard": {"sky": 9550296, "ground": 8756086, "accent": 15321482}, "toy_factory": {"sky": 4541289, "ground": 4605785, "accent": 16758601}, "frozen_lake": {"sky": 10206169, "ground": 7511483, "accent": 13235711}, "desert_ruins": {"sky": 13477498, "ground": 11635291, "accent": 16768145}, "neon_rooftop": {"sky": 1909312, "ground": 3159631, "accent": 5042651}, "library_hall": {"sky": 6707816, "ground": 6837320, "accent": 15781253}, "clockwork_station": {"sky": 5923960, "ground": 4935772, "accent": 16103007}};
