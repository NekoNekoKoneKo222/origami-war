export type WeaponId = 'phone' | 'umbrella' | 'stopsign' | 'paintbrush' | 'railway' | 'enigma' | 'eraser' | 'handmirror' | 'mouse' | 'laptop' | 'glasses' | 'catheadband' | 'flipbook' | 'headphones' | 'blocks' | 'bowling' | 'pocketwatch' | 'fishbowl' | 'toolbox' | 'chemkit' | 'toymousetrap' | 'redbutton' | 'slimejar' | 'blankcards' | 'deckcase' | 'kineticsneaker' | 'drinkbottle' | 'chalk' | 'flipphone' | 'stellarlantern' | 'powerbank' | 'glitchcart' | 'usbdrive' | 'broomstick' | 'capcase' | 'starchart';
export type CharacterId = 'rei' | 'shigure' | 'signal' | 'iroha' | 'rail' | 'unknown' | 'null' | 'mirror' | 'click' | 'programmer' | 'editor' | 'cattia' | 'animation' | 'musician' | 'construction' | 'bowler' | 'chronos' | 'aquarium' | 'crusher' | 'chemist' | 'mousetrap' | 'switch' | 'slime' | 'card_maker' | 'duelist' | 'strider' | 'drinker' | 'chalk' | 'ren' | 'lightbearer' | 'volt' | 'bug' | 'patch' | 'broom' | 'collector' | 'aster';
export type MapId = 'city_crossing' | 'training_grid' | 'school_courtyard' | 'toy_factory' | 'frozen_lake' | 'desert_ruins' | 'neon_rooftop' | 'library_hall' | 'clockwork_station' | 'glowing_valley';
export type LightbearerUltChoice = 'save_world' | 'return_home' | 'cancel';
export interface LittleLightEventProgress {
  quests: {
    play3Matches: number;
    auraHeal100: number;
    revealTraps10: number;
    useSaveWorld: number;
    useReturnHome: number;
    restoreLantern: number;
  };
  equippedTitle: '' | '世界を照らす者' | '小さな太陽';
  starryLanternSkin: boolean;
  starTreatAccessory: boolean;
  profileIconUnlocked: boolean;
}
export type ChalkShapeKind = 'circle' | 'triangle' | 'square' | 'arrow' | 'star' | 'cross';
export type ChalkCompositeKind = 'spike_prison' | 'blast_guide' | 'destroy_wall' | 'siege_blast';
export type ChalkDrawMode = 'none' | 'line' | 'shape' | 'ult';
export interface ChalkNotebookEntry {
  id: string;
  shape: ChalkShapeKind;
  radius: number;
  angle: number; // radians
  label?: string;
}
export type ReiGameApp = 'action' | 'shooting' | 'rpg' | 'puzzle' | 'platformer' | 'rhythm';
export type ReiInventoryItemKind = 'heal_potion' | 'speed_boots' | 'bomb' | 'shield' | 'power_up' | 'ct_recovery';
export type ReiPuzzleColor = 'red' | 'blue' | 'yellow' | 'green';
export type ReiRhythmRating = 'MISS' | 'GOOD' | 'PERFECT';
export interface ChalkUltQueuedShape {
  shape: ChalkShapeKind;
  x: number;
  z: number;
  radius: number;
  dirX: number;
  dirZ: number;
}
export type DrinkKind = 'cola' | 'soda' | 'orange' | 'milk' | 'grape' | 'melon';
export type AquariumCreatureKind = 'goldfish' | 'jellyfish' | 'octopus' | 'shark' | 'dolphin' | 'ray';
export type ChemReagentKind = 'red' | 'blue' | 'green';
export type MousetrapTrapKind = 'snare' | 'spring' | 'bomb_box' | 'pitfall' | 'fake_heal' | 'suction' | 'wire' | 'dummy';
export type MousetrapGimmickKind = 'pitfall' | 'spring' | 'fake_heal';
export type SwitchDeviceKind = 'bomb' | 'spring' | 'laser' | 'emp' | 'sensor' | 'timer' | 'button';
export type SwitchLogicGate = 'OR' | 'AND' | 'NOT' | 'DELAY';
export type CardMethodKind = 'line' | 'aoe' | 'homing' | 'trap';
export type CardElementKind = 'fire' | 'water' | 'electric' | 'ice' | 'none';
export type CardEffectKind = 'heal' | 'slow' | 'pull' | 'knockback';
export type CardTriggerKind = 'instant' | 'delay' | 'proximity';
export interface CraftedCardDef {
  id: string;
  name: string;
  author?: string;
  artIcon?: string;
  method: CardMethodKind;
  element: CardElementKind;
  effect: CardEffectKind;
  secondaryEffect?: CardEffectKind;
  trigger: CardTriggerKind;
  cost: number;
  power: number;
  craftPoints?: number;
  cardCode?: string;
  isStudioSpecial?: boolean;
}
export type DuelistCardKind = 'slime' | 'golem' | 'mage' | 'assassin' | 'healer' | 'dragon' | 'mimic' | 'mech_knight';
export type DuelistFusionKind = 'slime_golem' | 'arcane_dragon' | 'shadow_mech' | 'guardian_titan';
export type DuelistLegendKind = 'omega_dragon' | 'aegis_titan' | 'phantom_emperor';
export type DuelistDeckCardEntry =
  | { kind: 'monster'; monster: DuelistCardKind }
  | { kind: 'spell'; cardId: string; card: CraftedCardDef };
export interface SavedDuelistDeck {
  id: string;
  name: string;
  legend: DuelistLegendKind;
  cards: DuelistDeckCardEntry[];
}
export type TitanPartKey = 'rightArm' | 'leftArm' | 'legs' | 'armor' | 'core';
export interface TitanPartState {
  hp: number;
  maxHp: number;
  broken: boolean;
  repairTimer: number; // auto-repair countdown when broken so part breaks are never permanent
}
export type ProgBalanceMode = 'CHAOS' | 'BALANCED' | 'QUALITY';
export type CattiaMood = 'idle' | 'happy' | 'alert' | 'purr' | 'fierce' | 'snuggle';
export type AnimFrameTier = 12 | 24 | 60;
export type MusicBpm = 90 | 120 | 150 | 180;
export type MusicBeatRating = 'PERFECT' | 'GOOD' | 'NORMAL';
export type ConstBuildOption = 'turret' | 'jumppad' | 'shelter';
export type BowlerBonusKind = 'none' | 'strike' | 'turkey';
export type ChronosHandKind = 0 | 1 | 2;
export type SpecialResonanceKind =
  | 'lets_play'
  | 'god_mad'
  | 'music_video'
  | 'sandbox_game'
  | 'opening_op'
  | 'cat_tower'
  | 'time_strike'
  | 'curve_edit'
  | 'hyper_bowling'
  | 'custom_alley'
  | 'timeline_edit'
  | 'frame_stop'
  | 'time_rhythm';

export type GameMode = 'soul_battle' | 'team_battle' | 'duel' | 'sandbox';
export type CpuDifficulty = 'easy' | 'normal' | 'hard' | 'expert';
export type CpuBehavior = 'passive' | 'stationary_attack' | 'mobile_attack';
export type ScreenState = 'title' | 'loadout' | 'playing' | 'gameover';

export interface SandboxSettings {
  infiniteImagination: boolean;
  noCooldowns: boolean;
  playerInvincible: boolean;
  autoRespawnCpu: boolean;
}

export interface BanterExchange {
  dreamerLine: string;
  soulLine: string;
}

export interface CharacterPassiveDef {
  name: string;
  shortTag: string;
  desc: string;
}

export type UnknownPassiveState = 'NORMAL' | 'SEPARATED' | 'POSSESSED' | 'DREAM_LEAK';

export interface CharacterAppearance {
  coatColor: number;
  accentColor: number;
  secondaryColor: number;
  hairColor: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  outfitStyle: 'tech_hoodie' | 'rain_coat' | 'traffic_vest' | 'painter_smock' | 'conductor_jacket' | 'boy_hoodie' | 'void_coat' | 'prism_cape' | 'cursor_jacket' | 'coder_hoodie' | 'creator_casual' | 'cat_casual' | 'animator_casual' | 'musician_street' | 'builder_workwear' | 'bowling_shirt' | 'clockwork_coat' | 'aquarium_dress' | 'demolition_gear' | 'lab_coat' | 'prankster_hoodie' | 'gadget_vest' | 'slime_parka' | 'designer_apron' | 'duelist_coat' | 'aero_runner' | 'pop_soda' | 'school_chalk' | 'retro_flip' | 'celestial_cloak' | 'volt_hoodie' | 'bug_hoodie' | 'patch_coat' | 'broom_apron' | 'collector_jacket' | 'aster_coat';
}

export interface CharacterDef {
  id: CharacterId;
  name: string;
  jpName: string;
  codename: string;
  role: string;
  summary: string;
  personality: string;
  affinityNote: string;
  color: string;
  colorHex: number;
  accentHex: number;
  /** Array structure allows future unique characters with multiple weapons; current 5 have 1 weapon each */
  weapons: WeaponId[];
  passive: CharacterPassiveDef;
  normalDesc: string;
  chargeDesc: string;
  releaseDesc: string;
  appearance: CharacterAppearance;
  banter: {
    lobby: BanterExchange[];
    start: BanterExchange[];
    skill: BanterExchange[];
    release: BanterExchange[];
    ult: BanterExchange[];
    ko: BanterExchange[];
    defeated: BanterExchange[];
    respawn: BanterExchange[];
  };
}

export interface SoulProfile {
  id: string;
  code: string;
  name: string;
  personality: string;
  hobby: string;
  favorite: string;
  dislike: string;
  catchphrase: string;
  quotes: {
    start: string[];
    skill: string[];
    ult: string[];
    ko: string[];
    defeated: string[];
    release: string[];
    revert: string[];
  };
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  enName: string;
  role: string;
  summary: string;
  color: string;
  colorHex: number;
  accentHex: number;
  modelPath: string;
  soul: SoulProfile;
  stats: {
    range: number;      // 1-5 display
    power: number;      // 1-5 display
    mobility: number;   // 1-5 display
    control: number;    // 1-5 display
  };
  combat: {
    preferredRange: number;
    moveSpeedMult: number;
    normalCooldown: number;
    normalDamage: number;
    normalImagination: number;
    chargeTime: number;
    chargeDamage: number;
    chargeImagination: number;
    skill1Name: string;
    skill1Desc: string;
    skill1Cooldown: number;
    skill1Imagination: number;
    skill2Name: string;
    skill2Desc: string;
    skill2Cooldown: number;
    skill2Imagination: number;
    ultName: string;
    ultDesc: string;
    ultCooldown?: number;
  };
}

export type NullForm = 'blade' | 'shot' | 'fist';
export type NullFatigueKey = 'blade' | 'shot' | 'fist' | 'shield' | 'wing';
export type ClickMenuContext = 'enemy' | 'self' | 'terrain';
export type ClickMenuOption =
  | 'drag'
  | 'copy_enemy'
  | 'cut'
  | 'undo'
  | 'protect'
  | 'refresh'
  | 'copy_terrain'
  | 'move_terrain'
  | 'paste_terrain'
  | 'cancel';
export type ClickDesktopAppKind = 'firewall' | 'error' | 'terminal' | 'recovery' | 'portal' | 'recycle';
export type ClickTaskOption = 'attack' | 'skill' | 'dash' | 'summon' | 'cancel';
export type ClickClipboardKind = 'attack' | 'obstacle' | 'window' | 'summon';

export interface ClickClipboardItem {
  id: string;
  kind: ClickClipboardKind;
  name: string;
  icon: string;
  color: number;
  sourceWeaponId?: WeaponId;
  sourceCharId?: CharacterId;
  attackDamage?: number;
  attackSpeed?: number;
  attackRange?: number;
  attackKind?: ProjectileEntity['kind'] | 'melee_arc';
  width?: number;
  depth?: number;
  hp?: number;
  appKind?: ClickDesktopAppKind;
}

export interface AutoAimTarget {
  id: string;
  x: number;
  z: number;
  dirX: number;
  dirZ: number;
  dist: number;
}

/** Unified input format shared by both human player and CPU AI (multiplayer-ready) */
export interface FighterInput {
  moveX: number;      // -1..1
  moveZ: number;      // -1..1
  aimX: number;       // normalized direction X
  aimZ: number;       // normalized direction Z
  attackHeld: boolean;
  dashPressed: boolean;
  skill1Pressed: boolean;
  skill2Pressed: boolean;
  ultPressed: boolean;
  ultHeld?: boolean;
  releaseTogglePressed: boolean;
  parryPressed: boolean;
  soulShiftPressed?: boolean;
  switchSlot: number; // -1 = no switch, 0..N = switch for future multi-weapon characters
  clickMenuChoice?: ClickMenuOption | null;
  clickTaskChoice?: ClickTaskOption | null;
  clickClipboardSelect?: number;
  clickDesktopApp?: ClickDesktopAppKind | null;
  aquariumCreatureChoice?: AquariumCreatureKind | null;
  constBuildChoice?: ConstBuildOption | null;
  chemMixChoice?: ChemReagentKind | null;
  mousetrapTrapChoice?: MousetrapTrapKind | null;
  mousetrapGimmickChoice?: MousetrapGimmickKind | null;
  switchDeviceChoice?: SwitchDeviceKind | null;
  switchLogicGateChoice?: SwitchLogicGate | null;
  switchWirePair?: { fromId: string; toId: string } | null;
  cardCycleField?: 'method' | 'element' | 'effect' | 'secondaryEffect' | 'trigger' | null;
  cardDraftPatch?: {
    name?: string;
    method?: CardMethodKind;
    element?: CardElementKind;
    effect?: CardEffectKind;
    secondaryEffect?: CardEffectKind | null;
    trigger?: CardTriggerKind;
  } | null;
  cardCraftNow?: boolean;
  cardLoadSaved?: CraftedCardDef | null;
  cardSelectIdx?: number;
  duelistSelectHandIdx?: number;
  duelistFusePressed?: boolean;
  duelistEvolvePressed?: boolean;
  skill1Held?: boolean;
  skill2Held?: boolean;
  drinkerSelectDrink?: DrinkKind | null;
  drinkerSelectMix?: [DrinkKind, DrinkKind] | null;
  drinkerClearMix?: boolean;
  chalkCommitLine?: Array<{ x: number; z: number }> | null;
  chalkCommitShape?: {
    shape: ChalkShapeKind;
    x: number;
    z: number;
    radius: number;
    dirX: number;
    dirZ: number;
    isFreehand?: boolean;
    composite?: ChalkCompositeKind | null;
    compositeBaseShape?: ChalkShapeKind | null;
  } | null;
  chalkQuickShape?: ChalkShapeKind | null;
  chalkSelectSlot?: number;
  chalkInstantSlot?: number;
  chalkUpdateNotebook?: ChalkNotebookEntry[] | null;
  chalkUltCommit?: ChalkUltQueuedShape[] | null;
  chalkCancelDraw?: boolean;
  renSelectTargetId?: string | null;
  renSendTargetId?: string | null;
  renCrosstalkTargetIds?: string[] | null;
  reiSelectApp?: ReiGameApp | null;
  reiSelectSubApp?: ReiGameApp | null;
  reiSelectItemSlot?: number;
  reiUseItemSlot?: number;
  reiDiscardItemSlot?: number;
  reiPuzzleSwap?: [number, number] | null;
  reiToggleAppMenu?: boolean;
  reiToggleInvMenu?: boolean;
  reiCloseMenus?: boolean;
  lightbearerUltChoice?: LightbearerUltChoice | null;
  lbGuidingLightPath?: Array<{ x: number; z: number }> | null;
  curveSpin?: number; // -1..1 for BOWLER Curve Shot left/right curve control
  aimTargetDist?: number;
  autoAimUsed?: boolean;
}

export type AimActionKind = 'normal' | 'charge' | 'skill1' | 'skill2' | 'ult';
export type QualityPreset = 'low' | 'medium' | 'high';
export type HitStopTier = 'light' | 'normal' | 'heavy' | 'parry' | 'ult';

export interface AimPreviewState {
  active: boolean;
  strong: boolean;
  action: AimActionKind;
  dirX: number;
  dirZ: number;
  chargeRatio: number;
  curveSpin?: number;
  autoAimLocked?: boolean;
  targetX?: number;
  targetZ?: number;
  lbPathPoints?: Array<{ x: number; z: number }>;
  lbPathWidth?: number;
  lbPathMaxLen?: number;
  lbPathLen?: number;
  lbDrawTimeLeft?: number;
  lbLanternCombo?: boolean;
}

export interface FighterState {
  id: string;
  name: string;
  characterId: CharacterId;
  masteryMask:number;
  soulShiftCooldown:number; soulShiftTimer:number;
  masteryMatch:{skills:number;otherSkills:number;damage:number;ults:number;links?:number;charges?:number;clutch?:number;ultKOs?:number;shifts?:number};
  asterWish:number; asterOrbId:string|null; asterOrbTimer:number; asterSlicerTimer:number;
  masteryProcTimer:number;
  collectorCaps:number;
  collectorCoin:number;
  collectorCapTimer:number;
  isPlayer: boolean;
  cpuBehavior: CpuBehavior;
  sandboxHomeX?: number;
  sandboxHomeZ?: number;
  team: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  vy: number;
  facingX: number;
  facingZ: number;
  radius: number;

  hp: number;
  maxHp: number;
  imagination: number;
  maxImagination: number;
  ultGauge: number; // 0..100

  /** Future-proof weapon array; current DREAMERs each carry 1 dedicated DREAM WEAPON */
  weapons: WeaponId[];
  activeSlot: number;
  weaponId: WeaponId;
  switchCooldown: number;

  // Combat timers
  attackCooldown: number;
  nextAttackAllowedTime: number;       // strict 60Hz timestamp for next allowed normal/charge attack
  attackAnimTimer: number;
  attackRecoveryTimer: number;
  rangedAttackSlowTimer: number;       // 30% slow during ranged normal attack + 0.3s after
  normalFatigueStacks: number;         // common normal-attack imagination fatigue (0..4)
  normalFatigueIdleTimer: number;      // seconds since last imagination normal attack (recovers after 2s)
  deflectCooldown: number;             // melee Imagination Deflect (空想弾き) 1.5s internal CD
  chargeTimer: number;
  isCharging: boolean;
  wasAttackHeld: boolean;

  dashTimer: number;
  dashCooldown: number;
  dashDirX: number;
  dashDirZ: number;

  skill1Cooldown: number;
  skill2Cooldown: number;
  ultCooldown: number;
  skill1PendingCd: boolean;   // duration skill active -> starts S1 CD when effect ends
  skill2PendingCd: boolean;   // duration skill active -> starts S2 CD when effect ends
  ultPendingCd: boolean;      // duration ult active -> starts Ult CD when effect ends
  skillGlowTimer: number;

  // Imagination Release (空想解放) independent toggle state
  imaginationReleased: boolean;
  releaseTimer: number;       // remaining duration (max 12s)
  releaseCooldown: number;    // 10s after deactivation (1s for NULL 空想転換)

  // Universal Parry Shield (全キャラ共通パリィ)
  universalParryTimer: number;         // active 0.2s window
  universalParryCooldown: number;      // 4.0s cooldown
  universalParryTriggered: boolean;    // ensures +10 imagination only once per activation
  universalParryRecoveryTimer: number; // 0.5s end-lag on whiff

  // Character-specific Passive state
  passiveBuffTimer: number;
  passiveReady: boolean;
  passiveProcCooldown: number;
  paintMarkTimer: number;              // IROHA Skill 1 / Ult visible Paint Mark debuff

  // UNKNOWN-specific state (固有パッシブ「不適合」4状態)
  unknownState: UnknownPassiveState;
  unknownSeparatedTimer: number;       // 10s soul separation
  unknownPossessedTimer: number;       // 30s BODY HIJACK
  unknownComboStep: number;            // 0, 1, 2
  unknownComboResetTimer: number;
  unknownCannonTimer: number;          // Skill 1 blue->crimson erosion windup
  unknownCannonDirX: number;
  unknownCannonDirZ: number;
  unknownCannonEnhanced: boolean;
  unknownRushTimer: number;            // POSSESSED Skill 2 rush
  unknownRushDirX: number;
  unknownRushDirZ: number;
  inDreamLeakZone: boolean;            // non-stacking DREAM LEAK debuff flag

  // NULL-specific state (空想転換 & 空想疲労 & 空想盾 & 空想翼 & 連続空想)
  nullForm: NullForm;
  nullFatigue: Record<NullFatigueKey, number>;       // usage stacks 0..5
  nullFatigueDelay: Record<NullFatigueKey, number>;  // delay before recovery
  nullShieldTimer: number;
  nullShieldMaxTimer: number;
  nullShieldHp: number;
  nullShieldMaxHp: number;
  nullWingTimer: number;
  nullWingDirX: number;
  nullWingDirZ: number;
  nullWingSpeed: number;
  nullUltComboTimer: number;
  nullUltComboStep: number;
  nullManifestTimer: number;
  nullManifestKind: 'none' | 'blade' | 'shot' | 'fist' | 'shield' | 'wing';

  // CLICK-specific state (CLIPBOARD / 右クリックメニュー / DOUBLE CLICK / UNDO / PROTECT / TASK MANAGER / DESKTOP WORLD 2.0)
  clickMenuTimer: number;              // >0 while 3s context menu is open
  clickMenuContext: ClickMenuContext;  // 'enemy' | 'self' | 'terrain'
  clickMenuTargetId: string | null;    // target fighter or wall ID for context menu
  clickMenuTargetX: number;
  clickMenuTargetZ: number;
  clickShieldTimer: number;
  clickShieldHp: number;
  clickClipboard: ClickClipboardItem[];
  clickActiveSlot: number;             // 0..2 (or 0..4 during Release)
  clickDoubleClickHits: Record<string, number>; // targetId -> last hit elapsed
  clickDoubleClickCd: Record<string, number>;   // targetId -> remaining 3s CD
  clickUndoHistory: Array<{ t: number; x: number; z: number }>;
  clickUndoSampleTimer: number;
  clickTaskTimer: number;              // >0 while 3s TASK MANAGER menu is open
  clickTaskCenterX: number;
  clickTaskCenterZ: number;
  clickDesktopAppCd: number;
  // Universal CLICK interaction states (on all fighters)
  clickSelectedTimer: number;          // 5s cyan outline Selected state from SELECT AREA
  sealAttackTimer: number;             // 2s normal attack seal from ATTACK.exe
  sealSkillTimer: number;              // 2s skill seal from SKILL.exe
  sealDashTimer: number;               // 2s dash seal from DASH.exe
  sealImmunityTimer: number;           // brief immunity after seal to prevent seal-lock
  portalTeleportCd: number;            // per-fighter portal cooldown
  lastNormalAttack: {
    weaponId: WeaponId;
    charId: CharacterId;
    damage: number;
    speed: number;
    range: number;
    kind: ProjectileEntity['kind'] | 'melee_arc';
    color: number;
  } | null;

  // NORMAL PROGRAMMER-specific state (CHAOS & QUALITY / HELLO WORLD burst / OPTIMIZE / Bug debuffs)
  progChaos: number;                   // 0..100 (QUALITY = 100 - progChaos), starts at 50
  progOptimizeTimer: number;           // 8s self optimize (+20% spd, +25% atk spd, +30% CD except S2)
  progAllyOptimizeTimer: number;       // 8s half-strength optimize shared with allies during Release
  progBurstLeft: number;               // remaining shots in 3-round HELLO WORLD burst
  progBurstTimer: number;              // delay until next burst shot
  progBurstDirX: number;
  progBurstDirZ: number;
  progBurstAttackId: string;
  bugHitboxTimer: number;              // non-stacking Hitbox Bug (+damage taken)
  bugHitboxMult: number;               // 1.15 normal, 1.22 CHAOS, 1.10 QUALITY
  bugGhostTimer: number;               // Render Bug visual fake afterimages (does not alter hitbox)
  progHitQuoteCooldown: number;        // throttle hit banter

  // EDITOR-specific state (PITCH UP / 1024x HYPER PLAYBACK / UPLOAD / MY STUDIO / メガネが本体)
  editorPitchStep: number;             // 0..4 (1.0 -> 1.15 -> 1.3 -> 1.5 -> 2.0x)
  editorPitchResetTimer: number;       // resets pitch back to 0 when idle
  editorComboStep: number;             // 0, 1, 2
  editorHyperTimer: number;            // 1024x dash duration (0.30s -> 12m)
  editorHyperDirX: number;
  editorHyperDirZ: number;
  editorHyperHits: Record<string, number>; // per-enemy hit cap (max 5)
  editorHyperHitTimers: Record<string, number>; // per-enemy min interval to prevent same-frame multi-hit bug
  editorLikes: number;                 // 0..30
  editorComments: number;              // 0..20
  editorUploadLikesLeft: number;       // queued sequential like shots
  editorUploadCommentsLeft: number;    // queued sequential comment shots
  editorUploadTimer: number;           // interval between sequential upload shots
  editorUploadHitCounts: Record<string, number>; // anti-focus scaling per enemy
  editorGlassesLostTimer: number;      // >0 while glasses are dropped (max 5s auto-recall)
  editorGlassesDropCd: number;         // 20s internal cooldown between drops
  editorGlassesX: number;
  editorGlassesZ: number;
  editorInStudio: boolean;             // true while inside own MY STUDIO 5m domain
  editorLowHpQuoteCd: number;          // throttle low-HP banter

  // Special Resonance 「ゲーム実況 — LET'S PLAY」 (separate from normal UPLOAD likes/comments!)
  resonanceGauge: number;              // 0..100 (shared trigger threshold >= 60)
  editorResLikesLeft: number;          // separate queued resonance follow-up likes (cap 16)
  editorResCommentsLeft: number;       // separate queued resonance follow-up comments (cap 10)
  editorResTimer: number;              // interval between sequential resonance follow-up shots

  // CATTIA-specific state (キャットラッシュ / しっぽフェイント / ごろごろタイム / ナインライブス / 第二の飼いねこ / ねこはきまぐれ)
  cattiaComboStep: number;             // 0: right claw, 1: left claw, 2: pounce claw + light knockback
  cattiaComboResetTimer: number;
  cattiaDecoyTimer: number;            // 1.5s fake afterimage on hit enemies (disrupts auto-aim)
  cattiaPurrBuffTimer: number;         // non-stacking PURR TIME damage reduction timer
  cattiaPurrDrMult: number;            // 0.85 for self (15% DR), 0.925 for allies (7.5% DR)
  cattiaInSecondCat: boolean;          // true while inside own SECOND CAT 5m domain
  cattiaBehindAlertTimer: number;      // HUD behind-approach alert icon timer
  cattiaBehindAlertCd: number;         // internal CD for 警戒
  cattiaPlayfulCd: number;             // internal CD for じゃれる 3-hit follow-up
  cattiaWaveCd: number;                // internal CD preventing infinite cat-soul follow-up combos
  cattiaPounceReadyTimer: number;      // dash -> next normal attack lunge assist window
  cattiaPounceCd: number;              // internal CD for 飛びつく
  cattiaAffectionTimer: number;        // out-of-combat timer for 甘える
  cattiaMood: CattiaMood;              // drives cat clone soul ear/tail animation
  cattiaSoulWord: string;              // short cat soul text cue (e.g. 「まだあそぶ」)
  cattiaSoulWordTimer: number;
  cattiaFeintRecastTimer: number;      // 2.0s window after Skill 1 to leap to phantom
  cattiaFeintProjId: string | null;    // active cat_feint projectile ID for recast leap
  cattiaBondGauge: number;             // 0..100 Bond Gauge with Luna (猫との絆)
  cattiaBondDodgeCd: number;           // internal CD for dodge i-frame bond bonus

  // ANIMATION-specific state (誇張表現 / 中割り省略 / ループ再生 / ANIMATION OVERDRIVE / アニメの世界 / 作画枚数)
  animComboStep: number;               // 0, 1, 2
  animComboResetTimer: number;
  animFrameGauge: number;              // 0..100 (<35: 12コマ, 35..74: 24コマ, >=75: 60コマ)
  animOverdriveTimer: number;          // 20s ANIMATION OVERDRIVE buff
  animWordCd: number;                  // internal CD for 「ドン！」「バキッ！」 word attacks
  animSquashTimer: number;             // visual squash & stretch + enlarged arm timer
  animLastAttackDirX: number;
  animLastAttackDirZ: number;
  animLastAttackDmg: number;
  animLastAttackRange: number;
  animLastAttackStep: number;
  animHasRecordedAttack: boolean;

  // MUSICIAN-specific state (NOTE / BASS BOOST / BPM CHANGE / CLIMAX / LIVE STAGE / JUST BEAT)
  musicGenre:number; musicCombo:number; musicFever:number; musicUltHits:Record<string,number>; musicPulseTargets:unknown[]; musicStagePulse:number;
  musicBpm: MusicBpm;                  // 90 | 120 | 180
  musicBpmTimer: number;               // 8s duration for BPM CHANGE
  musicClimaxTimer: number;            // 15s CLIMAX shockwave aura
  musicClimaxBeatTimer: number;        // countdown to next rhythmic shockwave
  musicClimaxTelegraph: number;        // 0.35s telegraph before pulse
  musicClimaxHitTimers: Record<string, number>; // per-target multi-hit limiter
  musicInLiveStage: boolean;           // true while inside own/ally LIVE STAGE
  musicLastRating: MusicBeatRating | '';
  musicLastRatingTimer: number;

  // CONSTRUCTION-specific state (BLOCK HAMMER / ブロック設置 / 組み立て / BLOCK TITAN / クリエイティブモード / 構造強化)
  constMenuTimer: number;              // >0 while non-pausing build menu is open (opening alone doesn't trigger CD/cost)
  constTitanTimer: number;             // 20s rideable giant block robot
  constTitanHp: number;                // independent robot durability (no full heal on transform)
  constTitanMaxHp: number;
  constTitanShieldTimer: number;       // 3s Block Titan Skill 2 shield
  constTitanParts: Record<TitanPartKey, TitanPartState>; // 5 destructible & repairable parts

  // BOWLER-specific state (ローリングボール / カーブショット / ピンセッティング / PERFECT GAME 300 / MY LANE / STRIKE & SPARE)
  bowlerFrameThrow: number;            // 0..2 throws used in current pin frame (max 2)
  bowlerPinsKnockedThisFrame: number;  // 0..10 pins knocked by BOWLER (excludes enemy-destroyed pins)
  bowlerStrikeStreak: number;          // consecutive STRIKE count (3 = TURKEY)
  bowlerNextBonus: BowlerBonusKind;    // 'none' | 'strike' (+30% dmg) | 'turkey' (giant ball)
  bowlerBannerText: string;            // STRIKE / SPARE / TURKEY / OPEN FRAME / PERFECT GAME
  bowlerBannerTimer: number;
  bowlerUltTimer: number;              // 15s PERFECT GAME 300 duration
  bowlerUltThrowsLeft: number;         // 12 sequential giant balls
  bowlerUltThrowTimer: number;         // cadence between lane telegraph & giant ball
  bowlerUltScore: number;              // 0..300 scoreboard progression
  bowlerUltOriginX: number;
  bowlerUltOriginZ: number;
  bowlerUltDirX: number;
  bowlerUltDirZ: number;
  bowlerInMyLane: boolean;             // true while inside own 6m MY LANE domain
  bowlerCurveSpin: number;             // -1..1 current curve amount for HUD/reticle

  // CHRONOS-specific state (時計の針 / 時間停止 / 巻き戻し / 時間崩壊 / 時の支配 / 12時の鐘)
  chronosHandStep: ChronosHandKind;    // 0: 時針, 1: 分針, 2: 秒針
  chronosClockHours: number;           // 0..12 passive MIDNIGHT BELL gauge
  chronosHistory: Array<{ t: number; x: number; z: number; hp: number; slowTimer: number; stunTimer: number }>;
  chronosHistoryTimer: number;
  chronosTick:number; chronosFast:number; fourHold1:number; fourHold2:number; fourHoldUlt:number; chronosUsedSave:boolean; chronosPreview:FighterState['chronosHistory'][number]|null; chronosPreviewLong:FighterState['chronosHistory'][number]|null;
  chronosTimeStopTimer: number;        // >0 while THIS fighter is frozen by an enemy TIME STOP
  chronosTimeStopImmunity: number;     // 4s immunity after TIME STOP ends
  chronosInTimeDominion: boolean;      // true while inside own 5m TIME DOMINION
  chronosSlowedByDominion: boolean;    // true while inside enemy 5m TIME DOMINION (-25% move, -15% atk spd)
  chronosAfterimageTimer: number;      // clock afterimage trail timer after REWIND
  chronosAfterimageX: number;
  chronosAfterimageZ: number;

  // AQUARIUM-specific state (小さな水族館 / 魚群 / 水流 / 空中水族館 / 深海からの訪問者)
  aquariumSchoolSerial:number; aquariumSchoolHits:Record<number,Record<string,number>>;
  aquariumFishStacks: number;          // 0..5 (0..8 during SKY AQUARIUM)
  aquariumFishGainCd: number;          // 1.0s internal CD on gaining fish stacks
  aquariumSkyTickTimer: number;        // +1 fish every 2.0s inside SKY AQUARIUM
  aquariumCreature: AquariumCreatureKind; // selected creature during SKY AQUARIUM
  aquariumInSky: boolean;              // true while inside own 8m SKY AQUARIUM domain

  // CRUSHER-specific state (構造解析 / 巨大スパナ / 装甲破壊 / 分解 / 緊急停止 / 完全解体 / 巨大解体工場)
  crusherAnalysisTargetId: string | null; // currently analyzed target (fighter/wall/summon)
  crusherAnalysisStacks: number;          // 0..4 (each stack ignores 12.5% armor/DR, max 50%)
  crusherInFactory: boolean;              // true while inside own 6.5m 巨大解体工場 domain
  crusherDefDownTimer: number;            // debuff on non-robot enemies hit by Skill 1 分解 (+25% dmg taken)
  crusherMachineStopTimer: number;        // debuff on robot (BLOCK TITAN) hit by Skill 2 緊急停止 (2s special attack lock)
  crusherRivalBanterCd: number;           // throttle rival banter with CONSTRUCTION

  // CHEMIST-specific state (薬品痕 / 調合 / 化学反応 / 連鎖反応 / 空想研究室)
  chemMenuTimer: number;                  // >0 while non-pausing reagent mixing menu is open
  chemMixBuffer: ChemReagentKind[];       // reagents selected during current mixing session
  chemFormula: ChemReagentKind[];         // completed formula ready for Skill 2 (2 reagents, or 3 in Dream Lab)
  chemInLab: boolean;                     // true while inside own 6.5m 空想研究室 domain
  chemLastColorIdx: number;               // cycles normal attack reagent colors (0=red, 1=blue, 2=green)
  chemChainQueue: Array<{ x: number; z: number; kind: ChemReagentKind; level?: number }>; // queued chain reaction detonations
  chemChainTimer: number;                 // cadence timer between chain reaction detonations

  // MOUSETRAP-specific state (いたずら成功 / 仕掛け完了 / おとり / 連鎖トラップ / いたずら屋敷)
  mousetrapSelectedTrap: MousetrapTrapKind; // 'snare' | 'spring' | 'bomb_box' | 'pitfall' | 'fake_heal'
  mousetrapMindStacks: number;            // 0..4 (+6% attack & trap dmg per stack)
  mousetrapMindDecayTimer: number;
  mousetrapChainActiveTimer: number;      // >0 while traps are linked for sequential cascade
  mousetrapChainQueue: Array<{ x: number; z: number; kind: string; step: number }>;
  mousetrapChainTimer: number;
  mousetrapChainHits: Record<string, number>; // per-enemy total chain damage cap (max 68)
  mousetrapInHouse: boolean;              // true while inside own 7m いたずら屋敷 domain
  mousetrapGimmickCd: number;             // internal CD for spawning prank house gimmicks

  // SWITCH-specific state (からくり回路網 / 装置設置 / 回路接続 / 絶対に押すな！ / からくり実験室)
  switchSelectedDevice: SwitchDeviceKind; // 'bomb' | 'spring' | 'laser' | 'emp' | 'sensor' | 'timer' | 'button'
  switchLogicGate: SwitchLogicGate;       // 'OR' | 'AND' | 'NOT' | 'DELAY' during からくり実験室
  switchInLab: boolean;                   // true while inside own 7m からくり実験室 domain
  switchNotPulseTimer: number;            // NOT-gate periodic pulse timer during からくり実験室
  switchNextNodeNum: number;              // 1..N label for placed devices in circuit editor

  // SLIME-specific & universal sticky debuff state (粘着性 / 粘着キャッチ / べたべたトラップ / スライム捕食 / スライムプール)
  slimeStickyStacks: number;              // 0..3 universal sticky slow stacks on any fighter
  slimeStickyTimer: number;               // decays sticky stacks after 5s
  slimeAtkSlowTimer: number;              // attack speed slow applied to giant robots on Sticky Catch hit
  slimeInPool: boolean;                   // true while SLIME is inside own 7.2m スライムプール
  slimePoolSlowed: boolean;               // true while enemy is inside enemy スライムプール

  // CARD MAKER-specific state (カード制作 / オリジナルカード / カード発動 / 新カードパック / カード開発室)
  cardCraftPoints: number;                // 0..100 gained by hitting enemies
  cardDraftName: string;
  cardDraftMethod: CardMethodKind;
  cardDraftElement: CardElementKind;
  cardDraftEffect: CardEffectKind;
  cardDraftSecondaryEffect: CardEffectKind | null;
  cardDraftTrigger: CardTriggerKind;
  cardDeck: CraftedCardDef[];             // up to 5 pre-made/saved crafted cards in active hand
  cardTempSlot: CraftedCardDef | null;    // 1 temporary in-match instant crafted card slot (never overwrites saved cards)
  cardActiveIdx: number;                  // -1 = temp slot, 0..4 = saved card slot for Skill 2
  cardPackQueue: CraftedCardDef[];        // queued booster pack casts (up to 5)
  cardPackTimer: number;
  cardInStudio: boolean;                  // true while inside own 7m カード開発室

  // DUELIST-specific state (デッキ＆マナ / 生贄 / ドロー / 召喚 / 切り札召喚 / DUEL FIELD)
  duelistMana: number;                    // 0..10
  duelistDeckTemplate: DuelistDeckCardEntry[]; // configured 16-card deck template for reshuffle
  duelistDeck: DuelistDeckCardEntry[];    // remaining draw pile
  duelistHand: DuelistDeckCardEntry[];    // up to 5 cards in hand
  duelistSelectedHandIdx: number;         // 0..4
  duelistLegendKind: DuelistLegendKind;   // configured legendary trump monster
  duelistInField: boolean;                // true while inside own 7.5m DUEL FIELD

  // STRIDER-specific state (SPEED METER / DROP KICK / OVERBOOST / WALL KICK / FULL THROTTLE / OVERDRIVE ROAD)
  striderSpeedMeter: number;              // 0..100 continuous running speed gauge
  striderDropKickTimer: number;           // flying drop kick lunge timer
  striderDropKickDirX: number;
  striderDropKickDirZ: number;
  striderDropKickHitIds: Set<string>;
  striderOverboostTimer: number;          // Skill 1 straight-line 3x rush (0.8s / 1.15s in Road)
  striderOverboostDirX: number;
  striderOverboostDirZ: number;
  striderOverboostHitIds: Set<string>;
  striderWallKickTimer: number;           // Skill 2 moderate wall-kick mobility boost (0.6s, 2.0x, no damage)
  striderWallKickDirX: number;
  striderWallKickDirZ: number;
  striderWallKickReady: boolean;          // true when a wall/obstacle/edge is within 2.5m
  striderUltCharging: boolean;            // true while holding Ult to charge FULL THROTTLE
  striderUltChargeTimer: number;          // 0..3.0s charge progress
  striderFullThrottleTimer: number;       // active FULL THROTTLE remaining seconds
  striderFullThrottleMaxTimer: number;    // initial duration for HUD bar
  striderFullThrottleDirX: number;
  striderFullThrottleDirZ: number;
  striderFullThrottleSpeedMult: number;   // 2.4..3.5x rush speed multiplier
  striderFullThrottleTickTimer: number;   // 0.5s periodic carry damage timer
  striderCarriedIds: string[];            // enemies currently swept in front during FULL THROTTLE
  striderInOverdriveRoad: boolean;        // true while OVERDRIVE ROAD is active / inside

  // DRINKER-specific state (DRINK STOCK / SHAKE / DRINK CHANGE / DRINK TIME / SODA ROCKET / DRINK FACTORY)
  drinkerActiveDrink: DrinkKind;          // currently selected base drink (cola..melon)
  drinkerActiveMix: [DrinkKind, DrinkKind] | null; // active 2-drink mix during DRINK FACTORY
  drinkerActiveColorHex: number;          // cached hex color of active drink/mix for VFX & reticle
  drinkerStock: number;                   // current drink stock (0..3, or 0..5 during DRINK FACTORY)
  drinkerMaxStock: number;                // 3 normally, 5 during DRINK FACTORY
  drinkerRefillTimer: number;             // countdown to next +1 stock (8s normally, 4s in DRINK FACTORY)
  drinkerDrinkMotionTimer: number;        // 0.6s drinking animation; applies buff at completion
  drinkerDrinkPending: { drinkA: DrinkKind; drinkB: DrinkKind | null } | null;
  drinkerBuffTimer: number;               // remaining seconds of active duration buff (max 8s)
  drinkerBuffMaxTimer: number;
  drinkerBuffLabel: string;               // e.g. 'COLA ATK+20%' or 'OVER SODA'
  drinkerBuffIcon: string;
  drinkerBuffColor: string;
  drinkerBuffAtkMult: number;             // 1.0 default, e.g. 1.20 for COLA
  drinkerBuffSpeedMult: number;           // 1.0 default, e.g. 1.30 for SODA
  drinkerBuffDrMult: number;              // 1.0 default, e.g. 0.75 for MILK (-25% dmg taken)
  drinkerBuffCdRateMult: number;          // 1.0 default, e.g. 1.25 for GRAPE (S1/S2 CD speed only)
  drinkerBuffJumpBoost: number;           // 0 default, 1.0 for MELON SODA
  drinkerWheelOpen: boolean;              // true while holding S1 to display radial drink wheel
  drinkerS1HoldTimer: number;             // tracks S1 hold duration (short press cycles, >=0.22s opens wheel)
  drinkerWasS1Held: boolean;
  drinkerRocketTimer: number;             // >0 while riding giant SODA ROCKET (up to 6.0s)
  drinkerRocketDirX: number;
  drinkerRocketDirZ: number;
  drinkerRocketContactCds: Record<string, number>; // per-target contact hit cooldown
  drinkerRocketSprayTimer: number;        // rear soda spray tick timer
  drinkerRocketSprayCds: Record<string, number>;   // per-target rear spray hit cooldown
  drinkerInFactory: boolean;              // true while DRINK FACTORY is active
  drinkerVendingDispenseTimer: number;    // dispense animation timer on the vending machine
  drinkerVendingDispenseColor: number;
  // Universal DRINKER debuff (MILK attack-down on any fighter, non-stacking)
  drinkerAtkDownTimer: number;            // 2s enemy ATK reduction from MILK
  drinkerAtkDownMult: number;             // 0.90 default (-10% ATK)

  // CHALK-specific state (落書きノート / チョーク残量 / ここから先は通行禁止 / 落書き実体化 / 複合図形 / 黒板いっぱいの落書き / BLACKBOARD WORLD)
  chalkAmount: number;                    // 0..100 passive chalk gauge (+5/sec regen)
  chalkDrawMode: ChalkDrawMode;           // 'none' | 'line' | 'shape' | 'ult'
  chalkSelectedQuickShape: ChalkShapeKind;// helper quick-select shape
  chalkNotebook: ChalkNotebookEntry[];    // 6-slot saved Sketchbook shapes
  chalkActiveSlot: number;                // 0..5 selected Sketchbook slot
  chalkS1HoldTimer: number;               // tracks S1 hold (<0.4s instant line, >=0.4s freehand move-draw)
  chalkWasS1Held: boolean;
  chalkS1LongTriggered: boolean;
  chalkS2HoldTimer: number;               // tracks S2 hold (<0.4s instant sketchbook, >=0.4s freehand shape/composite)
  chalkWasS2Held: boolean;
  chalkS2LongTriggered: boolean;
  chalkBoardDrawTimer: number;            // >0 while clone soul "ボード" visually draws lines/shapes
  chalkBoardTargetX: number;
  chalkBoardTargetZ: number;
  chalkBoardAttackCd: number;             // BLACKBOARD WORLD autonomous "ボード" attack cooldown
  chalkStealthTimer: number;              // >0 while partially concealed by 黒板消し chalk dust cloud
  chalkUltOpenTimer: number;              // up to 6.0s selection/drawing window for Ult blackboard
  chalkAutoUlt:boolean; chalkUltHits:Record<string,number>; chalkUltZoneIds:string[];
  chalkUltQueue: ChalkUltQueuedShape[];   // sequential shapes waiting to materialize from Ult
  chalkUltSpawnTimer: number;             // cadence timer between sequential Ult shapes
  chalkInBlackboardWorld: boolean;        // true while BLACKBOARD WORLD is active
  // Universal CHALK debuffs/immunities (on any fighter)
  chalkMarkTimer: number;                 // 「白いチョークの印」: +10% damage from CHALK shape attacks (5s)
  chalkCircleRootTimer: number;           // trapped inside a CHALK circle (max 2s)
  chalkCircleRootId: string | null;       // zone ID of trapping circle
  chalkCircleImmunityTimer: number;       // prevents infinite circle trapping
  chalkArrowImmunityTimer: number;        // prevents infinite arrow bounce loops

  // REN-specific state (アドレス帳 / CONNECTION / SEND / CROSSTALK / GROUP CALL / CONNECTED WORLD)
  renAddressBook: string[];               // up to 7 unique registered fighter IDs (persists through KO)
  renSelectedTargetId: string | null;     // currently selected target in address book
  renConnectionTargetId: string | null;   // Skill 1 CONNECTION target
  renConnectionTimer: number;             // remaining 8s connection duration
  renS2HoldTimer: number;                 // tracks Skill 2 hold (>= 0.5s -> Crosstalk, tap -> Send)
  renWasS2Held: boolean;
  renS2Mode: 'send' | 'crosstalk';        // current HUD indicator mode
  renGroupCallTargetIds: string[];        // up to 4 connected enemies for GROUP CALL
  renGroupCallTimer: number;              // remaining 8s GROUP CALL duration
  renInConnectedWorld: boolean;           // true while CONNECTED WORLD is active
  renRivalBanterDone: boolean;            // REI vs REN match start banter flag
  // Universal REN debuffs/immunities (on any fighter)
  renCrosstalkRootTimer: number;          // 2s movement/dash root (can still attack/parry/non-move skill)
  renCrosstalkRootImmunity: number;       // prevents infinite crosstalk root chains
  renCrosstalkGroupId: string | null;     // links enemies rooted together by 大混線
  renCrosstalkOwnerId: string | null;

  // REI-specific state (GAME SYSTEM 2.0: COMBO CLOCK 2.0 / GAME SELECT / 6 APPS / ITEM INVENTORY / GAME WORLD 2.0 / DEBUG MODE)
  reiActiveApp: ReiGameApp;
  reiSubApp: ReiGameApp | null;           // second app during DEBUG MODE (imaginationReleased)
  reiAppSwitchCd: number;                 // 2.0s shared app-switch cooldown
  reiMorphAnimTimer: number;              // 0.45s weapon morph animation timer
  reiComboCount: number;                  // COMBO CLOCK 2.0 current streak
  reiComboTimer: number;                  // 5.0s decay timer
  reiComboMilestones: number;             // bitmask: 1=15combo, 2=20combo, 4=30combo (once per streak)
  reiComboGainCd: number;                 // prevents multi-hit/DoT spam inflating combo
  reiComboLastAttackId: string;           // prevents same multi-hit attack inflating combo
  reiChargeBonusReady: boolean;           // +25% next charge attack dmg from 20 combo
  reiActionComboStep: number;             // 0, 1, 2 for ACTION 3-hit sword combo
  reiActionComboResetTimer: number;
  reiActionDashTimer: number;             // ACTION COMBO special rush
  reiActionDashDirX: number;
  reiActionDashDirZ: number;
  reiActionDashHitsLeft: number;
  reiActionDashHitTimer: number;
  reiShieldHp: number;                    // non-stacking shield from RPG PROTECT MAGIC or SHIELD item
  reiShieldTimer: number;
  reiPuzzleColorIdx: number;              // 0..3 cycling red/blue/yellow/green
  reiPuzzleUiOpen: boolean;               // compact mini puzzle swap UI open
  reiPuzzleBoard: ReiPuzzleColor[];       // 6-tile mini puzzle bar
  reiRhythmLastRating: ReiRhythmRating | '';
  reiRhythmRatingTimer: number;
  reiRhythmBurstLeft: number;             // remaining beats in RHYTHM BURST (up to 3)
  reiRhythmBurstWindow: number;           // time window to input next beat
  reiRhythmBurstHits: number;             // successful hits in current RHYTHM BURST
  reiGroundPoundTimer: number;            // >0 while leaping/slamming with PLATFORMER GROUND POUND
  reiGroundPoundEnhanced: boolean;        // boosted by PLATFORMER WORLD or PUZZLE CHAIN
  reiInventory: ReiInventoryItemKind[];   // max 3 slots
  reiSelectedItemSlot: number;            // 0..2
  reiItemBoxTimer: number;                // 15s periodic item box timer
  reiSpeedItemTimer: number;              // 6s +25% speed from SPEED BOOTS (non-stacking)
  reiPowerItemTimer: number;              // 6s +20% atk from POWER UP (non-stacking)
  reiS1HoldTimer: number;                 // tracks S1 hold (>=0.5s opens App Launcher)
  reiWasS1Held: boolean;
  reiS1LongTriggered: boolean;
  reiS2HoldTimer: number;                 // tracks S2 hold (>=0.5s toggles Inventory)
  reiWasS2Held: boolean;
  reiS2LongTriggered: boolean;
  reiAppMenuOpen: boolean;                // non-blocking Smartphone Game App Launcher
  reiInvMenuOpen: boolean;                // non-blocking Smartphone Inventory Drawer
  reiGameWorldApp: ReiGameApp | null;     // locked app for active GAME WORLD 2.0
  reiGameWorldTimer: number;              // remaining 10s GAME WORLD 2.0 duration
  reiActionWorldFollowCd: number;         // >=0.8s CD for ACTION WORLD sword follow-up
  reiPuzzleJumpBoostTimer: number;        // PUZZLE+PLATFORMER chain jump boost
  patchPoints: number; patchScanTimes: Record<string, number>; patchNerf: number; patchGuard: number; dustGauge: number; mtSkillHold: number; mtUltHold: number; mtCombo: number; mtComboTimer: number; mtLastTrap: string;
  bugGauge: number; bugDup: number; bugAnchorX: number; bugAnchorZ: number; bugAnchorTimer: number; bugUltTimer: number; bugUltTick: number; bugUltCount: number; bugUltX: number; bugUltZ: number; bugUltSerial: number; bugUltHits: Record<string, number>;
  voltEnergy: number;
  voltHold: number;
  voltOverdrive: number;
  voltLock: number;
  voltCombo: number;
  voltLinks: string[];
  voltLinkTime: number;
  voltLinkTick: number;
  reiBattery: number;                     // 0..100% smartphone battery gauge
  reiRivalBanterDone: boolean;

  // LIGHTBEARER-specific state (小さな太陽 / 大きな黄色い電球 / 光を届ける / 世界の案内人 / ONE CHOICE / THE LAST SUN)
  lbGuardCooldown: number;                // light guard internal cooldown
  lbLanternHp: number;                    // 0..60 independent lantern durability
  lbLanternMaxHp: number;                 // 60
  lbLuminance: number;                    // 0..100% light charge (+3%/s, +6%/s in THE LAST SUN)
  lbLanternBroken: boolean;               // true when durability hit 0
  lbLanternRestoreTimer: number;          // 0..10s restoration countdown when broken
  lbLanternDeployed: boolean;             // true when deployed on ground via Skill 1
  lbLanternX: number;                     // world X of deployed/recalling lantern
  lbLanternZ: number;                     // world Z of deployed/recalling lantern
  lbLanternDeployTimer: number;           // remaining deploy duration (max 12s)
  lbLanternRecalling: boolean;            // smoothly gliding back to hand
  lbLanternRecallStartX: number;
  lbLanternRecallStartZ: number;
  lbLanternRecallProgress: number;        // 0..1
  lbLanternAuraHealGiven: Record<string, number>; // per-ally heal cap (max 24)
  lbLanternAuraTickTimer: number;         // 1s tick interval for aura heal/damage
  lbUltChoiceOpen: boolean;               // non-blocking 2-choice prompt active
  lbUltChoiceTimer: number;               // auto-close countdown (refunds CD if cancelled/expired)
  lbUltSaveWorldTelegraph: number;        // 0.8s telegraph before SAVE THE WORLD burst
  lbUltSaveWorldLuminance: number;        // luminance snapshot when SAVE THE WORLD confirmed
  lbUltReturnHomeDoorTimer: number;       // brief glowing door VFX timer
  lbUltReturnHomeDoorX: number;
  lbUltReturnHomeDoorZ: number;
  lbReleasePulseTimer: number;            // periodic shockwave timer during THE LAST SUN
  lbInLastSun: boolean;                   // true while THE LAST SUN is active
  lbIdleTimer: number;                    // tracks standing still for snack motion & meta idle line
  lbMetaQuoteCd: number;                  // cooldown preventing consecutive meta dialogue spam
  lbLowHpQuoted: boolean;                 // ensures low-HP meta line fires once per life
  lbShardsCollected: number;              // shards collected during current restoration
  lbAstraGuidanceMsg: string;             // short Astra guidance message for HUD
  lbAstraGuidanceTimer: number;
  lbTrailBuffTimer: number;               // +30% speed while on or briefly after Guiding Voice trail

  // General Special Resonance active buff timers (capped, non-stacking)
  resonanceKind: SpecialResonanceKind | null;
  resonanceBuffTimer: number;
  resonanceProcCd: number;
  resonanceProcsLeft: number;

  // Per-character Hit-Stop & input buffering
  hitStopTimer: number;
  lastHitStopAttackId: string;
  recentHitAttackIds: Map<string, number>; // attackId -> timestamp to guarantee no duplicate multi-hit damage
  bufferedDash: boolean;
  bufferedSkill1: boolean;
  bufferedSkill2: boolean;
  bufferedUlt: boolean;
  bufferedParry: boolean;
  bufferedRelease: boolean;
  bufferedSwitchSlot: number;

  // Status effects & anti-lock immunities
  invulnTimer: number;
  stunTimer: number;
  stunImmunityTimer: number;           // prevents permanent stun-lock
  positionControlImmunityTimer: number; // prevents CLICK permanent drag/select lock
  // Unified smooth pull (forced displacement) state
  pullTimer: number;                   // remaining duration of active smooth pull (0 = none)
  pullDuration: number;                // total duration of current smooth pull
  pullStartX: number;                  // world X when smooth pull began
  pullStartZ: number;                  // world Z when smooth pull began
  pullGoalX: number;                   // destination X for smooth pull
  pullGoalZ: number;                   // destination Z for smooth pull
  pullLastT: number;                   // previous eased progress [0..1] for delta stepping
  // Smooth velocity-based knockback state (glides & decelerates cleanly without fighting walk accel)
  kbVx: number;
  kbVz: number;
  kbRecentHits: number;                // diminishing returns counter for rapid knockbacks
  kbDiminishTimer: number;             // decays kbRecentHits
  slowTimer: number;
  slowFactor: number;       // 0.55 default, 0.70 for 30% slow, etc.
  speedBuffTimer: number;
  imaginationNullTimer: number; // imagination nullification interference
  parryTimer: number;       // Umbrella skill 1 longer-duration reflect shield
  rideTimer: number;        // Railway skill 2 train ride
  rideDirX: number;
  rideDirZ: number;

  // Regen lockout
  combatLockTimer: number;  // blocks HP regen after dealing/taking damage
  attackingFlag: boolean;   // slows imagination regen

  // KO / Respawn
  alive: boolean;
  respawnTimer: number;
  kos: number;
  soulSelection: number[];
  soulProcTimer: number;
  escapeTimer: number;
  escapePenalties: number;
  escapeDamage: number;
  escapeDamageTimer: number;
  escapeContactTimer:number;
  escapeLastX:number;
  escapeLastZ:number;
  deaths: number;
  damageDealt: number;
  lastHitBy: string | null;
  lastHitTimer: number;

  // Visual / personality accents
  coatColor: number;
  accentColor: number;
  flashTimer: number;
  autoAimTargetDist: number | null;
}

export interface ProjectileEntity {
  id: string;
  attackId: string;
  ownerId: string;
  weaponId: WeaponId;
  kind: 'digital' | 'digital_burst' | 'ink' | 'water_wave' | 'train_mini' | 'train_express' | 'car' | 'giant_train' | 'unknown_beam' | 'null_shot' | 'prism_beam' | 'click_dart' | 'click_heavy' | 'code_shot' | 'code_pierce' | 'code_mini' | 'cut_ground' | 'cut_rock' | 'like_homing' | 'comment_pierce' | 'cat_feint' | 'cat_claw_wave' | 'music_note' | 'const_turret_shot' | 'bowling_ball' | 'bowling_curve' | 'bowling_giant' | 'bowling_pin_fly' | 'aqua_shot' | 'aqua_burst' | 'aqua_shark' | 'aqua_whale' | 'crusher_drill' | 'crusher_stop_plug' | 'crusher_demo_arm' | 'chem_flask' | 'chem_heavy' | 'mousetrap_snap' | 'mousetrap_heavy' | 'switch_bolt' | 'switch_pulse' | 'switch_laser' | 'slime_grab' | 'card_blank' | 'card_proto' | 'card_custom' | 'duel_bolt' | 'duel_sacrifice' | 'duel_monster_shot' | 'drink_shot' | 'drink_blast' | 'soda_rocket_giant' | 'chalk_slash' | 'ren_signal' | 'ren_arrow' | 'ren_send_mail' | 'rei_slash_wave' | 'rei_laser' | 'rei_magic_bolt' | 'rei_block_shot' | 'rei_plat_shot' | 'rei_note_shot' | 'rei_turret_shot' | 'rei_bomb' | 'light_shot' | 'light_astra_shot' | 'collector_cap' | 'collector_coin' | 'aster_star' | 'aster_charge' | 'aster_orbit' | 'aster_orb' | 'aster_split' | 'aster_blaster';
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  radius: number;
  damage: number;
  knockback: number;
  life: number;
  maxLife: number;
  pierce: boolean;
  reflectable: boolean;
  unparryable: boolean;
  color: number;
  hitIds: Set<string>;
  slowDuration?: number;
  slowFactor?: number;
  bouncesLeft?: number;
  reflectedCloneIds?: Set<string>;
  cracked?: boolean;
  isMimic?: boolean;
  isSplitChild?: boolean;
  noUltCharge?: boolean;
  homing?: boolean;
  maxPierceHits?: number;
  spawnX?: number;
  spawnZ?: number;
  deflectable?: boolean;
  applyOptimalRange?: boolean;
  beatRating?: MusicBeatRating;
  curveAccel?: number;
  pierceDmgDecay?: number;
  perEnemyHitCooldown?: Record<string, number>;
  isBowlerFrameThrow?: boolean;
  isBowlerTurkey?: boolean;
  isBowlerUltBall?: boolean;
  timeFrozenTimer?: number;
  frozenVx?: number;
  frozenVz?: number;
  spinAngle?: number;
  wallBounceable?: boolean;
  maxTravelDist?: number;
  lingerStopped?: boolean;
  isCopiedAttack?: boolean;
  structDmgMult?: number;
  armorPiercePct?: number;
  titanPartDmgMult?: number;
  chemKind?: ChemReagentKind;
  cardElement?: CardElementKind;
  cardEffect?: CardEffectKind;
  cardSecondaryEffect?: CardEffectKind;
  drinkA?: DrinkKind;
  drinkB?: DrinkKind | null;
  drinkSecondaryColor?: number;
  renTargetId?: string;
  renIsHeal?: boolean;
  renIgnoreWalls?: boolean;
  reiPuzzleColor?: ReiPuzzleColor;
  reiRhythmRating?: ReiRhythmRating;
  reiSubProc?: boolean;
  reiStormBatchId?: string;
  reiDamageCap?: number;
  bugPrimary?: boolean; bugCharged?: boolean; bugEcho?: boolean;
}

export interface WallEntity {
  id: string;
  ownerId: string;
  x: number;
  z: number;
  angle: number;
  width: number;
  depth: number;
  hp: number;
  maxHp: number;
  life: number;
  maxLife: number;
  color: number;
  isDesktopWindow?: boolean;
  isPastedObject?: boolean;
  desktopAppKind?: ClickDesktopAppKind;
  portalPairId?: string;
  appTickTimer?: number;
  machineStopTimer?: number;
  isMovingPlatform?: boolean;
  isConstBlock?: boolean;
  isChalkWall?: boolean;
  isChalkDestroyWall?: boolean;
  createdAt?: number;
  structBonusPct?: number;
  moveBaseX?: number;
  moveBaseZ?: number;
  moveAxisX?: number;
  moveAxisZ?: number;
  moveRange?: number;
  movePhase?: number;
  sourceZoneId?: string;
}

export interface SummonEntity {
  fourSchool?:number; fourDelay?:number;
  id: string;
  ownerId: string;
  kind: 'paint_creature' | 'unknown_soul' | 'mirror_clone' | 'prog_cpu' | 'cattia_giant_cat' | 'anim_afterimage' | 'const_turret' | 'bowling_pin' | 'aquarium_fish' | 'aquarium_jellyfish' | 'aquarium_octopus' | 'aquarium_ray' | 'mousetrap_decoy' | 'duel_monster' | 'duel_legend' | 'rei_turret';
  x: number;
  z: number;
  vx: number;
  vz: number;
  facingX: number;
  facingZ: number;
  radius: number;
  hp: number;
  maxHp: number;
  life: number;
  maxLife: number;
  color: number;
  attackCooldown: number;
  telegraphTimer: number;
  paintAttacksLeft?: number;
  machineStopTimer?: number;
  isUltClone?: boolean;
  mimicQueue?: Array<{ delay: number; dirX: number; dirZ: number; damage: number }>;
  sourceZoneId?: string;
  isGoldenCpu?: boolean;
  dashesLeft?: number;
  dashTargetId?: string;
  dashCooldowns?: Record<string, number>;
  dashDirX?: number;
  dashDirZ?: number;
  dashActiveTimer?: number;
  // ANIMATION afterimage replay data (only normal attack, 3 replays at 35% dmg, never spawns clones)
  replayCountLeft?: number;
  replayDmg?: number;
  replayRange?: number;
  replayStep?: number;
  // BOWLER pin & CHRONOS time-stop data
  pinIndex?: number;
  timeFrozenTimer?: number;
  // AQUARIUM summons data
  spawnX?: number;
  spawnZ?: number;
  rayBlocksLeft?: number;
  isReleaseSummon?: boolean;
  // DUELIST monster summon data
  duelCardKind?: DuelistCardKind;
  duelFusionKind?: DuelistFusionKind;
  duelLegendKind?: DuelistLegendKind;
  duelEvolved?: boolean;
  duelMimicRevealed?: boolean;
  trapLinked?: boolean;
}

export interface ItemBoxEntity {
  id: string;
  ownerId: string;
  x: number;
  z: number;
  radius: number;
  effect: 'heal' | 'speed' | 'bomb';
  life: number;
  maxLife: number;
  sourceZoneId?: string;
}

export interface JumpPadEntity {
  id: string;
  ownerId: string;
  x: number;
  z: number;
  radius: number;
  life: number;
  maxLife: number;
  sourceZoneId?: string;
  isConstJumpPad?: boolean;
  isReiJumpPad?: boolean;
  ownerTeam?: number;
}

export interface TrackEntity {
  id: string;
  ownerId: string;
  x: number;
  z: number;
  dirX: number;
  dirZ: number;
  length: number;
  width: number;
  life: number;
  maxLife: number;
}

export interface ZoneEntity {
  fourMusicDamage?:number; fourMusicUlt?:boolean;
  id: string;
  ownerId: string;
  kind: 'game_world' | 'rain_storm' | 'stop_field' | 'intersection' | 'paint_world' | 'paint_puddle' | 'road_line' | 'dream_leak' | 'click_strike' | 'click_select' | 'click_error_exe' | 'click_task_telegraph' | 'desktop_world' | 'bug_space' | 'prog_game_world' | 'prog_fall_telegraph' | 'prog_minigame_aoe' | 'editor_cut_zone' | 'editor_studio' | 'editor_dropped_glasses' | 'cattia_purr_zone' | 'cattia_second_cat' | 'anim_world' | 'anim_sfx_word' | 'music_climax_ring' | 'music_stage' | 'const_shelter' | 'bowler_my_lane' | 'bowler_ult_lane' | 'chronos_time_stop' | 'chronos_clock_break' | 'chronos_time_dominion' | 'chronos_midnight_bell' | 'aquarium_stream' | 'aquarium_sky' | 'aquarium_whale_telegraph' | 'crusher_factory' | 'crusher_disassemble' | 'crusher_ult_telegraph' | 'chem_trace' | 'chem_reaction' | 'chem_lab' | 'mousetrap_snare' | 'mousetrap_house' | 'mousetrap_pitfall' | 'mousetrap_spring' | 'mousetrap_bomb_box' | 'mousetrap_fake_heal' | 'switch_device' | 'switch_big_button' | 'switch_lab' | 'slime_trap' | 'slime_predation' | 'slime_pool' | 'card_trap' | 'card_delay_aoe' | 'card_studio' | 'duel_field' | 'strider_road' | 'drink_factory' | 'chalk_line' | 'chalk_circle' | 'chalk_triangle' | 'chalk_arrow' | 'chalk_star' | 'chalk_cross' | 'chalk_blackboard_world' | 'chalk_dust_cloud' | 'chalk_spike_prison' | 'chalk_blast_guide' | 'chalk_siege_blast' | 'chalk_destroy_wall_aura' | 'ren_connected_world' | 'rei_puzzle_block' | 'rei_area_magic' | 'rei_block_drop' | 'rei_rhythm_wave' | 'rei_rpg_heal' | 'rei_speed_pad' | 'lb_light_aura' | 'lb_guiding_trail' | 'lb_guiding_star' | 'lb_light_shard' | 'lb_save_world_telegraph' | 'lb_home_door' | 'lb_last_sun' | 'bug_warning' | 'bug_echo' | 'bug_anchor' | 'mousetrap_suction' | 'mousetrap_wire' | 'mousetrap_dummy' | 'broom_tornado' | 'patch_scan' | 'mt_warning' | 'aster_seed' | 'aster_link' | 'aster_ult_line' | 'aster_final' | 'aster_lightning' | 'aster_blaster_wave' | 'aster_beam' | 'aster_slicer';
  asterAttackId?:string; asterDamage?:number; asterWidth?:number;
  lbTrailPoints?: Array<{ x: number; z: number }>;
  lbPathProgress?: number;
  lbPathTotalLen?: number;
  lbPathWidth?: number;
  lbHeadX?: number;
  lbHeadZ?: number;
  lbPathHitIds?: Record<string, boolean>;
  lbLanternTriggered?: boolean;
  lbExploded?: boolean;
  lbEnhanced?: boolean;
  lbStarsSpawned?: number;
  lbStarThresholds?: number[];
  lbRevealedTimer?: number;
  lbRevealedBy?: string;
  reiApp?: ReiGameApp;
  reiPuzzleColor?: ReiPuzzleColor;
  reiMagicEnhanced?: boolean;
  reiHealGiven?: Record<string, number>;
  reiBurstDamage?: number;
  reiSubProc?: boolean;
  reiHitCooldowns?: Record<string, number>;
  chalkPoints?: Array<{ x: number; z: number }>;
  chalkHp?: number;
  chalkMaxHp?: number;
  chalkDamageScale?: number;
  chalkHitCooldowns?: Record<string, number>;
  chalkTriggered?: boolean;
  chalkCompositeKind?: ChalkCompositeKind;
  chalkPulseCount?: number;
  chalkTargetX?: number;
  chalkTargetZ?: number;
  chalkEnhanced?: boolean;
  chemKind?: ChemReagentKind;
  trapArmedTimer?: number;
  trapLinked?: boolean;
  switchDeviceKind?: SwitchDeviceKind;
  switchNodeNum?: number;
  switchLinked?: boolean;
  switchTargets?: string[];
  switchGate?: SwitchLogicGate;
  switchDelayPending?: number;
  switchDelayPower?: number;
  switchSensorActive?: boolean;
  switchTimerAccum?: number;
  switchRetriggerCd?: number;
  slimeEnhanced?: boolean;
  chemLevel?: number;
  cardDef?: CraftedCardDef;
  x: number;
  z: number;
  dirX: number;
  dirZ: number;
  radius: number;
  width?: number;
  depth?: number;
  life: number;
  maxLife: number;
  tickTimer: number;
  phase: number;
  color: number;
  sourceZoneId?: string;
  chaosMode?: ProgBalanceMode;
  enhancedV2?: boolean;
  resonanceActive?: boolean;
  resonanceEditorId?: string;
  resLikes?: number;
  resComments?: number;
  resGimmickSpeedMult?: number;
  resEditTimer?: number;
  originX?: number;
  originZ?: number;
  applyOptimalRange?: boolean;
  sfxText?: string;
  telegraphTimer?: number;
  hourAngle?: number;
  minuteAngle?: number;
  secondAngle?: number;
  handHitCooldowns?: Record<string, number>;
  laneIndex?: number;
  timeStopTriggered?: boolean;
  taskOption?: ClickTaskOption;
}

export interface SlashEffectEvent {
  x: number;
  z: number;
  angle: number;
  radius: number;
  arc: number;
  color: number;
  weaponId: WeaponId;
  isHeavy: boolean;
}

export interface StaticObstacle {
  id: string;
  kind: 'building' | 'pillar' | 'vending' | 'planter' | 'traffic_pole' | 'lantern_post' | 'cottage' | 'glow_flora';
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: number;
  accentColor?: number;
}

export interface GameSettings {
  qualityPreset: QualityPreset;
  fps30Mode: boolean;
  highQuality: boolean;
  difficulty: CpuDifficulty;
  bgmVolume: number;   // 0..1
  sfxVolume: number;   // 0..1
  muted: boolean;
  touchMode: 'auto' | 'on' | 'off';
  pcAutoAim: boolean;
}

export interface SaveData {
  schemaVersion: number;
  selectedCharacter: CharacterId;
  soulLoadouts: Partial<Record<CharacterId, number[]>>;
  mastery: import('./data/mastery').MasteryProfile;
  onlineMastery: import('./data/mastery').MasteryProfile;
  onlineMasteryToken: string;
  selectedMap: MapId;
  loadout?: [WeaponId, WeaponId, WeaponId];
  mode: GameMode;
  settings: GameSettings;
  records: {
    matchesPlayed: number;
    wins: number;
    totalKOs: number;
    bestKOs: number;
  };
  savedCards: CraftedCardDef[];
  duelistDecks: SavedDuelistDeck[];
  activeDuelistDeckId: string;
  chalkNotebook: ChalkNotebookEntry[];
  littleLight: LittleLightEventProgress;
}

export interface KillFeedEntry {
  id: number;
  killerName: string;
  victimName: string;
  weaponName: string;
  color: string;
  time: number;
}

export interface SoulQuoteEvent {
  fighterId: string;
  dreamerName: string;
  dreamerLine: string;
  soulName: string;
  soulLine: string;
  text: string;
  color: string;
}

export interface CutInEvent {
  fighterName: string;
  soulName: string;
  ultName: string;
  weaponName: string;
  color: string;
  isPlayer: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    mode: GameMode;
    mapId: MapId;
    score: number;
    lives: number;
    timeRemaining: number;
    qualityPreset: QualityPreset;
    autoAimEnabled: boolean;
    player: {
      characterId: CharacterId;
      x: number;
      y: number;
      z: number;
      hp: number;
      maxHp: number;
      imagination: number;
      ultGauge: number;
      weaponId: WeaponId;
      imaginationReleased: boolean;
      releaseTimer: number;
      releaseCooldown: number;
      universalParryTimer: number;
      universalParryCooldown: number;
      attackCooldown: number;
      normalFatigueMult: number;
      deflectCooldown: number;
      passiveActive: boolean;
      hitStopTimer: number;
      unknownState: UnknownPassiveState;
      unknownSeparatedTimer: number;
      unknownPossessedTimer: number;
      skill1Cooldown: number;
      skill2Cooldown: number;
      ultCooldown: number;
      skill1Active: boolean;
      skill2Active: boolean;
      ultActive: boolean;
      unknownSoulHp: number | null;
      nullForm: NullForm;
      clickMenuTimer: number;
      clickTaskTimer: number;
      clickClipboardCount: number;
      progChaos: number;
      progMode: ProgBalanceMode;
      progOptimizeTimer: number;
      editorLikes: number;
      editorComments: number;
      editorPitchMult: number;
      editorGlassesLost: boolean;
      editorInStudio: boolean;
      animFrameTier: AnimFrameTier;
      animOverdriveTimer: number;
      musicBpm: MusicBpm;
      musicLastRating: string;
      musicClimaxTimer: number;
      constBlockCount: number;
      constMenuTimer: number;
      constTitanTimer: number;
      constTitanHp: number;
      bowlerPinsStanding: number;
      bowlerFrameThrow: number;
      bowlerStrikeStreak: number;
      bowlerNextBonus: BowlerBonusKind;
      bowlerUltScore: number;
      bowlerInMyLane: boolean;
      bowlerCurveSpin: number;
      chronosHandStep: ChronosHandKind;
      chronosClockHours: number;
      chronosTimeStopTimer: number;
      chronosInTimeDominion: boolean;
      cattiaBondGauge: number;
      cattiaFeintRecastTimer: number;
      cattiaComboStep: number;
  aquariumFishStacks: number;
      aquariumCreature: AquariumCreatureKind;
      crusherAnalysisPct: number;
      crusherInFactory: boolean;
      constTitanBrokenParts: number;
      chemFormula: ChemReagentKind[];
      chemMenuTimer: number;
      chemInLab: boolean;
      drinkerActiveDrink: DrinkKind;
      drinkerActiveMix: [DrinkKind, DrinkKind] | null;
      drinkerStock: number;
      drinkerMaxStock: number;
      drinkerRefillTimer: number;
      drinkerBuffLabel: string;
      drinkerBuffTimer: number;
      drinkerRocketTimer: number;
      drinkerInFactory: boolean;
      chalkAmount: number;
      chalkDrawMode: ChalkDrawMode;
      chalkActiveSlot: number;
      chalkStealthActive: boolean;
      chalkInBlackboardWorld: boolean;
      chalkUltOpenTimer: number;
      renAddressBookCount: number;
      renSelectedTargetId: string | null;
      renConnectionTargetId: string | null;
      renConnectionTimer: number;
      renGroupCallCount: number;
      renGroupCallTimer: number;
      renInConnectedWorld: boolean;
      reiActiveApp: ReiGameApp;
      reiSubApp: ReiGameApp | null;
      reiComboCount: number;
      reiComboTimer: number;
      reiInventory: ReiInventoryItemKind[];
      reiShieldHp: number;
      reiGameWorldApp: ReiGameApp | null;
      reiGameWorldTimer: number;
      reiAppMenuOpen: boolean;
      reiInvMenuOpen: boolean;
      reiPuzzleUiOpen: boolean;
      reiRhythmLastRating: string;
      reiBattery: number;
      lbLanternHp: number;
      lbLanternMaxHp: number;
      lbLuminance: number;
      lbLanternBroken: boolean;
      lbLanternRestoreTimer: number;
      lbLanternDeployed: boolean;
      lbUltChoiceOpen: boolean;
      lbInLastSun: boolean;
      lbShardsCollected: number;
      team: number;
      resonanceGauge: number;
      resonanceActive: boolean;
      resonanceKind: SpecialResonanceKind | null;
      resonanceLikes: number;
      resonanceComments: number;
      resonanceGimmickSpeed: number;
      kos: number;
      deaths: number;
      alive: boolean;
    };
    fighterCount: number;
    activeProjectiles: number;
    activeZones: number;
    sandbox: SandboxSettings;
    cpus: Array<{
      id: string;
      name: string;
      characterId: CharacterId;
      cpuBehavior: CpuBehavior;
      x: number;
      z: number;
      hp: number;
      alive: boolean;
    }>;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMatch(mode?: GameMode): void;
  selectCharacter(charId: CharacterId): void;
  selectMap?(mapId: MapId): void;
  selectWeapon(slot: number): void;
  setTouchMode?(mode: 'auto' | 'on' | 'off'): void;
  setAutoAim?(enabled: boolean): void;
  setQualityPreset?(preset: QualityPreset): void;
  toggleRelease?(): void;
  triggerParry?(): void;
  spawnSandboxCpu?(behavior: CpuBehavior, charId?: CharacterId | 'random'): boolean;
  removeSandboxCpu?(id: string): boolean;
  clearSandboxCpus?(): void;
  setSandboxSettings?(partial: Partial<SandboxSettings>): void;
  fillSandboxUlt?(): void;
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
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls(controls: unknown): void;
      };
    };
  }
}
