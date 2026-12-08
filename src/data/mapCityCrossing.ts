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
