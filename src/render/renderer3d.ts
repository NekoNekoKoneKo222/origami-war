import {SOUL_MODES,soulverseProfile} from '../data/soulverseRoster';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { BattleSimulation } from '../sim/simulation';
import {
  AimPreviewState,
  CharacterId,
  FighterState,
  GameSettings,
  MapId,
  SlashEffectEvent,
  SummonEntity,
  WeaponId,
  ZoneEntity,
} from '../types';
import { WEAPONS } from '../data/weapons';
import { CHARACTERS } from '../data/characters';
import { ARENA_HALF_SIZE, CITY_CROSSING_OBSTACLES, GLOWING_VALLEY_OBSTACLES, MAP_DEFINITIONS, EXTRA_MAP_THEMES } from '../data/mapCityCrossing';
import { AssetTextureBank, SoulMood } from './assetTextures';
import { PredictiveAimReticle } from './aimReticle';
import { enemyDirectionMarker } from './enemyDirection';

interface FighterRig {
  pelvis: THREE.Object3D | null;
  torso: THREE.Object3D | null;
  head: THREE.Object3D | null;
  armL: THREE.Object3D | null;
  armR: THREE.Object3D | null;
  legL: THREE.Object3D | null;
  legR: THREE.Object3D | null;
}

interface FighterVisual {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  rig: FighterRig;
  weaponPivot: THREE.Group;
  weaponMeshes: Partial<Record<WeaponId, THREE.Object3D>>;
  weaponReleaseGroups: Partial<Record<WeaponId, THREE.Object3D>>;
  weaponSoulHalo: THREE.Mesh;
  soulOrb: THREE.Group;
  soulBody: THREE.Mesh;
  soulAura: THREE.Mesh;
  soulFace: THREE.Sprite;
  soulMood: SoulMood;
  soulAccessories: Partial<Record<WeaponId, THREE.Group>>;
  parryShield: THREE.Mesh;
  universalParryShield: THREE.Mesh;
  releaseAuraGroups: Partial<Record<WeaponId, THREE.Group>>;
  stunRing: THREE.Mesh;
  chargeRing: THREE.Mesh;
  paintMarkRing: THREE.Mesh;
  rideTrain: THREE.Object3D;
  hpBarBg: THREE.Mesh;
  hpBarFill: THREE.Mesh;
  aimArrow: THREE.Mesh | null;
  activeWeaponId: WeaponId;
  koTimer: number;
  soulShiftRing?: THREE.Mesh;
  lastDashTrail: number;
  unknownLeakTimer: number;
  animTime: number;
  // Special character dynamic visuals
  unknownCannon?: THREE.Group;
  unknownEyeMats?: THREE.MeshBasicMaterial[];
  unknownGiantFists?: THREE.Mesh[];
  nullBlade?: THREE.Group;
  nullFist?: THREE.Group;
  nullShield?: THREE.Group;
  nullWings?: THREE.Group;
  clickShield?: THREE.Mesh;
  bugGhosts?: THREE.Group;
  editorSword?: THREE.Group;
  editorFaceGlasses?: THREE.Object3D;
  constTitanGroup?: THREE.Group;
  constTitanShield?: THREE.Mesh;
  musicBeatRing?: THREE.Mesh;
}

interface ShardParticle {
  sprite: THREE.Sprite;
  vx: number;
  vy: number;
  vz: number;
  rotSpeed: number;
  life: number;
  maxLife: number;
  scale: number;
  gravity: number;
}

interface TimedVfx {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
  spinSpeed: number;
  baseOpacity: number;
}

const MAX_PARTICLES = 180;
const MAX_TIMED_VFX = 48;

export class BattleRenderer3D {
  public renderer: THREE.WebGLRenderer;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;

  private tex: AssetTextureBank;
  private highQuality: boolean;
  private qualityPreset: GameSettings['qualityPreset'];
  private readonly touchHardware=/iPad|iPhone|Android/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  private sunLight: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private raycaster = new THREE.Raycaster();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  private loader = new GLTFLoader();
  private fighterTemplate: THREE.Object3D | null = null;
  private weaponTemplates: Partial<Record<WeaponId, THREE.Object3D>> = {};
  private propTemplates: Record<string, THREE.Object3D> = {};

  // Map environment groups so CITY CROSSING & WORLD WITHOUT SUN toggle cleanly
  private cityEnvGroup = new THREE.Group();
  private glowingValleyGroup = new THREE.Group();
  private extraMapGroup = new THREE.Group();
  private activeMapId: MapId = 'city_crossing';
  private deployedLanternVisuals = new Map<string, THREE.Group>();

  // Urban dynamic references so quality toggles can update normal/roughness maps cleanly
  private cityPropGroup = new THREE.Group();
  private roadMat!: THREE.MeshStandardMaterial;
  private sideMat!: THREE.MeshStandardMaterial;
  private buildingMat!: THREE.MeshStandardMaterial;
  private centerEmblem!: THREE.Mesh;

  private fighterVisuals = new Map<string, FighterVisual>();
  private projMeshes = new Map<string, THREE.Object3D>();
  private projectilePool=new Map<string,THREE.Object3D[]>();
  private projectilePoolSize=0;
  private starProjectileTemplates=new Map<string,THREE.Object3D>();
  private sharedResources=new WeakSet<object>();
  private rememberShared(root:THREE.Object3D):void{
    root.traverse(o=>{if(o instanceof THREE.Mesh){this.sharedResources.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])this.sharedResources.add(m);}});
  }
  private releaseOwned(root:THREE.Object3D):void{
    const done=new Set<object>();root.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Line||o instanceof THREE.Points){const g=o.geometry;if(!this.sharedResources.has(g)&&!done.has(g)){done.add(g);g.dispose();}for(const m of Array.isArray(o.material)?o.material:[o.material])if(!this.sharedResources.has(m)&&!done.has(m)){done.add(m);m.dispose();}}});
  }
  private returnProjectile(mesh:THREE.Object3D):void{
    this.scene.remove(mesh);const key=mesh.userData.poolKey as string|undefined;
    if(!key||this.projectilePoolSize>=72){this.releaseOwned(mesh);return;}
    const bucket=this.projectilePool.get(key)??[];
    if(bucket.length>=8){this.releaseOwned(mesh);return;}
    bucket.push(mesh);this.projectilePool.set(key,bucket);this.projectilePoolSize++;
  }
  private borrowProjectile(kind:string,radius:number,color:number,cracked=false):THREE.Object3D{
    const key=kind+'|'+radius+'|'+color+'|'+(cracked?1:0);
    const bucket=this.projectilePool.get(key);const pooled=bucket?.pop();
    if(pooled){this.projectilePoolSize--;if(!bucket!.length)this.projectilePool.delete(key);return pooled;}
    let mesh:THREE.Object3D;
    if(kind.startsWith('aster_')){
      let template=this.starProjectileTemplates.get(key);
      // Capped cache; other rare variants use the normal allocation path.
      if(!template&&this.starProjectileTemplates.size<32){template=this.createProjectileMesh(kind,radius,color,cracked);this.rememberShared(template);this.starProjectileTemplates.set(key,template);}
      mesh=template?template.clone(true):this.createProjectileMesh(kind,radius,color,cracked);
    }else mesh=this.createProjectileMesh(kind,radius,color,cracked);
    mesh.userData.poolKey=key;return mesh;
  }
  private wallMeshes = new Map<string, THREE.Object3D>();
  private summonMeshes = new Map<string, THREE.Group>();
  private boxMeshes = new Map<string, THREE.Group>();
  private padMeshes = new Map<string, THREE.Group>();
  private trackMeshes = new Map<string, THREE.Group>();
  private zoneMeshes = new Map<string, THREE.Group>();
  private circuitWirePool: THREE.Mesh[] = [];
  private circuitWireGeo = new THREE.PlaneGeometry(0.16, 1.0);

  private particles: ShardParticle[] = [];
  private particleCursor = 0;
  private timedVfx: TimedVfx[] = [];
  // Object-pooled STRIDER afterimages & speed streaks (zero per-frame mesh allocation)
  private striderGhostPool: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; life: number; maxLife: number }> = [];
  private striderGhostCursor = 0;
  private striderVfxAccum = 0;

  // Shared geometries & materials for optimization
  private slashPlaneGeo = new THREE.PlaneGeometry(2, 2);
  private shockPlaneGeo = new THREE.PlaneGeometry(2, 2);

  private camTarget = new THREE.Vector3(0, 0, 8);
  private camPos = new THREE.Vector3(0, 22, 18);
  private demoAngle = 0;
  private resizeHandler: () => void;
  private aimReticle: PredictiveAimReticle;

  constructor(canvas: HTMLCanvasElement, settings: GameSettings) {
    this.qualityPreset = settings.qualityPreset ?? (settings.highQuality ? 'high' : 'low');
    this.highQuality = this.qualityPreset === 'high';
    this.tex = new AssetTextureBank();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: this.qualityPreset !== 'low'&&!this.touchHardware,
      powerPreference: 'high-performance',
    });
    const maxDpr = this.qualityPreset === 'low' ? 1.0 : this.qualityPreset === 'medium' ? 1.5 : 2.0;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr,this.touchHardware?1.25:2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.38;
    this.renderer.shadowMap.enabled = this.qualityPreset !== 'low';
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x33476b);
    this.scene.fog = new THREE.FogExp2(0x33476b, this.qualityPreset === 'low' ? 0.0065 : 0.0045);

    const farDist = this.qualityPreset === 'low' ? 95 : this.qualityPreset === 'medium' ? 135 : 165;
    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / Math.max(1, window.innerHeight), 0.5, farDist);
    this.camera.position.copy(this.camPos);

    // Bright, high-readability anime urban lighting: strong sky hemisphere + warm key sun + cool rim + soft front fill
    this.hemiLight = new THREE.HemisphereLight(0xf0f6ff, 0x64748b, 2.35);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffcf0, 2.95);
    this.sunLight.position.set(18, 34, 16);
    this.sunLight.castShadow = this.qualityPreset !== 'low';
    const shadowSize = this.qualityPreset === 'high' ? 1024 : 512;
    this.sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.sunLight.shadow.camera.near = 4;
    this.sunLight.shadow.camera.far = 90;
    const d = 28;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const rim = new THREE.DirectionalLight(0x93c5fd, 1.35);
    rim.position.set(-22, 18, -20);
    this.scene.add(rim);

    const fill = new THREE.DirectionalLight(0xe0f2fe, 0.75);
    fill.position.set(-12, 22, 24);
    this.scene.add(fill);

    this.cityEnvGroup.add(this.cityPropGroup);
    this.scene.add(this.cityEnvGroup);
    this.glowingValleyGroup.visible = false;
    this.scene.add(this.glowingValleyGroup);
    this.scene.add(this.extraMapGroup);
    this.buildCityCrossing();
    this.buildGlowingValley();
    this.initParticlePool();

    this.aimReticle = new PredictiveAimReticle();
    this.scene.add(this.aimReticle.root);

    this.resize();
    this.resizeHandler = () => this.resize();
    window.addEventListener('resize', this.resizeHandler);
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }

  public setMap(mapId: MapId): void {
    if (this.activeMapId === mapId) return;
    this.activeMapId = mapId;
    const isValley = mapId === 'glowing_valley';
    this.cityEnvGroup.visible = mapId === 'city_crossing';
    this.extraMapGroup.visible = !!EXTRA_MAP_THEMES[mapId];
    // Free previous arena geometry and materials before building the next one.
    this.extraMapGroup.traverse(obj => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        for (const mat of Array.isArray(obj.material) ? obj.material : [obj.material]) mat.dispose();
      }
    });
    this.extraMapGroup.clear();
    this.glowingValleyGroup.visible = isValley;
    const theme = EXTRA_MAP_THEMES[mapId];
    if (theme) {
      this.buildExtraMap(mapId);
      this.scene.background = new THREE.Color(theme.sky);
      this.scene.fog = new THREE.FogExp2(theme.sky, 0.005);
      this.hemiLight.color.setHex(0xe5f0ff);
      this.hemiLight.groundColor.setHex(theme.ground);
      this.hemiLight.intensity = 2.3;
      this.sunLight.color.setHex(0xfff2db);
      this.sunLight.intensity = 2.6;
    } else if (isValley) {
      // Quiet starry night valley lighting (kept well-lit so enemies & attack telegraphs remain crystal clear!)
      this.scene.background = new THREE.Color(0x141836);
      this.scene.fog = new THREE.FogExp2(0x1b2048, this.qualityPreset === 'low' ? 0.006 : 0.0042);
      this.hemiLight.color.setHex(0xc7d2fe);
      this.hemiLight.groundColor.setHex(0x3b2e66);
      this.hemiLight.intensity = 2.05;
      this.sunLight.color.setHex(0xffe9a8);
      this.sunLight.intensity = 2.2;
    } else {
      this.scene.background = new THREE.Color(0x33476b);
      this.scene.fog = new THREE.FogExp2(0x33476b, this.qualityPreset === 'low' ? 0.0065 : 0.0045);
      this.hemiLight.color.setHex(0xf0f6ff);
      this.hemiLight.groundColor.setHex(0x64748b);
      this.hemiLight.intensity = 2.35;
      this.sunLight.color.setHex(0xfffcf0);
      this.sunLight.intensity = 2.95;
    }
  }

  private buildExtraMap(mapId: MapId): void {
    const theme = EXTRA_MAP_THEMES[mapId];
    if (!theme) return;
    const group = this.extraMapGroup;
    const box = (x:number,z:number,w:number,d:number,h:number,y:number,col:number,glow=false) => {
      const material = glow ? new THREE.MeshBasicMaterial({color:col}) : new THREE.MeshStandardMaterial({color:col,roughness:0.86});
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
      mesh.position.set(x,y,z); mesh.receiveShadow = !glow; mesh.castShadow = !glow && h>0.3;
      group.add(mesh); return mesh;
    };
    box(0,0,72,72,0.2,-0.12,theme.ground);
    // Ground markings and visible arena edge, with no invisible collision geometry.
    for (const sign of [-1,1]) {
      box(sign*29.7,0,0.16,60,0.025,0.015,theme.accent,true);
      box(0,sign*29.7,60,0.16,0.025,0.015,theme.accent,true);
    }
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.8,4.0,40),new THREE.MeshBasicMaterial({color:theme.accent,side:THREE.DoubleSide,transparent:true,opacity:0.65}));
    ring.rotation.x=-Math.PI/2; ring.position.y=0.03; group.add(ring);
    if (mapId === 'training_grid' || mapId === 'toy_factory' || mapId === 'neon_rooftop') {
      for(let k=-24;k<=24;k+=6) { box(k,0,0.045,58,0.012,0.002,theme.accent,true);box(0,k,58,0.045,0.012,0.002,theme.accent,true); }
    } else if(mapId === 'clockwork_station') {
      for(const x of [-3,3]) box(x,0,0.15,58,0.03,0.014,theme.accent,true);
      for(let z=-27;z<=27;z+=3) box(0,z,6.5,0.28,0.03,0.009,0x9c8a71);
    } else {
      for(const k of [-20,-10,10,20]) {box(k,0,0.10,58,0.012,0.004,theme.accent,true);}
    }
    for(const ob of MAP_DEFINITIONS[mapId].obstacles) {
      box(ob.x,ob.z,ob.w,ob.d,ob.h,ob.h/2,ob.color);
      box(ob.x,ob.z,ob.w*0.94,ob.d*0.94,0.08,ob.h+0.04,ob.accentColor ?? theme.accent,true);
      if(mapId==='library_hall') {
        for(let y=0.6;y<ob.h;y+=0.7) box(ob.x,ob.z,ob.w+0.02,ob.d+0.02,0.07,y,theme.accent);
      } else if(mapId==='toy_factory' || mapId==='neon_rooftop') {
        box(ob.x,ob.z,ob.w+0.02,ob.d+0.02,0.10,Math.min(ob.h*0.6,1.4),theme.accent,true);
      }
    }
  }

  public async loadAssets(): Promise<void> {
    const loadModel = async (path: string, addOutline = false): Promise<THREE.Object3D | null> => {
      try {
        const gltf = await this.loader.loadAsync(path);
        this.tex.applyAnimeCelStyle(gltf.scene, addOutline && this.highQuality, 1.04);
        return gltf.scene;
      } catch {
        return null;
      }
    };

    const [
      fighter,
      phone,
      umbrella,
      stopsign,
      paintbrush,
      railway,
      laptop,
      glasses,
      flipbook,
      headphones,
      blocks,
      bowling,
      pocketwatch,
      toolbox,
      chemkit,
      toymousetrap,
      redbutton,
      slimejar,
      blankcards,
      deckcase,
      kineticsneaker,
      drinkbottle,
      chalk,
      flipphone,
      stellarlantern,
      powerbank,
      glitchcart, usbdrive, broomstick, capcase, starchart,
      vending,
      trafficLight,
      planter,
      utilityPole,
      car,
      trainGiant,
      demoArm,
    ] = await Promise.all([
      loadModel('assets/models/fighter.glb', true),
      loadModel(WEAPONS.phone.modelPath, false),
      loadModel(WEAPONS.umbrella.modelPath, false),
      loadModel(WEAPONS.stopsign.modelPath, false),
      loadModel(WEAPONS.paintbrush.modelPath, false),
      loadModel(WEAPONS.railway.modelPath, false),
      loadModel(WEAPONS.laptop.modelPath, false),
      loadModel(WEAPONS.glasses.modelPath, false),
      loadModel(WEAPONS.flipbook.modelPath, false),
      loadModel(WEAPONS.headphones.modelPath, false),
      loadModel(WEAPONS.blocks.modelPath, false),
      loadModel(WEAPONS.bowling.modelPath, false),
      loadModel(WEAPONS.pocketwatch.modelPath, false),
      loadModel(WEAPONS.toolbox.modelPath, false),
      loadModel(WEAPONS.chemkit.modelPath, false),
      loadModel(WEAPONS.toymousetrap.modelPath, false),
      loadModel(WEAPONS.redbutton.modelPath, false),
      loadModel(WEAPONS.slimejar.modelPath, false),
      loadModel(WEAPONS.blankcards.modelPath, false),
      loadModel(WEAPONS.deckcase.modelPath, false),
      loadModel(WEAPONS.kineticsneaker.modelPath, false),
      loadModel(WEAPONS.drinkbottle.modelPath, false),
      loadModel(WEAPONS.chalk.modelPath, false),
      loadModel(WEAPONS.flipphone.modelPath, false),
      loadModel(WEAPONS.stellarlantern.modelPath, false),
      loadModel(WEAPONS.powerbank.modelPath, false),
      loadModel(WEAPONS.glitchcart.modelPath, false),
      loadModel(WEAPONS.usbdrive.modelPath,false),loadModel(WEAPONS.broomstick.modelPath,false),loadModel(WEAPONS.capcase.modelPath,false),loadModel(WEAPONS.starchart.modelPath,false),
      loadModel('assets/models/prop_vending.glb', false),
      loadModel('assets/models/prop_traffic_light.glb', false),
      loadModel('assets/models/prop_planter.glb', false),
      loadModel('assets/models/prop_utility_pole.glb', false),
      loadModel('assets/models/prop_car.glb', true),
      loadModel('assets/models/prop_train_giant.glb', false),
      loadModel('assets/models/prop_demo_arm.glb', false),
    ]);

    if (fighter) {
      const box = new THREE.Box3().setFromObject(fighter);
      fighter.position.y -= box.min.y;
      this.fighterTemplate = fighter;
    }

    const wMap: Array<[WeaponId, THREE.Object3D | null]> = [
      ['phone', phone],
      ['umbrella', umbrella],
      ['stopsign', stopsign],
      ['paintbrush', paintbrush],
      ['railway', railway],
      ['laptop', laptop],
      ['glasses', glasses],
      ['flipbook', flipbook],
      ['headphones', headphones],
      ['blocks', blocks],
      ['bowling', bowling],
      ['pocketwatch', pocketwatch],
      ['toolbox', toolbox],
      ['chemkit', chemkit],
      ['toymousetrap', toymousetrap],
      ['redbutton', redbutton],
      ['slimejar', slimejar],
      ['blankcards', blankcards],
      ['deckcase', deckcase],
      ['kineticsneaker', kineticsneaker],
      ['drinkbottle', drinkbottle],
      ['chalk', chalk],
      ['flipphone', flipphone],
      ['stellarlantern', stellarlantern],
      ['powerbank', powerbank],
      ['glitchcart', glitchcart], ['usbdrive',usbdrive],['broomstick',broomstick],['capcase',capcase],['starchart',starchart],
    ];
    for (const [id, obj] of wMap) {
      if (obj) this.weaponTemplates[id] = obj;
    }

    if (vending) this.propTemplates.vending = vending;
    if (trafficLight) this.propTemplates.traffic_pole = trafficLight;
    if (planter) this.propTemplates.planter = planter;
    if (utilityPole) this.propTemplates.utility_pole = utilityPole;
    if (car) this.propTemplates.car = car;
    if (trainGiant) this.propTemplates.train_giant = trainGiant;
    if (demoArm) this.propTemplates.demo_arm = demoArm;

    for(const root of [this.fighterTemplate,...Object.values(this.weaponTemplates),...Object.values(this.propTemplates)])if(root)this.rememberShared(root);
    // Populate upgraded GLB urban props into City Crossing
    this.rebuildCityProps();
  }

  public applySettings(settings: GameSettings): void {
    this.qualityPreset = settings.qualityPreset ?? (settings.highQuality ? 'high' : 'low');
    this.highQuality = this.qualityPreset === 'high';
    const isLow = this.qualityPreset === 'low';
    const maxDpr = isLow ? 1.0 : this.qualityPreset === 'medium' ? 1.5 : 2.0;

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr,this.touchHardware?1.25:2)*this.onlineScale);
    this.renderer.shadowMap.enabled = !isLow;
    this.sunLight.castShadow = !isLow;
    const targetShadowSize = this.highQuality ? 1024 : 512;
    if (this.sunLight.shadow.mapSize.width !== targetShadowSize) {
      this.sunLight.shadow.mapSize.set(targetShadowSize, targetShadowSize);
      if (this.sunLight.shadow.map) {
        this.sunLight.shadow.map.dispose();
        this.sunLight.shadow.map = null;
      }
    }

    this.camera.far = isLow ? 95 : this.qualityPreset === 'medium' ? 135 : 165;
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.density = isLow ? 0.0065 : 0.0045;
    }

    // Quality presets only affect rendering (never hitboxes or gameplay fairness)
    if (this.roadMat) {
      this.roadMat.normalMap = this.highQuality ? this.tex.asphaltNormal : null;
      this.roadMat.roughnessMap = this.highQuality ? this.tex.asphaltRoughness : null;
      this.roadMat.needsUpdate = true;
    }
    if (this.sideMat) {
      this.sideMat.normalMap = this.highQuality ? this.tex.sidewalkNormal : null;
      this.sideMat.roughnessMap = this.highQuality ? this.tex.sidewalkRoughness : null;
      this.sideMat.needsUpdate = true;
    }
    if (this.buildingMat) {
      this.buildingMat.normalMap = this.highQuality ? this.tex.buildingNormal : null;
      this.buildingMat.roughnessMap = this.highQuality ? this.tex.buildingRoughness : null;
      this.buildingMat.needsUpdate = true;
    }

    this.resize();
  }

  private onlineScale=1;
  public setOnlineScale(scale:number): void {
    const next=Math.max(.5,Math.min(1,scale));
    if(Math.abs(next-this.onlineScale)<.001)return;
    this.onlineScale=next;
    const maxDpr=this.qualityPreset==='low'?1:this.qualityPreset==='medium'?1.5:2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,maxDpr,this.touchHardware?1.25:2)*this.onlineScale);
    this.resize();
  }
  public resize(): void {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  public raycastGround(ndcX: number, ndcY: number): { x: number; z: number } | null {
    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);
    const pt = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.groundPlane, pt)) {
      return { x: pt.x, z: pt.z };
    }
    return null;
  }

  public resetVisuals(): void {
    for (const v of this.fighterVisuals.values()) {this.scene.remove(v.root);this.releaseOwned(v.root);}
    this.fighterVisuals.clear();
    for (const m of this.projMeshes.values()) this.returnProjectile(m);
    this.projMeshes.clear();
    for (const m of this.wallMeshes.values()) {this.scene.remove(m);this.releaseOwned(m);}
    this.wallMeshes.clear();
    for (const m of this.summonMeshes.values()) {this.scene.remove(m);this.releaseOwned(m);}
    this.summonMeshes.clear();
    for (const m of this.boxMeshes.values()) {this.scene.remove(m);this.releaseOwned(m);}
    this.boxMeshes.clear();
    for (const m of this.padMeshes.values()) {this.scene.remove(m);this.releaseOwned(m);}
    this.padMeshes.clear();
    for (const m of this.trackMeshes.values()) {this.scene.remove(m);this.releaseOwned(m);}
    this.trackMeshes.clear();
    for (const m of this.zoneMeshes.values()) {this.scene.remove(m);this.releaseOwned(m);}
    this.zoneMeshes.clear();
    for (const p of this.particles) p.sprite.visible = false;
    for(const v of this.timedVfx){this.scene.remove(v.mesh);(v.mesh.material as THREE.Material).dispose();}
    this.timedVfx.length=0;
    for(const m of this.deployedLanternVisuals.values()){this.scene.remove(m);this.releaseOwned(m);}this.deployedLanternVisuals.clear();
  }

  /**
   * Spawn weapon-themed Fantasy Shards (空想の破片) + impact shockwaves/cracks.
   */
  public spawnBurst(
    x: number,
    y: number,
    z: number,
    color: number,
    count: number,
    speed = 8,
    weaponId?: WeaponId,
    tier: 'light' | 'heavy' | 'ult' = 'light'
  ): void {
    const budget = this.highQuality ? count : Math.max(1, Math.ceil(count * (this.qualityPreset==='low'?.35:.6)));
    const maxPool = this.highQuality ? MAX_PARTICLES : this.qualityPreset==='low'?64:100;

    for (let i = 0; i < budget; i++) {
      const p = this.particles[this.particleCursor % maxPool];
      this.particleCursor = (this.particleCursor + 1) % maxPool;
      p.sprite.visible = true;
      p.sprite.position.set(x, y, z);

      // Select weapon-themed Fantasy Shard or spark texture
      let mapTex = this.tex.vfxSpark;
      let tint = color;
      if (weaponId) {
        if (weaponId === 'laptop') {
          mapTex = this.tex.vfxDigitalNoise;
          tint = i % 2 === 0 ? 0xa3e635 : 0x38bdf8;
        } else if (i % 3 !== 0) {
          mapTex = this.tex.shardByWeapon[weaponId];
          tint = 0xffffff; // preserve full-color shard art
        } else if (weaponId === 'umbrella') {
          mapTex = this.tex.vfxWaterDrop;
          tint = 0xbae6fd;
        } else if (weaponId === 'paintbrush') {
          mapTex = this.tex.vfxInkSplash;
          const palette = [0xf43f5e, 0xfbbf24, 0x34d399, 0x38bdf8, 0xc084fc];
          tint = palette[i % palette.length];
        } else if (weaponId === 'phone') {
          mapTex = this.tex.vfxDigitalNoise;
          tint = i % 2 === 0 ? 0x38bdf8 : 0xa3e635;
        }
      }

      const smat = p.sprite.material as THREE.SpriteMaterial;
      smat.map = mapTex;
      smat.color.setHex(tint);
      smat.opacity = 1.0;

      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      p.vx = Math.cos(ang) * spd;
      p.vy = (tier === 'ult' ? 4.5 : 2.6) + Math.random() * 5.2;
      p.vz = Math.sin(ang) * spd;
      p.rotSpeed = (Math.random() - 0.5) * 9;
      p.maxLife = (tier === 'ult' ? 0.55 : tier === 'heavy' ? 0.42 : 0.30) + Math.random() * 0.22;
      p.life = p.maxLife;
      p.gravity = weaponId === 'umbrella' ? 14 : 18;
      p.scale = (tier === 'ult' ? 0.85 : tier === 'heavy' ? 0.62 : 0.44) + Math.random() * 0.28;
      p.sprite.scale.setScalar(p.scale);
    }

    // Add textured radial shockwave & spatial crack on heavy/ult impacts
    if (tier === 'heavy' || tier === 'ult') {
      this.spawnTimedPlane(
        this.tex.vfxShockwave,
        color,
        x,
        0.16,
        z,
        tier === 'ult' ? 1.5 : 0.9,
        tier === 'ult' ? 7.5 : 3.8,
        tier === 'ult' ? 0.42 : 0.26,
        3.5,
        0.92
      );
      this.spawnTimedPlane(
        this.tex.vfxSpatialCrack,
        tier === 'ult' ? 0xffffff : color,
        x,
        0.12,
        z,
        tier === 'ult' ? 2.2 : 1.3,
        tier === 'ult' ? 5.2 : 2.6,
        tier === 'ult' ? 0.52 : 0.32,
        0.2,
        0.85
      );
    }
  }

  public spawnSlash(ev: SlashEffectEvent): void {
    const tex = ev.weaponId === 'paintbrush' ? this.tex.vfxInkSplash : this.tex.vfxSlash;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      color: ev.color,
      transparent: true,
      opacity: ev.isHeavy ? 0.95 : 0.84,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(this.slashPlaneGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = -ev.angle;
    mesh.position.set(ev.x, 1.05, ev.z);
    const baseSize = ev.radius * (ev.isHeavy ? 1.35 : 1.12);
    mesh.scale.setScalar(baseSize);
    this.scene.add(mesh);
    this.pushTimedVfx({
      mesh,
      life: ev.isHeavy ? 0.26 : 0.18,
      maxLife: ev.isHeavy ? 0.26 : 0.18,
      startScale: baseSize * 0.85,
      endScale: baseSize * 1.25,
      spinSpeed: ev.isHeavy ? 2.4 : 1.6,
      baseOpacity: ev.isHeavy ? 0.95 : 0.84,
    });

    if (ev.isHeavy) {
      this.spawnTimedPlane(this.tex.vfxShockwave, ev.color, ev.x, 0.14, ev.z, 0.8, ev.radius * 1.4, 0.24, 2.0, 0.85);
    }
  }

  private spawnTimedPlane(
    texture: THREE.Texture,
    color: number,
    x: number,
    y: number,
    z: number,
    startScale: number,
    endScale: number,
    duration: number,
    spinSpeed: number,
    opacity: number
  ): void {
    const mat = new THREE.MeshBasicMaterial({
      map: texture,
      color,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(this.shockPlaneGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = Math.random() * Math.PI * 2;
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(startScale);
    this.scene.add(mesh);
    this.pushTimedVfx({
      mesh,
      life: duration,
      maxLife: duration,
      startScale,
      endScale,
      spinSpeed,
      baseOpacity: opacity,
    });
  }

  private pushTimedVfx(vfx: TimedVfx): void {
    // Cap translucent VFX count for 60FPS stability on iPad
    const cap = this.highQuality ? MAX_TIMED_VFX : 24;
    while (this.timedVfx.length >= cap) {
      const oldest = this.timedVfx.shift()!;
      this.scene.remove(oldest.mesh);
      (oldest.mesh.material as THREE.Material).dispose();
    }
    this.timedVfx.push(vfx);
  }

  public syncAndRender(
    sim: BattleSimulation,
    dt: number,
    isTitleMode: boolean,
    aimPreview?: AimPreviewState
  ): void {
    this.setMap(sim.mapId);

    // Subtle rotation on center intersection magic circle emblem
    if (this.centerEmblem) {
      this.centerEmblem.rotation.z = sim.elapsed * 0.16;
    }

    this.aimReticle.update(sim, aimPreview, dt, isTitleMode);

    // Sync smoothly recalling Stellar Lanterns (returning trail to LIGHTBEARER's hand)
    const activeRecallIds = new Set<string>();
    for (const f of sim.fighters) {
      if (f.alive && f.characterId === 'lightbearer' && f.lbLanternRecalling) {
        activeRecallIds.add(f.id);
        let mesh = this.deployedLanternVisuals.get(f.id);
        if (!mesh) {
          mesh = new THREE.Group();
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.46, 0.65, 16),
            new THREE.MeshBasicMaterial({ color: 0xffd84d, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
          );
          ring.rotation.x = -Math.PI / 2;
          mesh.add(this.buildProceduralWeapon('stellarlantern'), ring);
          this.scene.add(mesh);
          this.deployedLanternVisuals.set(f.id, mesh);
        }
        mesh.position.set(f.lbLanternX, 0.95 + Math.sin(f.lbLanternRecallProgress * Math.PI) * 0.8, f.lbLanternZ);
        if (Math.random() < 0.45) {
          this.spawnBurst(f.lbLanternX, 0.9, f.lbLanternZ, 0xffd84d, 1, 2.0, 'stellarlantern', 'light');
        }
      }
    }
    for (const [id, mesh] of this.deployedLanternVisuals) {
      if (!activeRecallIds.has(id)) {
        this.scene.remove(mesh);this.releaseOwned(mesh);
        this.deployedLanternVisuals.delete(id);
      }
    }

    // 1. Sync fighters
    const activeFighterIds = new Set<string>();
    for (const f of sim.fighters) {
      activeFighterIds.add(f.id);
      let vis = this.fighterVisuals.get(f.id);
      if (!vis) {
        vis = this.createFighterVisual(f);
        this.fighterVisuals.set(f.id, vis);
        this.scene.add(vis.root);
      }
      this.updateFighterVisual(vis, f, sim.elapsed, dt);
    }
    for (const [id, vis] of this.fighterVisuals) {
      if (!activeFighterIds.has(id)) {
        this.scene.remove(vis.root);this.releaseOwned(vis.root);
        this.fighterVisuals.delete(id);
      }
    }
    // At most three short lightweight cable lines per VOLT, reused across frames.
    for(const f of sim.fighters){if(f.characterId!=='volt')continue;const v=this.fighterVisuals.get(f.id);if(!v)continue;let group=v.root.getObjectByName('VoltCables') as THREE.Group|undefined;if(!group){group=new THREE.Group();group.name='VoltCables';for(let i=0;i<3;i++){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xfacc15}));line.frustumCulled=false;group.add(line);}v.root.add(group);}group.visible=f.alive;for(let i=0;i<3;i++){const line=group.children[i] as THREE.Line;const t=sim.fighters.find(x=>x.id===f.voltLinks?.[i]&&x.alive);line.visible=!!t;if(!t)continue;const a=line.geometry.getAttribute('position') as THREE.BufferAttribute;a.setXYZ(0,0,1,0);a.setXYZ(1,(t.x-f.x)*.5,1.3,(t.z-f.z)*.5);a.setXYZ(2,t.x-f.x,1,t.z-f.z);a.needsUpdate=true;(line.material as THREE.LineBasicMaterial).color.setHex(t.team===f.team?0x67e8f9:0xfacc15);}}
    this.updateStriderPooledVfx(sim, dt);

    // 2. Sync projectiles
    const activeProjIds = new Set<string>();
    for (const p of sim.projectiles) {
      activeProjIds.add(p.id);
      let mesh = this.projMeshes.get(p.id);
      if (!mesh) {
        mesh = this.borrowProjectile(p.kind, p.radius, p.color, p.cracked);
        this.projMeshes.set(p.id, mesh);
        this.scene.add(mesh);
      }
      mesh.position.set(p.x, p.y, p.z);
      mesh.rotation.y = Math.atan2(p.vx, p.vz);
    }
    for (const [id, mesh] of this.projMeshes) {
      if (!activeProjIds.has(id)) {
        this.returnProjectile(mesh);
        this.projMeshes.delete(id);
      }
    }

    // 3. Sync walls (Paint walls & CLICK Desktop Window obstacles)
    const activeWallIds = new Set<string>();
    for (const w of sim.walls) {
      activeWallIds.add(w.id);
      let mesh = this.wallMeshes.get(w.id);
      if (!mesh) {
        if (w.isMovingPlatform) {
          const grp = new THREE.Group();
          const block = new THREE.Mesh(
            new THREE.BoxGeometry(w.width, 1.5, w.depth),
            new THREE.MeshToonMaterial({
              map: this.tex.domainGame,
              color: 0x38bdf8,
              emissive: 0x0ea5e9,
              emissiveIntensity: 0.45,
              gradientMap: this.tex.toonGradient,
            })
          );
          const trim = new THREE.Mesh(
            new THREE.BoxGeometry(w.width + 0.08, 0.24, w.depth + 0.08),
            new THREE.MeshBasicMaterial({ color: 0xa3e635 })
          );
          trim.position.y = 0.65;
          grp.add(block, trim);
          mesh = grp;
        } else if (w.isDesktopWindow) {
          const grp = new THREE.Group();
          const pane = new THREE.Mesh(
            new THREE.BoxGeometry(w.width, 2.25, w.depth),
            new THREE.MeshBasicMaterial({
              color: 0x0f172a,
              transparent: true,
              opacity: 0.72,
            })
          );
          const border = new THREE.Mesh(
            new THREE.BoxGeometry(w.width + 0.08, 2.32, w.depth + 0.08),
            new THREE.MeshBasicMaterial({
              color: 0x22d3ee,
              wireframe: true,
              transparent: true,
              opacity: 0.9,
            })
          );
          const titleBar = new THREE.Mesh(
            new THREE.BoxGeometry(w.width + 0.04, 0.34, w.depth + 0.06),
            new THREE.MeshBasicMaterial({ color: 0x0891b2 })
          );
          titleBar.position.y = 0.98;
          const dot1 = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 6, 6),
            new THREE.MeshBasicMaterial({ color: 0xa3e635 })
          );
          dot1.position.set(w.width * 0.38, 0.98, w.depth * 0.55);
          const dot2 = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 6, 6),
            new THREE.MeshBasicMaterial({ color: 0xf43f5e })
          );
          dot2.position.set(w.width * 0.28, 0.98, w.depth * 0.55);
          grp.add(pane, border, titleBar, dot1, dot2);
          mesh = grp;
        } else if (w.isConstBlock) {
          const grp = new THREE.Group();
          const bMat = new THREE.MeshToonMaterial({
            color: w.color,
            emissive: w.color,
            emissiveIntensity: 0.16,
            gradientMap: this.tex.toonGradient,
          });
          const cube = new THREE.Mesh(new THREE.BoxGeometry(w.width, 1.55, w.depth), bMat);
          cube.castShadow = this.highQuality;
          cube.receiveShadow = true;
          const studGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.18, 8);
          for (const sx of [-0.32, 0.32]) {
            for (const sz of [-0.32, 0.32]) {
              const stud = new THREE.Mesh(studGeo, bMat);
              stud.position.set(sx, 0.85, sz);
              grp.add(stud);
            }
          }
          grp.add(cube);
          mesh = grp;
        } else {
          const geo = new THREE.BoxGeometry(w.width, 2.35, w.depth);
          const mat = new THREE.MeshToonMaterial({
            map: this.tex.domainPaint,
            color: 0xffffff,
            emissive: w.color,
            emissiveIntensity: 0.25,
            gradientMap: this.tex.toonGradient,
          });
          const m = new THREE.Mesh(geo, mat);
          m.castShadow = this.highQuality;
          m.receiveShadow = true;
          mesh = m;
        }
        this.wallMeshes.set(w.id, mesh);
        this.scene.add(mesh);
      }
      mesh.position.set(w.x, w.isMovingPlatform || w.isConstBlock ? 0.78 : 1.18, w.z);
      mesh.rotation.y = w.angle;
      const ratio = Math.max(0.25, w.hp / w.maxHp);
      mesh.scale.y = ratio;
    }
    for (const [id, mesh] of this.wallMeshes) {
      if (!activeWallIds.has(id)) {
        this.scene.remove(mesh);this.releaseOwned(mesh);
        this.wallMeshes.delete(id);
      }
    }

    // 4. Sync summons (Paint creature, UNKNOWN rogue soul, MIRROR 3D clone, NORMAL PROGRAMMER mini CPU, ANIMATION afterimage, CONSTRUCTION turret)
    const activeSumIds = new Set<string>();
    for (const s of sim.summons) {
      activeSumIds.add(s.id);
      let grp = this.summonMeshes.get(s.id);
      if (!grp) {
        grp = this.createSummonMesh(s);
        this.summonMeshes.set(s.id, grp);
        this.scene.add(grp);
      }
      if (s.kind === 'anim_afterimage') {
        grp.position.set(s.x, 0, s.z);
        grp.rotation.y = Math.atan2(s.facingX, s.facingZ);
        const pulse = 1.0 + Math.sin(sim.elapsed * 26) * 0.08;
        grp.scale.set(pulse, 1.0, pulse);
      } else if (s.kind === 'const_turret') {
        grp.position.set(s.x, 0, s.z);
        const head = grp.getObjectByName('TurretHead');
        if (head) head.rotation.y = Math.atan2(s.facingX, s.facingZ);
        const hpBg = grp.getObjectByName('CpuHpBg');
        const hpFill = grp.getObjectByName('CpuHpFill');
        if (hpBg && hpFill) {
          const r = Math.max(0.01, s.hp / Math.max(1, s.maxHp));
          hpFill.scale.x = r;
          hpFill.position.x = -(1 - r) * 0.56;
          hpBg.quaternion.copy(this.camera.quaternion);
          hpFill.quaternion.copy(this.camera.quaternion);
        }
      } else if (s.kind === 'mirror_clone') {
        grp.position.set(s.x, 0, s.z);
        const body = grp.getObjectByName('MirrorCloneBody');
        if (body) body.rotation.y = Math.atan2(s.facingX, s.facingZ);
        // Floating HP bar
        const hpBg = grp.getObjectByName('CloneHpBg');
        const hpFill = grp.getObjectByName('CloneHpFill');
        if (hpBg && hpFill) {
          const r = Math.max(0.01, s.hp / Math.max(1, s.maxHp));
          hpFill.scale.x = r;
          hpFill.position.x = -(1 - r) * 0.68;
          hpBg.quaternion.copy(this.camera.quaternion);
          hpFill.quaternion.copy(this.camera.quaternion);
        }
        // Clear attack telegraph ring when preparing to fire
        const tele = grp.getObjectByName('CloneTelegraph');
        if (tele) {
          tele.visible = s.telegraphTimer > 0;
          if (s.telegraphTimer > 0) {
            tele.rotation.z = sim.elapsed * 8;
            const sc = 1.0 + Math.sin(sim.elapsed * 24) * 0.14;
            tele.scale.setScalar(sc);
          }
        }
      } else if (s.kind === 'unknown_soul') {
        grp.position.set(s.x, 1.08 + Math.sin(sim.elapsed * 11) * 0.24, s.z);
        const body = grp.getObjectByName('RogueSoulBody');
        if (body) body.rotation.y = Math.atan2(s.facingX || s.vx, s.facingZ || s.vz);
        const aura = grp.getObjectByName('RogueSoulAura');
        if (aura) aura.scale.setScalar(1.0 + Math.sin(sim.elapsed * 18) * 0.12);
        const hpBg = grp.getObjectByName('SoulHpBg');
        const hpFill = grp.getObjectByName('SoulHpFill');
        if (hpBg && hpFill) {
          const r = Math.max(0.01, s.hp / Math.max(1, s.maxHp));
          hpFill.scale.x = r;
          hpFill.position.x = -(1 - r) * 0.68;
          hpBg.quaternion.copy(this.camera.quaternion);
          hpFill.quaternion.copy(this.camera.quaternion);
        }
      } else if (s.kind === 'prog_cpu') {
        grp.position.set(s.x, 0.72 + Math.abs(Math.sin(sim.elapsed * 8.5 + s.x)) * 0.25, s.z);
        const body = grp.getObjectByName('ProgCpuBody');
        if (body) body.rotation.y = Math.atan2(s.facingX || s.vx, s.facingZ || s.vz);
        const hpBg = grp.getObjectByName('CpuHpBg');
        const hpFill = grp.getObjectByName('CpuHpFill');
        if (hpBg && hpFill) {
          const r = Math.max(0.01, s.hp / Math.max(1, s.maxHp));
          hpFill.scale.x = r;
          hpFill.position.x = -(1 - r) * 0.56;
          hpBg.quaternion.copy(this.camera.quaternion);
          hpFill.quaternion.copy(this.camera.quaternion);
        }
      } else if(s.kind==='mousetrap_decoy'){
        grp.position.set(s.x,0,s.z);grp.rotation.y=Math.atan2(s.facingX,s.facingZ);const moving=Math.hypot(s.vx,s.vz)>.1;for(const side of [-1,1]){const arm=grp.getObjectByName('DecoyArm'+side),leg=grp.getObjectByName('DecoyLeg'+side);const swing=moving?Math.sin(sim.elapsed*13)*side*.58:0;if(arm)arm.rotation.x=s.telegraphTimer>0?-1.35:swing;if(leg)leg.rotation.x=-swing;}
      } else if (s.kind === 'cattia_giant_cat') {
        const dashBob = (s.dashActiveTimer ?? 0) > 0 ? 0.35 : Math.abs(Math.sin(sim.elapsed * 5.2)) * 0.16;
        grp.position.set(s.x, dashBob, s.z);
        const yaw = Math.atan2(s.facingX, s.facingZ);
        const body = grp.getObjectByName('GiantCatBody');
        if (body) body.rotation.y = yaw;
        const tele = grp.getObjectByName('CatTelegraph');
        if (tele) {
          tele.visible = s.telegraphTimer > 0;
          if (tele.visible) {
            tele.rotation.z = -yaw;
            tele.position.set(s.facingX * 3.8, 0.14, s.facingZ * 3.8);
          }
        }
        const hpBg = grp.getObjectByName('CpuHpBg');
        const hpFill = grp.getObjectByName('CpuHpFill');
        if (hpBg && hpFill) {
          const r = Math.max(0.01, s.hp / Math.max(1, s.maxHp));
          hpFill.scale.x = r;
          hpFill.position.x = -(1 - r) * 0.89;
          hpBg.quaternion.copy(this.camera.quaternion);
          hpFill.quaternion.copy(this.camera.quaternion);
        }
      } else {
        grp.position.set(s.x, 0.85 + Math.abs(Math.sin(sim.elapsed * 9)) * 0.48, s.z);
        grp.rotation.y = Math.atan2(s.vx, s.vz);
      }
    }
    for (const [id, grp] of this.summonMeshes) {
      if (!activeSumIds.has(id)) {
        this.scene.remove(grp);this.releaseOwned(grp);
        this.summonMeshes.delete(id);
      }
    }

    // 5. Sync Game World item boxes (retro glowing pixel cubes!)
    const activeBoxIds = new Set<string>();
    for (const b of sim.itemBoxes) {
      activeBoxIds.add(b.id);
      let grp = this.boxMeshes.get(b.id);
      if (!grp) {
        grp = new THREE.Group();
        const col = b.effect === 'heal' ? 0x34d399 : b.effect === 'speed' ? 0x38bdf8 : 0xf97316;
        const cube = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 1.15, 1.15),
          new THREE.MeshToonMaterial({
            map: this.tex.domainGame,
            color: col,
            emissive: col,
            emissiveIntensity: 0.55,
            gradientMap: this.tex.toonGradient,
          })
        );
        cube.castShadow = this.highQuality;
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(1.26, 1.26, 1.26),
          new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.6 })
        );
        grp.add(cube, frame);
        this.boxMeshes.set(b.id, grp);
        this.scene.add(grp);
      }
      grp.position.set(b.x, 0.95 + Math.sin(sim.elapsed * 4.2 + b.x) * 0.24, b.z);
      grp.rotation.y = sim.elapsed * 2.1;
    }
    for (const [id, grp] of this.boxMeshes) {
      if (!activeBoxIds.has(id)) {
        this.scene.remove(grp);this.releaseOwned(grp);
        this.boxMeshes.delete(id);
      }
    }

    // 6. Sync jump pads (glowing cyber pixel spring pad!)
    const activePadIds = new Set<string>();
    for (const p of sim.jumpPads) {
      activePadIds.add(p.id);
      let grp = this.padMeshes.get(p.id);
      if (!grp) {
        grp = new THREE.Group();
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(p.radius, p.radius * 1.15, 0.22, 16),
          new THREE.MeshToonMaterial({
            map: this.tex.domainGame,
            color: 0x38bdf8,
            emissive: 0x0ea5e9,
            emissiveIntensity: 0.7,
            gradientMap: this.tex.toonGradient,
          })
        );
        const halo = new THREE.Mesh(
          new THREE.PlaneGeometry(p.radius * 2.5, p.radius * 2.5),
          new THREE.MeshBasicMaterial({
            map: this.tex.vfxMagicCircle,
            color: 0xa3e635,
            transparent: true,
            opacity: 0.85,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        halo.rotation.x = -Math.PI / 2;
        halo.position.y = 0.16;
        grp.add(base, halo);
        this.padMeshes.set(p.id, grp);
        this.scene.add(grp);
      }
      grp.position.set(p.x, 0.14, p.z);
      const pulse = 1 + Math.sin(sim.elapsed * 7) * 0.09;
      grp.scale.set(pulse, 1, pulse);
      grp.rotation.y = sim.elapsed * 1.8;
    }
    for (const [id, grp] of this.padMeshes) {
      if (!activePadIds.has(id)) {
        this.scene.remove(grp);this.releaseOwned(grp);
        this.padMeshes.delete(id);
      }
    }

    // 7. Sync railway tracks (Railway World glowing ballast + twin golden rails + overhead catenary posts!)
    const activeTrackIds = new Set<string>();
    for (const t of sim.tracks) {
      activeTrackIds.add(t.id);
      let grp = this.trackMeshes.get(t.id);
      if (!grp) {
        grp = new THREE.Group();
        const bed = new THREE.Mesh(
          new THREE.PlaneGeometry(t.width * 1.25, t.length),
          new THREE.MeshBasicMaterial({
            map: this.tex.domainRailway,
            transparent: true,
            opacity: 0.92,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        bed.rotation.x = -Math.PI / 2;
        bed.position.y = 0.04;

        const railMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
        const railL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, t.length), railMat);
        railL.position.set(-t.width * 0.34, 0.08, 0);
        const railR = railL.clone();
        railR.position.x = t.width * 0.34;
        grp.add(bed, railL, railR);

        // Glowing fantasy overhead catenary gates
        const postMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 });
        const gateCount = Math.max(2, Math.floor(t.length / 6));
        for (let i = 0; i < gateCount; i++) {
          const gz = -t.length * 0.4 + (i / Math.max(1, gateCount - 1)) * (t.length * 0.8);
          const pL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.8, 0.1), postMat);
          pL.position.set(-t.width * 0.62, 1.4, gz);
          const pR = pL.clone();
          pR.position.x = t.width * 0.62;
          const beam = new THREE.Mesh(new THREE.BoxGeometry(t.width * 1.32, 0.08, 0.08), postMat);
          beam.position.set(0, 2.75, gz);
          grp.add(pL, pR, beam);
        }

        this.trackMeshes.set(t.id, grp);
        this.scene.add(grp);
      }
      grp.position.set(t.x, 0.06, t.z);
      grp.rotation.y = Math.atan2(t.dirX, t.dirZ);
    }
    for (const [id, grp] of this.trackMeshes) {
      if (!activeTrackIds.has(id)) {
        this.scene.remove(grp);this.releaseOwned(grp);
        this.trackMeshes.delete(id);
      }
    }

    // 8. Sync Imaginary Domains & Telegraphs (空想領域・予兆)
    const activeZoneIds = new Set<string>();
    for (const z of sim.zones) {
      activeZoneIds.add(z.id);
      let grp = this.zoneMeshes.get(z.id);
      if (grp && z.kind === 'chem_trace' && grp.userData.chemLevel !== (z.chemLevel ?? 1)) {
        this.scene.remove(grp);this.releaseOwned(grp);
        grp = undefined;
      }
      if (!grp) {
        grp = this.createZoneMesh(z);
        this.zoneMeshes.set(z.id, grp);
        this.scene.add(grp);
      }
      grp.position.set(z.x, 0.07, z.z);
      if(z.kind==='aster_lightning'){const bolt=grp.getObjectByName('StarLightning');if(bolt)bolt.visible=z.life<=.12;}
      if (z.kind==='aster_beam'||z.kind==='aster_link'||z.kind==='aster_ult_line'||z.kind === 'road_line' || z.kind === 'click_select' || z.kind === 'editor_cut_zone' || z.kind === 'bowler_ult_lane' || z.kind === 'bowler_my_lane') {
        grp.rotation.y = Math.atan2(z.dirX, z.dirZ);
      } else if (z.kind === 'chronos_clock_break') {
        const hHand = grp.getObjectByName('ClockHourHand');
        const mHand = grp.getObjectByName('ClockMinuteHand');
        const sHand = grp.getObjectByName('ClockSecondHand');
        if (hHand) hHand.rotation.y = -(z.hourAngle ?? 0);
        if (mHand) mHand.rotation.y = -(z.minuteAngle ?? 0);
        if (sHand) sHand.rotation.y = -(z.secondAngle ?? 0);
      } else if (z.kind === 'chronos_time_dominion') {
        const g1 = grp.getObjectByName('DominionGearOuter');
        const g2 = grp.getObjectByName('DominionGearInner');
        if (g1) g1.rotation.z = sim.elapsed * 0.7;
        if (g2) g2.rotation.z = -sim.elapsed * 1.3;
      } else if (z.kind === 'chronos_midnight_bell') {
        const prog = 1 - Math.max(0, Math.min(1, z.life / Math.max(0.05, z.maxLife)));
        const sc = 0.25 + prog * 1.05;
        grp.scale.set(sc, 1, sc);
      } else if (z.kind === 'editor_dropped_glasses') {
        const gObj = grp.getObjectByName('DroppedGlassesMesh');
        if (gObj) {
          gObj.position.y = 0.55 + Math.sin(sim.elapsed * 7.5) * 0.14;
          gObj.rotation.y = sim.elapsed * 2.8;
        }
        const border = grp.getObjectByName('DomainBorder');
        if (border) border.rotation.z = -sim.elapsed * 2.4;
      } else if (z.kind === 'click_strike') {
        const cursor = grp.getObjectByName('GiantCursor');
        if (cursor) {
          const drop = Math.max(0.18, Math.min(2.4, z.life * 7.5));
          cursor.position.y = drop;
        }
        const border = grp.getObjectByName('DomainBorder');
        if (border) border.rotation.z = sim.elapsed * 2.8;
      } else if (z.kind === 'prog_fall_telegraph') {
        const block = grp.getObjectByName('FallingBlock');
        if (block) {
          const frac = Math.max(0, Math.min(1, z.life / Math.max(0.1, z.maxLife)));
          block.position.y = 0.8 + frac * frac * 11.5;
          block.rotation.y = sim.elapsed * 2.5;
        }
        const border = grp.getObjectByName('DomainBorder');
        if (border) border.rotation.z = -sim.elapsed * 3.2;
      } else if (z.kind === 'bug_space') {
        const border = grp.getObjectByName('DomainBorder');
        if (border) border.rotation.z = sim.elapsed * 1.9;
        const winGrp = grp.getObjectByName('BugWindows');
        if (winGrp) {
          winGrp.rotation.y = sim.elapsed * 1.1;
          winGrp.position.y = 1.1 + Math.sin(sim.elapsed * 6.5) * 0.2;
        }
      } else if (z.kind === 'lb_guiding_trail') {
        const head = grp.getObjectByName('GuidingLightHead');
        if (head) {
          if (z.lbExploded) {
            head.visible = false;
          } else {
            head.visible = true;
            const hx = (z.lbHeadX ?? z.x) - z.x;
            const hz = (z.lbHeadZ ?? z.z) - z.z;
            head.position.set(hx, 0.72, hz);
            head.rotation.y = sim.elapsed * 9.5;
            if (Math.random() < 0.55) {
              this.spawnBurst(z.lbHeadX ?? z.x, 0.65, z.lbHeadZ ?? z.z, z.lbEnhanced ? 0xfff3a1 : 0xffd84d, 1, 3.2, 'stellarlantern', 'light');
            }
          }
        }
        const ribbon = grp.getObjectByName('GuidingLightRibbon') as THREE.Group | undefined;
        if (ribbon && z.lbExploded) {
          const fade = Math.max(0, Math.min(1, z.life / 0.45));
          ribbon.traverse((obj) => {
            const m = (obj as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
            if (m && typeof m.opacity === 'number') {
              m.opacity = (m.userData.baseOpacity ?? 0.65) * fade;
            }
          });
        }
      } else if (z.kind === 'lb_guiding_star') {
        const starBody = grp.getObjectByName('GuidingStarBody');
        if (starBody) {
          starBody.position.y = 0.72 + Math.sin(sim.elapsed * 6.0 + z.phase) * 0.14;
          starBody.rotation.y = sim.elapsed * 3.2 + z.phase;
        }
      } else {
        const border = grp.getObjectByName('DomainBorder') as THREE.Mesh | undefined;
        if (border) {
          border.rotation.z = sim.elapsed * (z.kind === 'dream_leak' ? -1.4 : z.resonanceActive ? 1.55 : 0.45);
          if (z.kind === 'prog_game_world' && z.resonanceActive) {
            (border.material as THREE.MeshBasicMaterial).color.setHex(0xc084fc);
          }
        }
      }
    }
    for (const [id, grp] of this.zoneMeshes) {
      if (!activeZoneIds.has(id)) {
        this.scene.remove(grp);this.releaseOwned(grp);
        this.zoneMeshes.delete(id);
      }
    }

    // 8b. Render pooled colored circuit wires (SWITCH) & chain links (MOUSETRAP)
    let wireUsed = 0;
    const drawWire = (x1: number, z1: number, x2: number, z2: number, colorHex: number): void => {
      if (wireUsed >= 32) return;
      let mesh = this.circuitWirePool[wireUsed];
      if (!mesh) {
        mesh = new THREE.Mesh(
          this.circuitWireGeo,
          new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
        );
        mesh.rotation.x = -Math.PI / 2;
        this.scene.add(mesh);
        this.circuitWirePool.push(mesh);
      }
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.max(0.15, Math.hypot(dx, dz));
      mesh.visible = true;
      mesh.position.set((x1 + x2) * 0.5, 0.11, (z1 + z2) * 0.5);
      mesh.scale.set(1, len, 1);
      mesh.rotation.set(-Math.PI / 2, 0, -Math.atan2(dx, dz));
      (mesh.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
      wireUsed++;
    };

    for (const z of sim.zones) {
      if (z.kind === 'switch_device' && z.switchTargets && z.switchTargets.length > 0) {
        for (const tid of z.switchTargets) {
          const dst = sim.zones.find((t) => t.id === tid);
          if (dst) drawWire(z.x, z.z, dst.x, dst.z, z.color || 0x22d3ee);
        }
      }
    }
    // MOUSETRAP linked trap chain lines
    const linkedByOwner = new Map<string, typeof sim.zones>();
    for (const z of sim.zones) {
      if (z.kind==='mt_warning'||(z.trapLinked && z.kind.startsWith('mousetrap_') && z.kind !== 'mousetrap_house')) {
        const arr = linkedByOwner.get(z.ownerId) ?? [];
        arr.push(z);
        linkedByOwner.set(z.ownerId, arr);
      }
    }
    for (const arr of linkedByOwner.values()) {
      for (let i = 0; i < arr.length - 1; i++) {
        drawWire(arr[i].x, arr[i].z, arr[i + 1].x, arr[i + 1].z, 0xf97316);
      }
    }
    // REN communication lines: CONNECTION tether (lime), GROUP CALL web (red & lime), and 大混線 peer links!
    for (const f of sim.fighters) {
      if (!f.alive) continue;
      if (f.characterId === 'ren') {
        if (f.renConnectionTimer > 0 && f.renConnectionTargetId) {
          const ct = sim.fighters.find((ft) => ft.id === f.renConnectionTargetId && ft.alive);
          if (ct) drawWire(f.x, f.z, ct.x, ct.z, 0x84cc16);
        }
        if (f.renGroupCallTimer > 0 && f.renGroupCallTargetIds.length >= 2) {
          const targets = f.renGroupCallTargetIds
            .map((id) => sim.fighters.find((ft) => ft.id === id && ft.alive))
            .filter((ft): ft is FighterState => Boolean(ft));
          for (let ti = 0; ti < targets.length; ti++) {
            const a = targets[ti];
            drawWire(f.x, f.z, a.x, a.z, 0xe11d48);
            const b = targets[(ti + 1) % targets.length];
            if (b && b.id !== a.id) drawWire(a.x, a.z, b.x, b.z, 0x84cc16);
          }
        }
      }
      if (f.renCrosstalkRootTimer > 0 && f.renCrosstalkGroupId) {
        for (const peer of sim.fighters) {
          if (peer.id > f.id && peer.alive && peer.renCrosstalkGroupId === f.renCrosstalkGroupId) {
            drawWire(f.x, f.z, peer.x, peer.z, 0xe11d48);
          }
        }
      }
    }
    for (let i = wireUsed; i < this.circuitWirePool.length; i++) {
      this.circuitWirePool[i].visible = false;
    }

    // 9. Update pooled Fantasy Shard sprites & timed VFX planes
    for (const p of this.particles) {
      if (!p.sprite.visible) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.sprite.visible = false;
        continue;
      }
      p.vy -= p.gravity * dt;
      p.sprite.position.x += p.vx * dt;
      p.sprite.position.y = Math.max(0.12, p.sprite.position.y + p.vy * dt);
      p.sprite.position.z += p.vz * dt;
      const ratio = p.life / p.maxLife;
      const mat = p.sprite.material as THREE.SpriteMaterial;
      mat.opacity = Math.min(1, ratio * 1.4);
      mat.rotation += p.rotSpeed * dt;
      p.sprite.scale.setScalar(p.scale * (0.45 + ratio * 0.65));
    }

    for (let i = this.timedVfx.length - 1; i >= 0; i--) {
      const sv = this.timedVfx[i];
      sv.life -= dt;
      if (sv.life <= 0) {
        this.scene.remove(sv.mesh);
        (sv.mesh.material as THREE.Material).dispose();
        this.timedVfx.splice(i, 1);
      } else {
        const t = 1 - sv.life / sv.maxLife;
        const sc = sv.startScale + (sv.endScale - sv.startScale) * t;
        sv.mesh.scale.setScalar(sc);
        sv.mesh.rotation.z += sv.spinSpeed * dt;
        (sv.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * sv.baseOpacity;
      }
    }

    // 10. Camera (65-degree overhead tactical camera with smooth tracking + slight aim-shift)
    if (isTitleMode) {
      this.demoAngle += dt * 0.22;
      const r = 24;
      this.camera.position.set(Math.cos(this.demoAngle) * r, 21, Math.sin(this.demoAngle) * r);
      this.camera.lookAt(0, 1.5, 0);
    } else {
      const player = sim.getPlayer();
      if (player) {
        const aimShift = 2.4;
        const desiredTargetX = player.x + player.facingX * aimShift;
        const desiredTargetZ = player.z + player.facingZ * aimShift;
        this.camTarget.x += (desiredTargetX - this.camTarget.x) * Math.min(1, dt * 8.5);
        this.camTarget.z += (desiredTargetZ - this.camTarget.z) * Math.min(1, dt * 8.5);

        const shakeX = sim.cameraShake > 0 ? (Math.random() - 0.5) * sim.cameraShake * 0.9 : 0;
        const shakeZ = sim.cameraShake > 0 ? (Math.random() - 0.5) * sim.cameraShake * 0.9 : 0;

        this.camPos.set(this.camTarget.x + shakeX, 23.8, this.camTarget.z + 11.2 + shakeZ);
        this.camera.position.lerp(this.camPos, Math.min(1, dt * 10));
        this.camera.lookAt(this.camTarget.x, 0.8, this.camTarget.z);

        this.sunLight.position.set(this.camTarget.x + 18, 34, this.camTarget.z + 16);
        this.sunLight.target.position.set(this.camTarget.x, 0, this.camTarget.z);
      }
    }

    this.renderer.render(this.scene, this.camera);
    this.updateEnemyDirectionMarkers(sim, dt, isTitleMode);
  }

  private enemyMarkerClock = 0;
  private enemyMarkerNodes = new Map<string, HTMLElement>();
  private markerWorld = new THREE.Vector3();
  private markerCamera = new THREE.Vector3();
  private markerPlayer = new THREE.Vector3();
  private updateEnemyDirectionMarkers(sim: BattleSimulation, dt: number, title: boolean): void {
    const layer=document.getElementById('hud-enemy-markers');
    if(!layer)return;
    const player=sim.getPlayer();
    if(title||!player?.alive){
      for(const el of this.enemyMarkerNodes.values())el.hidden=true;
      return;
    }
    this.enemyMarkerClock-=dt;
    if(this.enemyMarkerClock>0)return;
    this.enemyMarkerClock=.065; // 15 Hz; reuse DOM nodes for iPad.
    const width=layer.clientWidth,height=layer.clientHeight;
    if(!width||!height)return;
    this.camera.updateMatrixWorld();
    const pp=this.markerPlayer.set(player.x,player.y+1.3,player.z).project(this.camera);
    const alive=new Set<string>();
    const placed:{x:number;y:number;el:HTMLElement;count:number}[]=[];
    const enemies=sim.fighters.filter(f=>f.alive&&f.team!==player.team&&f.id!==player.id)
      .sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z));
    for(const foe of enemies){
      alive.add(foe.id);
      const world=this.markerWorld.set(foe.x,foe.y+1.4,foe.z);
      const behind=this.markerCamera.copy(world).applyMatrix4(this.camera.matrixWorldInverse).z>=0;
      world.project(this.camera);
      const pos=enemyDirectionMarker(world.x,world.y,behind,width,height,pp.x,pp.y);
      let el=this.enemyMarkerNodes.get(foe.id);
      if(!pos){if(el)el.hidden=true;continue;}
      if(!el){
        el=document.createElement('div');el.className='enemy-direction-marker';
        const arrow=document.createElement('span');arrow.className='enemy-direction-arrow';
        const label=document.createElement('span');label.className='enemy-direction-distance';
        el.append(arrow,label);layer.append(el);this.enemyMarkerNodes.set(foe.id,el);
      }
      const overlap=placed.find(p=>Math.hypot(p.x-pos.x,p.y-pos.y)<46);
      if(overlap){el.hidden=true;overlap.count++;overlap.el.dataset.extra='+'+overlap.count;continue;}
      const distance=Math.round(Math.hypot(foe.x-player.x,foe.z-player.z));
      el.hidden=false;el.dataset.extra='';
      el.style.transform=`translate(${Math.round(pos.x)}px,${Math.round(pos.y)}px) translate(-50%,-50%)`;
      (el.firstElementChild as HTMLElement).style.transform=`rotate(${pos.angle}deg)`;
      el.lastElementChild!.textContent=distance+'m';
      el.title=CHARACTERS[foe.characterId].name+' / '+distance+'m';
      placed.push({x:pos.x,y:pos.y,el,count:0});
    }
    for(const [id,el] of this.enemyMarkerNodes){if(!alive.has(id)){el.remove();this.enemyMarkerNodes.delete(id);}}
  }

  private buildCityCrossing(): void {
    // 1. Base Clean Urban Asphalt Road (with subtle PBR normal/roughness maps for clear figure-ground contrast)
    this.roadMat = new THREE.MeshStandardMaterial({
      map: this.tex.asphalt,
      normalMap: this.highQuality ? this.tex.asphaltNormal : null,
      normalScale: new THREE.Vector2(0.22, 0.22),
      roughnessMap: this.highQuality ? this.tex.asphaltRoughness : null,
      roughness: 0.9,
      metalness: 0.02,
      color: 0xdbe4ef,
    });
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(ARENA_HALF_SIZE * 2 + 6, ARENA_HALF_SIZE * 2 + 6),
      this.roadMat
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.cityEnvGroup.add(ground);

    // 2. 4 Corner Raised Sidewalks with concrete curbs & pedestrian metal guardrails
    this.sideMat = new THREE.MeshStandardMaterial({
      map: this.tex.sidewalk,
      normalMap: this.highQuality ? this.tex.sidewalkNormal : null,
      normalScale: new THREE.Vector2(0.22, 0.22),
      roughnessMap: this.highQuality ? this.tex.sidewalkRoughness : null,
      roughness: 0.84,
      color: 0xe2e8f0,
    });
    const curbMat = new THREE.MeshStandardMaterial({
      map: this.tex.concreteWall,
      roughness: 0.85,
      color: 0xb6c4d6,
    });
    const fenceMat = new THREE.MeshBasicMaterial({
      map: this.tex.metalFence,
      transparent: true,
      alphaTest: 0.25,
      side: THREE.DoubleSide,
    });

    const sideSize = 22;
    const sideOffset = 19.5;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(sideSize, 0.26, sideSize), this.sideMat);
      slab.position.set(sx * sideOffset, 0.13, sz * sideOffset);
      slab.receiveShadow = true;
      this.cityEnvGroup.add(slab);

      // Curb edge strips facing the road
      const curbX = new THREE.Mesh(new THREE.BoxGeometry(sideSize + 0.12, 0.28, 0.35), curbMat);
      curbX.position.set(sx * sideOffset, 0.14, sz * (sideOffset - sideSize * 0.5));
      this.cityEnvGroup.add(curbX);

      const curbZ = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.28, sideSize + 0.12), curbMat);
      curbZ.position.set(sx * (sideOffset - sideSize * 0.5), 0.14, sz * sideOffset);
      this.cityEnvGroup.add(curbZ);

      // Japanese metal pedestrian guardrails along outer road approaches (outside crosswalk gaps)
      const rail1 = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 0.95), fenceMat);
      rail1.position.set(sx * 19.5, 0.72, sz * 8.65);
      this.cityEnvGroup.add(rail1);

      const rail2 = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 0.95), fenceMat);
      rail2.rotation.y = Math.PI / 2;
      rail2.position.set(sx * 8.65, 0.72, sz * 19.5);
      this.cityEnvGroup.add(rail2);
    }

    // 3. Crosswalk Stripes, Stop Lines & Center Lane Dashes
    const paintMat = new THREE.MeshBasicMaterial({ color: 0xe6edf5, transparent: true, opacity: 0.88 });
    const yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0.82 });
    for (let i = -3; i <= 3; i++) {
      const sN = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 3.6), paintMat);
      sN.rotation.x = -Math.PI / 2;
      sN.position.set(i * 1.9, 0.03, -10.5);
      this.cityEnvGroup.add(sN);

      const sS = sN.clone();
      sS.position.z = 10.5;
      this.cityEnvGroup.add(sS);

      const sE = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.88), paintMat);
      sE.rotation.x = -Math.PI / 2;
      sE.position.set(10.5, 0.03, i * 1.9);
      this.cityEnvGroup.add(sE);

      const sW = sE.clone();
      sW.position.x = -10.5;
      this.cityEnvGroup.add(sW);
    }

    // Stop lines behind each crosswalk + center road lane lines
    for (const dir of [-1, 1]) {
      const stopNS = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 0.45), paintMat);
      stopNS.rotation.x = -Math.PI / 2;
      stopNS.position.set(dir * 3.6, 0.03, dir * 13.8);
      this.cityEnvGroup.add(stopNS);

      const stopEW = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 6.8), paintMat);
      stopEW.rotation.x = -Math.PI / 2;
      stopEW.position.set(dir * 13.8, 0.03, -dir * 3.6);
      this.cityEnvGroup.add(stopEW);

      const centerNS = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 14.0), yellowLineMat);
      centerNS.rotation.x = -Math.PI / 2;
      centerNS.position.set(0, 0.028, dir * 21.5);
      this.cityEnvGroup.add(centerNS);

      const centerEW = new THREE.Mesh(new THREE.PlaneGeometry(14.0, 0.24), yellowLineMat);
      centerEW.rotation.x = -Math.PI / 2;
      centerEW.position.set(dir * 21.5, 0.028, 0);
      this.cityEnvGroup.add(centerEW);
    }

    // 4. Urban Circular Iron Manhole Covers on the asphalt
    const manholeMat = new THREE.MeshBasicMaterial({
      map: this.tex.manholeCover,
      transparent: true,
      depthWrite: false,
    });
    for (const [mx, mz] of [[-4.8, -5.2], [5.4, 4.6], [-5.5, 16.5], [5.2, -17.0]]) {
      const mh = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), manholeMat);
      mh.rotation.x = -Math.PI / 2;
      mh.position.set(mx, 0.025, mz);
      this.cityEnvGroup.add(mh);
    }

    // 5. Subtle Center Intersection Emblem (low opacity so combat VFX and characters always read first)
    this.centerEmblem = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color: 0x818cf8,
        transparent: true,
        opacity: 0.13,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.centerEmblem.rotation.x = -Math.PI / 2;
    this.centerEmblem.position.y = 0.032;
    this.cityEnvGroup.add(this.centerEmblem);

    // 6. Arena Perimeter Glowing Boundary
    const borderMat = new THREE.MeshBasicMaterial({
      color: 0x7c3aed,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const full = ARENA_HALF_SIZE * 2;
    for (const [bx, bz, bw, bd] of [
      [0, -ARENA_HALF_SIZE, full, 0.28],
      [0, ARENA_HALF_SIZE, full, 0.28],
      [-ARENA_HALF_SIZE, 0, 0.28, full],
      [ARENA_HALF_SIZE, 0, 0.28, full],
    ]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(bw, 1.0, bd), borderMat);
      wall.position.set(bx, 0.5, bz);
      this.cityEnvGroup.add(wall);
    }

    // 7. Textured Modern Japanese Corner Buildings with Rooftop Details & Shop Signs
    this.buildingMat = new THREE.MeshStandardMaterial({
      map: this.tex.buildingFacade,
      normalMap: this.highQuality ? this.tex.buildingNormal : null,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: this.highQuality ? this.tex.buildingRoughness : null,
      roughness: 0.65,
      metalness: 0.12,
      color: 0xdbe5f2, // bright readable architectural concrete/glass
    });
    const roofMat = new THREE.MeshStandardMaterial({
      map: this.tex.concreteWall,
      roughness: 0.82,
      color: 0x7b8da6,
    });

    let bldgIndex = 0;
    for (const ob of CITY_CROSSING_OBSTACLES) {
      if (ob.kind !== 'building') continue;

      const mesh = new THREE.Mesh(new THREE.BoxGeometry(ob.w, ob.h, ob.d), this.buildingMat);
      mesh.position.set(ob.x, ob.h * 0.5, ob.z);
      mesh.castShadow = this.highQuality;
      mesh.receiveShadow = true;
      this.cityEnvGroup.add(mesh);

      // Rooftop parapet & urban HVAC / mechanical penthouse
      const roofCap = new THREE.Mesh(new THREE.BoxGeometry(ob.w + 0.35, 0.6, ob.d + 0.35), roofMat);
      roofCap.position.set(ob.x, ob.h + 0.2, ob.z);
      this.cityEnvGroup.add(roofCap);

      const hvac = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 2.4), roofMat);
      hvac.position.set(ob.x - 1.5, ob.h + 1.1, ob.z - 1.2);
      this.cityEnvGroup.add(hvac);

      // Subtle neon roofline accent strip
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(ob.w + 0.42, 0.24, ob.d + 0.42),
        new THREE.MeshBasicMaterial({ color: ob.accentColor ?? 0x7c3aed })
      );
      trim.position.set(ob.x, ob.h - 0.15, ob.z);
      this.cityEnvGroup.add(trim);

      // Mounted Japanese Shop Sign from 2x2 atlas (facing toward center intersection)
      const qx = bldgIndex % 2;
      const qy = Math.floor(bldgIndex / 2) % 2;
      const signGeo = new THREE.PlaneGeometry(4.4, 2.2);
      const uv = signGeo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i);
        const v = uv.getY(i);
        uv.setXY(i, qx * 0.5 + u * 0.5, (1 - qy) * 0.5 - 0.5 + v * 0.5 + 0.5);
      }
      const signMat = new THREE.MeshBasicMaterial({ map: this.tex.shopSigns, side: THREE.DoubleSide });
      const sign = new THREE.Mesh(signGeo, signMat);
      const faceZ = ob.z < 0 ? ob.z + ob.d * 0.5 + 0.12 : ob.z - ob.d * 0.5 - 0.12;
      sign.position.set(ob.x + (ob.x < 0 ? 1.2 : -1.2), 4.6, faceZ);
      if (ob.z > 0) sign.rotation.y = Math.PI;
      this.cityEnvGroup.add(sign);

      bldgIndex++;
    }
  }

  private buildGlowingValley(): void {
    const grp = this.glowingValleyGroup;
    const toon = (col: number, emissive = 0x000000, ei = 0) =>
      new THREE.MeshToonMaterial({
        color: col,
        emissive,
        emissiveIntensity: ei,
        gradientMap: this.tex.toonGradient,
      });

    // 1. Blue-violet valley ground plane (clear figure-ground contrast for characters & attacks)
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(ARENA_HALF_SIZE * 2 + 12, ARENA_HALF_SIZE * 2 + 12),
      new THREE.MeshStandardMaterial({
        map: this.tex.sidewalk,
        color: 0x3b3668,
        roughness: 0.88,
        metalness: 0.05,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    grp.add(ground);

    // 2. Soft luminescent valley mist patches & stone starlight paths
    const mistMat = new THREE.MeshBasicMaterial({
      color: 0x6d5cae,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    for (const [mx, mz, mr] of [
      [0, 0, 11.5],
      [-15, -14, 7.5],
      [15, -14, 7.5],
      [-15, 14, 7.5],
      [15, 14, 7.5],
    ]) {
      const mist = new THREE.Mesh(new THREE.CircleGeometry(mr, 24), mistMat);
      mist.rotation.x = -Math.PI / 2;
      mist.position.set(mx, 0.025, mz);
      grp.add(mist);
    }

    // Subtle golden compass ring at valley center
    const centerRing = new THREE.Mesh(
      new THREE.RingGeometry(4.4, 4.8, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffd84d,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.y = 0.035;
    grp.add(centerRing);

    // 3. Perimeter golden-violet boundary glow
    const borderMat = new THREE.MeshBasicMaterial({
      color: 0xffd84d,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const full = ARENA_HALF_SIZE * 2;
    for (const [bx, bz, bw, bd] of [
      [0, -ARENA_HALF_SIZE, full, 0.28],
      [0, ARENA_HALF_SIZE, full, 0.28],
      [-ARENA_HALF_SIZE, 0, 0.28, full],
      [ARENA_HALF_SIZE, 0, 0.28, full],
    ]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.85, bd), borderMat);
      wall.position.set(bx, 0.42, bz);
      grp.add(wall);
    }

    // 4. Distant towering spire silhouette beyond north edge (atmospheric landmark)
    const spireMat = new THREE.MeshBasicMaterial({ color: 0x0f1229 });
    const spire = new THREE.Mesh(new THREE.BoxGeometry(8.5, 42, 8.5), spireMat);
    spire.position.set(0, 20, -48);
    grp.add(spire);
    const spireBeacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(2.0, 0),
      new THREE.MeshBasicMaterial({ color: 0xffd84d })
    );
    spireBeacon.position.set(0, 42.5, -48);
    grp.add(spireBeacon);

    // Distant twilight stars hovering around the outer valley rim
    const starMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let i = 0; i < 42; i++) {
      const ang = (i / 42) * Math.PI * 2;
      const dist = 36 + (i % 4) * 5.5;
      const sy = 5.5 + (i % 5) * 3.8;
      const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.22 + (i % 3) * 0.08, 0), starMat);
      st.position.set(Math.cos(ang) * dist, sy, Math.sin(ang) * dist);
      grp.add(st);
    }

    // 5. Build all WORLD WITHOUT SUN obstacles (monoliths, cozy lit cottage, crystalline flora, lantern posts, pillars)
    for (const ob of GLOWING_VALLEY_OBSTACLES) {
      if (ob.kind === 'building') {
        const b = new THREE.Mesh(new THREE.BoxGeometry(ob.w, ob.h, ob.d), toon(ob.color, 0x181c38, 0.25));
        b.position.set(ob.x, ob.h * 0.5, ob.z);
        b.castShadow = this.highQuality;
        b.receiveShadow = true;
        grp.add(b);
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(ob.w + 0.4, 0.35, ob.d + 0.4),
          new THREE.MeshBasicMaterial({ color: ob.accentColor ?? 0xffd84d })
        );
        cap.position.set(ob.x, ob.h - 0.1, ob.z);
        grp.add(cap);
        // Subtle warm lit windows on weathered valley building
        const winMat = new THREE.MeshBasicMaterial({ color: 0xffd84d });
        const faceZ = ob.z < 0 ? ob.z + ob.d * 0.5 + 0.08 : ob.z - ob.d * 0.5 - 0.08;
        for (let wy = 3; wy < ob.h - 2; wy += 3.2) {
          for (const wx of [-2.2, 2.2]) {
            const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), winMat);
            win.position.set(ob.x + wx, wy, faceZ);
            if (ob.z > 0) win.rotation.y = Math.PI;
            grp.add(win);
          }
        }
      } else if (ob.kind === 'cottage') {
        // Warm glowing valley cottage with pitched roof & welcoming golden windows
        const body = new THREE.Mesh(new THREE.BoxGeometry(ob.w, ob.h, ob.d), toon(0x362f58, 0x1e1b38, 0.2));
        body.position.set(ob.x, ob.h * 0.5, ob.z);
        body.castShadow = this.highQuality;
        body.receiveShadow = true;
        grp.add(body);
        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(Math.max(ob.w, ob.d) * 0.76, 3.6, 4),
          toon(0x1e2749, 0x3b2667, 0.25)
        );
        roof.rotation.y = Math.PI / 4;
        roof.position.set(ob.x, ob.h + 1.8, ob.z);
        grp.add(roof);
        const warmWinMat = new THREE.MeshBasicMaterial({ color: 0xffe478 });
        const winFront = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.8), warmWinMat);
        winFront.position.set(ob.x + 1.6, 2.8, ob.z - ob.d * 0.5 - 0.08);
        winFront.rotation.y = Math.PI;
        grp.add(winFront);
        const door = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.8), new THREE.MeshBasicMaterial({ color: 0xffd84d }));
        door.position.set(ob.x - 1.5, 1.45, ob.z - ob.d * 0.5 - 0.08);
        door.rotation.y = Math.PI;
        grp.add(door);
        const cottageGlow = new THREE.Mesh(
          new THREE.CircleGeometry(7.2, 24),
          new THREE.MeshBasicMaterial({
            color: 0xffd84d,
            transparent: true,
            opacity: 0.16,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        cottageGlow.rotation.x = -Math.PI / 2;
        cottageGlow.position.set(ob.x, 0.04, ob.z - ob.d * 0.45);
        grp.add(cottageGlow);
      } else if (ob.kind === 'glow_flora') {
        // Crystalline glowing yellow valley flora cluster
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(ob.w * 0.44, ob.w * 0.52, 0.55, 8),
          toon(0x2e2956, 0x1e1b4b, 0.25)
        );
        base.position.set(ob.x, 0.28, ob.z);
        grp.add(base);
        const crystalMat = toon(ob.accentColor ?? 0xffd84d, 0xffd84d, 0.9);
        const offsets: Array<[number, number, number, number]> = [
          [0, 0, 1.35, 0.42],
          [0.55, 0.35, 0.95, 0.28],
          [-0.5, -0.3, 1.05, 0.3],
          [-0.35, 0.5, 0.8, 0.24],
        ];
        for (const [ox, oz, ch, cr] of offsets) {
          const crys = new THREE.Mesh(new THREE.ConeGeometry(cr, ch, 5), crystalMat);
          crys.position.set(ob.x + ox, 0.45 + ch * 0.45, ob.z + oz);
          crys.rotation.z = ox * 0.25;
          crys.rotation.x = oz * 0.25;
          grp.add(crys);
        }
        const halo = new THREE.Mesh(
          new THREE.CircleGeometry(ob.w * 0.95, 16),
          new THREE.MeshBasicMaterial({
            color: 0xffd84d,
            transparent: true,
            opacity: 0.15,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        halo.rotation.x = -Math.PI / 2;
        halo.position.set(ob.x, 0.03, ob.z);
        grp.add(halo);
      } else if (ob.kind === 'lantern_post') {
        // Tall dark-navy wrought iron post with warm glowing golden valley lantern
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.16, ob.h, 8),
          toon(0x1e2749, 0x0f172a, 0.1)
        );
        post.position.set(ob.x, ob.h * 0.5, ob.z);
        grp.add(post);
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.46, 12, 8),
          new THREE.MeshBasicMaterial({ color: 0xffe478 })
        );
        orb.position.set(ob.x, ob.h + 0.15, ob.z);
        grp.add(orb);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.35, 8), toon(0x1e2749));
        cap.position.set(ob.x, ob.h + 0.62, ob.z);
        grp.add(cap);
        const pool = new THREE.Mesh(
          new THREE.CircleGeometry(4.2, 20),
          new THREE.MeshBasicMaterial({
            color: 0xffd84d,
            transparent: true,
            opacity: 0.17,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(ob.x, 0.035, ob.z);
        grp.add(pool);
      } else if (ob.kind === 'pillar') {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(ob.w, ob.h, ob.d), toon(ob.color, 0x1e1b4b, 0.25));
        pil.position.set(ob.x, ob.h * 0.5, ob.z);
        grp.add(pil);
        const rune = new THREE.Mesh(
          new THREE.BoxGeometry(ob.w + 0.08, 0.18, ob.d + 0.08),
          new THREE.MeshBasicMaterial({ color: ob.accentColor ?? 0xffd84d })
        );
        rune.position.set(ob.x, ob.h * 0.72, ob.z);
        grp.add(rune);
      }
    }
  }

  private rebuildCityProps(): void {
    while (this.cityPropGroup.children.length > 0) {
      this.cityPropGroup.remove(this.cityPropGroup.children[0]);
    }

    for (const ob of CITY_CROSSING_OBSTACLES) {
      if (ob.kind === 'building') continue;

      if (ob.kind === 'vending' && this.propTemplates.vending) {
        const inst = this.propTemplates.vending.clone(true);
        inst.position.set(ob.x, 0.24, ob.z);
        // Orient vending machine front toward the intersection
        if (ob.w < ob.d) {
          inst.rotation.y = ob.x > 0 ? Math.PI / 2 : -Math.PI / 2;
        } else {
          inst.rotation.y = ob.z > 0 ? 0 : Math.PI;
        }
        this.cityPropGroup.add(inst);
      } else if (ob.kind === 'planter' && this.propTemplates.planter) {
        const inst = this.propTemplates.planter.clone(true);
        inst.position.set(ob.x, 0.24, ob.z);
        this.cityPropGroup.add(inst);
      } else if (ob.kind === 'traffic_pole' && this.propTemplates.traffic_pole) {
        const inst = this.propTemplates.traffic_pole.clone(true);
        inst.position.set(ob.x, 0.2, ob.z);
        // Aim cantilever traffic light arm over the road
        if (ob.x < 0 && ob.z < 0) inst.rotation.y = 0;
        else if (ob.x > 0 && ob.z < 0) inst.rotation.y = -Math.PI / 2;
        else if (ob.x > 0 && ob.z > 0) inst.rotation.y = Math.PI;
        else inst.rotation.y = Math.PI / 2;
        this.cityPropGroup.add(inst);
      }
    }

    // Add 4 authentic Japanese Concrete Utility Poles with streetlights at outer sidewalk edges
    if (this.propTemplates.utility_pole) {
      const poleCoords: Array<[number, number, number]> = [
        [-10.2, -25.0, Math.PI],
        [10.2, -25.0, 0],
        [-10.2, 25.0, Math.PI],
        [10.2, 25.0, 0],
      ];
      for (const [px, pz, rot] of poleCoords) {
        const inst = this.propTemplates.utility_pole.clone(true);
        inst.position.set(px, 0.24, pz);
        inst.rotation.y = rot;
        this.cityPropGroup.add(inst);
      }
    }
  }

  // Only instantiate the weapon the fighter actually equips. Other equipment is
  // allocated on demand (including any future mid-match weapon switches).
  private ensureWeaponVisual(wid:WeaponId,characterId:FighterState['characterId'],weaponPivot:THREE.Object3D,weaponMeshes:FighterVisual['weaponMeshes'],weaponReleaseGroups:FighterVisual['weaponReleaseGroups']): THREE.Object3D {
    const existing=weaponMeshes[wid];if(existing)return existing;
      const tmpl = this.weaponTemplates[wid];
      let obj = tmpl ? tmpl.clone(true) : this.buildProceduralWeapon(wid);
      if(wid==='starchart'&&characterId==='aster'){
        const group=new THREE.Group();obj.name='StarChartOriginal';group.add(obj);
        const sword=new THREE.Group();sword.name='ShockSlicerSword';sword.visible=false;
        const blade=new THREE.Mesh(new THREE.BoxGeometry(.12,1.02,.08),new THREE.MeshBasicMaterial({color:0xd6e6ff}));
        blade.position.y=.62;const edge=new THREE.Mesh(new THREE.BoxGeometry(.045,1.06,.095),new THREE.MeshBasicMaterial({color:0xb8a8ff}));edge.position.set(.055,.64,0);
        const hilt=new THREE.Mesh(new THREE.BoxGeometry(.35,.065,.11),new THREE.MeshBasicMaterial({color:0xffcf66}));hilt.position.y=.08;
        const grip=new THREE.Mesh(new THREE.BoxGeometry(.09,.23,.08),new THREE.MeshStandardMaterial({color:0x252646}));grip.position.y=-.04;
        sword.add(blade,edge,hilt,grip);group.add(sword);obj=group;
      }
      obj.visible = true;
      obj.scale.setScalar(wid === 'stellarlantern' ? 1.18 : wid === 'phone' ? 0.95 : wid === 'railway' ? 1.08 : wid === 'laptop' ? 1.05 : 0.92);
      const rel = obj.getObjectByName('ReleaseGroup');
      if (rel) {
        rel.visible = false;
        weaponReleaseGroups[wid] = rel;
      }
      weaponPivot.add(obj);
      weaponMeshes[wid] = obj;
    return obj;
  }

  private createFighterVisual(f: FighterState): FighterVisual {
    const root = new THREE.Group();
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    const rig: FighterRig = {
      pelvis: null,
      torso: null,
      head: null,
      armL: null,
      armR: null,
      legL: null,
      legR: null,
    };

    const cDef = CHARACTERS[f.characterId];
    const app = cDef.appearance;

    if (this.fighterTemplate) {
      const clone = this.fighterTemplate.clone(true);
      clone.scale.set(app.scaleX, app.scaleY, app.scaleZ);
      clone.traverse((obj) => {
        if (obj.name === 'Pelvis') rig.pelvis = obj;
        else if (obj.name === 'TorsoPivot') rig.torso = obj;
        else if (obj.name === 'HeadPivot') rig.head = obj;
        else if (obj.name === 'ArmLPivot') rig.armL = obj;
        else if (obj.name === 'ArmRPivot') rig.armR = obj;
        else if (obj.name === 'LegLPivot') rig.legL = obj;
        else if (obj.name === 'LegRPivot') rig.legR = obj;

        if ((obj as THREE.Mesh).isMesh && !obj.userData.isOutline) {
          const m = obj as THREE.Mesh;
          const orig = m.material as THREE.MeshToonMaterial;
          if (!orig) return;
          const mat = orig.clone();
          if (mat.name.includes('Coat')) {
            mat.color.setHex(app.coatColor).lerp(new THREE.Color(0xffffff), 0.25);
          } else if (mat.name.includes('Accent')) {
            mat.color.setHex(app.accentColor);
            mat.emissive.setHex(app.accentColor);
            mat.emissiveIntensity = this.highQuality ? 1.25 : 0.85;
          } else if (mat.name.includes('Hair')) {
            mat.color.setHex(app.hairColor);
          }
          m.material = mat;
        }
      });
      bodyGroup.add(clone);
      this.attachCharacterOutfit(rig, bodyGroup, f.characterId);
    } else {
      const fallback = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.42, 0.9, 6, 10),
        new THREE.MeshToonMaterial({ color: app.coatColor, gradientMap: this.tex.toonGradient })
      );
      fallback.position.y = 0.9;
      bodyGroup.add(fallback);
    }

    // Weapon pivot attached to Right Hand if articulated, else right side of body (NORMAL PROGRAMMER & LIGHTBEARER cradle in front!)
    const weaponPivot = new THREE.Group();
    if (f.characterId === 'programmer') {
      weaponPivot.position.set(0, 1.16, 0.72);
      bodyGroup.add(weaponPivot);
    } else if (f.characterId === 'lightbearer') {
      weaponPivot.position.set(0, 0.96, 0.56);
      bodyGroup.add(weaponPivot);
    } else if (rig.armR) {
      weaponPivot.position.set(0.08, -0.54, 0.14);
      rig.armR.add(weaponPivot);
    } else {
      weaponPivot.position.set(0.54, 0.95, 0.28);
      bodyGroup.add(weaponPivot);
    }

    // Subtle soul-light ring orbiting slotted weapon
    const weaponSoulHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(0.85, 0.85),
      new THREE.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color: WEAPONS[f.weaponId].colorHex,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    weaponPivot.add(weaponSoulHalo);

    const weaponMeshes: Partial<Record<WeaponId, THREE.Object3D>> = {};
    const weaponReleaseGroups: Partial<Record<WeaponId, THREE.Object3D>> = {};
    this.ensureWeaponVisual(f.weaponId,f.characterId,weaponPivot,weaponMeshes,weaponReleaseGroups);

    if (f.characterId === 'rei') {
      const morphGrp = new THREE.Group();
      morphGrp.name = 'ReiAppMorphGroup';

      // 1. ACTION: Glowing Blue Digital Sword
      const actGrp = new THREE.Group();
      actGrp.name = 'rei_app_action';
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 1.35, 0.05),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 })
      );
      blade.position.set(0, 0.72, 0.35);
      blade.rotation.x = 0.55;
      const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.1), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
      hilt.position.set(0, 0.22, 0.14);
      actGrp.add(blade, hilt);

      // 2. SHOOTING: Cyan Digital Blaster
      const shtGrp = new THREE.Group();
      shtGrp.name = 'rei_app_shooting';
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.12, 0.78, 8),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.92 })
      );
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.12, 0.42);
      const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 6, 12), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
      muzzle.position.set(0, 0.12, 0.8);
      shtGrp.add(barrel, muzzle);

      // 3. RPG: Magic Staff & Floating Magic Circle
      const rpgGrp = new THREE.Group();
      rpgGrp.name = 'rei_app_rpg';
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.35, 8), new THREE.MeshBasicMaterial({ color: 0xa78bfa }));
      staff.position.set(0, 0.55, 0.22);
      staff.rotation.x = 0.32;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshBasicMaterial({ color: 0xe9d5ff }));
      orb.position.set(0, 1.22, 0.42);
      const mRing = new THREE.Mesh(
        new THREE.RingGeometry(0.24, 0.32, 16),
        new THREE.MeshBasicMaterial({ color: 0xa78bfa, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      mRing.position.set(0, 1.22, 0.42);
      rpgGrp.add(staff, orb, mRing);

      // 4. PUZZLE: 4-Color Floating Digital Blocks
      const pzlGrp = new THREE.Group();
      pzlGrp.name = 'rei_app_puzzle';
      const pCols = [0xf43f5e, 0x38bdf8, 0xfacc15, 0x34d399];
      pCols.forEach((c, idx) => {
        const blk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), new THREE.MeshBasicMaterial({ color: c }));
        const a = (idx / 4) * Math.PI * 2;
        blk.position.set(Math.cos(a) * 0.28, 0.32 + (idx % 2) * 0.22, 0.32 + Math.sin(a) * 0.18);
        pzlGrp.add(blk);
      });

      // 5. PLATFORMER: Emerald Jump Platform & Wing
      const pltGrp = new THREE.Group();
      pltGrp.name = 'rei_app_platformer';
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.36, 0.1, 10),
        new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.9 })
      );
      pad.position.set(0, 0.18, 0.38);
      const chev = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 4), new THREE.MeshBasicMaterial({ color: 0xa7f3d0 }));
      chev.position.set(0, 0.42, 0.38);
      pltGrp.add(pad, chev);

      // 6. RHYTHM: Pink Digital Speaker & Floating Note
      const rhyGrp = new THREE.Group();
      rhyGrp.name = 'rei_app_rhythm';
      const spk = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.22), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
      spk.position.set(0, 0.22, 0.34);
      const cone = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 6, 12), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      cone.position.set(0, 0.22, 0.46);
      const noteHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      noteHead.position.set(0.24, 0.52, 0.34);
      rhyGrp.add(spk, cone, noteHead);

      morphGrp.add(actGrp, shtGrp, rpgGrp, pzlGrp, pltGrp, rhyGrp);
      weaponPivot.add(morphGrp);

      // REI Protective Magic / Item Shield Bubble
      const reiShield = new THREE.Mesh(
        new THREE.SphereGeometry(1.18, 14, 12),
        new THREE.MeshBasicMaterial({
          color: 0xa78bfa,
          transparent: true,
          opacity: 0.26,
          wireframe: false,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      reiShield.name = 'ReiShieldBubble';
      reiShield.position.y = 1.05;
      reiShield.visible = false;
      root.add(reiShield);
    }

    // Expressive Translucent Floating Clone Soul Spirit!
    const soulOrb = new THREE.Group();
    const wColor =
      f.characterId === 'unknown' ? 0x1c060c : f.characterId === 'programmer' ? 0x38bdf8 : WEAPONS[f.weaponId].colorHex;
    const auraColor = f.characterId === 'unknown' ? 0xdc2626 : wColor;
    const soulBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 10),
      new THREE.MeshBasicMaterial({
        color: wColor,
        transparent: true,
        opacity: f.characterId === 'unknown' ? 0.9 : f.characterId === 'programmer' ? 0.68 : 0.78,
      })
    );
    soulBody.scale.set(1.0, 1.15, 0.95);

    // Floating wispy spirit tail
    const soulTail = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.36, 8),
      new THREE.MeshBasicMaterial({ color: auraColor, transparent: true, opacity: 0.55 })
    );
    soulTail.rotation.x = Math.PI;
    soulTail.position.y = -0.34;
    soulBody.add(soulTail);

    // Softly glowing spirit rim aura
    const soulAura = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 12, 10),
      new THREE.MeshBasicMaterial({
        color: auraColor,
        transparent: true,
        opacity: f.characterId === 'unknown' ? 0.42 : 0.25,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );

    // Expressive anime spirit face billboard
    const soulFace = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.tex.soulFaces[f.characterId === 'unknown' ? 'fierce' : 'idle'],
        transparent: true,
        depthWrite: false,
      })
    );
    soulFace.scale.setScalar(0.46);
    soulFace.position.set(0, 0.02, 0.26);

    // Weapon-specific hobby accessories for each Clone Soul
    const soulAccessories: Partial<Record<WeaponId, THREE.Group>> = {};
    const acc = this.buildSoulAccessory(f.weaponId);
    soulAccessories[f.weaponId] = acc;
    soulOrb.add(acc);

    soulOrb.add(soulBody, soulAura, soulFace);
    soulOrb.position.set(-0.85, 1.95, -0.35);
    // NULL has NO Clone Soul
    if (f.characterId === 'null') {
      soulOrb.visible = false;
    }
    root.add(soulOrb);

    // Translucent Hexagonal Water Guard Shield (Umbrella Skill 1)
    const parryShield = new THREE.Mesh(
      new THREE.SphereGeometry(1.52, 16, 12),
      new THREE.MeshBasicMaterial({
        map: this.tex.vfxParryShield,
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    parryShield.position.y = 1.05;
    parryShield.visible = false;
    root.add(parryShield);

    // Universal Parry Shield (Frontal translucent imaginary barrier, distinct from Umbrella guard)
    const universalParryShield = new THREE.Mesh(
      new THREE.CylinderGeometry(1.32, 1.32, 1.75, 16, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
      new THREE.MeshBasicMaterial({
        map: this.tex.vfxParryShield,
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.86,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    universalParryShield.position.set(0, 1.05, 0.2);
    universalParryShield.visible = false;
    bodyGroup.add(universalParryShield);

    // Weapon-specific Imagination Release (空想解放) transformation auras
    const releaseAuraGroups: Partial<Record<WeaponId, THREE.Group>> = {};
    // Release effects are created only when the ability is first activated.

    // --- Dynamic character-specific attachments (UNKNOWN / NULL / CLICK) ---
    let unknownCannon: THREE.Group | undefined;
    let unknownEyeMats: THREE.MeshBasicMaterial[] | undefined;
    let unknownGiantFists: THREE.Mesh[] | undefined;
    if (f.characterId === 'unknown') {
      // Expressive eyes on head (blue normally, glowing crimson in POSSESSED)
      const headParent = rig.head ?? bodyGroup;
      const eyeY = rig.head ? 0.14 : 1.66;
      const eyeMatL = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const eyeMatR = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.04, 0.03), eyeMatL);
      eyeL.position.set(-0.08, eyeY, 0.215);
      const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.04, 0.03), eyeMatR);
      eyeR.position.set(0.08, eyeY, 0.215);
      headParent.add(eyeL, eyeR);
      unknownEyeMats = [eyeMatL, eyeMatR];

      // Skill 1 mini fantasy cannon (starts blue, violently erodes into crimson-black before firing)
      unknownCannon = new THREE.Group();
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.24, 1.05, 10),
        new THREE.MeshToonMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9, gradientMap: this.tex.toonGradient })
      );
      barrel.name = 'CannonBarrel';
      barrel.rotation.x = Math.PI / 2;
      const muzzle = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.04, 6, 14),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
      );
      muzzle.name = 'CannonMuzzle';
      muzzle.position.z = 0.52;
      unknownCannon.add(barrel, muzzle);
      unknownCannon.position.set(0.55, 1.35, 0.65);
      unknownCannon.visible = false;
      bodyGroup.add(unknownCannon);

      // Giant crimson-black fantasy fists for POSSESSED state
      const fistMat = new THREE.MeshToonMaterial({
        color: 0x1c060c,
        emissive: 0xdc2626,
        emissiveIntensity: 0.85,
        gradientMap: this.tex.toonGradient,
      });
      const fistL = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.56), fistMat);
      const fistR = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.56), fistMat);
      if (rig.armL) {
        fistL.position.set(0, -0.58, 0.14);
        rig.armL.add(fistL);
      } else {
        fistL.position.set(-0.62, 1.05, 0.35);
        bodyGroup.add(fistL);
      }
      if (rig.armR) {
        fistR.position.set(0, -0.58, 0.14);
        rig.armR.add(fistR);
      } else {
        fistR.position.set(0.62, 1.05, 0.35);
        bodyGroup.add(fistR);
      }
      fistL.visible = false;
      fistR.visible = false;
      unknownGiantFists = [fistL, fistR];
    }

    let nullBlade: THREE.Group | undefined;
    let nullFist: THREE.Group | undefined;
    let nullShield: THREE.Group | undefined;
    let nullWings: THREE.Group | undefined;
    if (f.characterId === 'null') {
      const whiteMat = new THREE.MeshToonMaterial({
        color: 0xffffff,
        emissive: 0xe2e8f0,
        emissiveIntensity: 0.55,
        gradientMap: this.tex.toonGradient,
      });
      const crackMat = new THREE.MeshBasicMaterial({ color: 0x0f172a, wireframe: true });

      // Manifested white blade
      nullBlade = new THREE.Group();
      const bMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.45, 0.22), whiteMat);
      bMesh.position.y = 0.55;
      const bCrack = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.47, 0.24), crackMat);
      bCrack.position.y = 0.55;
      bCrack.name = 'CrackOverlay';
      bCrack.visible = false;
      nullBlade.add(bMesh, bCrack);
      nullBlade.visible = false;
      weaponPivot.add(nullBlade);

      // Manifested white fist gauntlet
      nullFist = new THREE.Group();
      const fMesh = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.62), whiteMat);
      const fCrack = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.57, 0.65), crackMat);
      fCrack.name = 'CrackOverlay';
      fCrack.visible = false;
      nullFist.add(fMesh, fCrack);
      nullFist.visible = false;
      weaponPivot.add(nullFist);

      // Manifested white frontal shield (Skill 1)
      nullShield = new THREE.Group();
      const sMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.12, 6), whiteMat);
      sMesh.rotation.x = Math.PI / 2;
      const sCrack = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 6), crackMat);
      sCrack.rotation.x = Math.PI / 2;
      sCrack.name = 'CrackOverlay';
      sCrack.visible = false;
      nullShield.add(sMesh, sCrack);
      nullShield.position.set(0, 1.1, 0.98);
      nullShield.visible = false;
      bodyGroup.add(nullShield);

      // Manifested white wings (Skill 2)
      nullWings = new THREE.Group();
      const wL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.52, 0.08), whiteMat);
      wL.position.set(-0.72, 0.25, -0.3);
      wL.rotation.z = 0.28;
      wL.rotation.y = -0.35;
      const wR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.52, 0.08), whiteMat);
      wR.position.set(0.72, 0.25, -0.3);
      wR.rotation.z = -0.28;
      wR.rotation.y = 0.35;
      const wCrack = new THREE.Group();
      wCrack.name = 'CrackOverlay';
      const wcL = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.55, 0.1), crackMat);
      wcL.position.copy(wL.position);
      wcL.rotation.copy(wL.rotation);
      const wcR = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.55, 0.1), crackMat);
      wcR.position.copy(wR.position);
      wcR.rotation.copy(wR.rotation);
      wCrack.add(wcL, wcR);
      wCrack.visible = false;
      nullWings.add(wL, wR, wCrack);
      nullWings.position.set(0, rig.torso ? 0.15 : 1.15, 0);
      nullWings.visible = false;
      (rig.torso ?? bodyGroup).add(nullWings);
    }

    let clickShield: THREE.Mesh | undefined;
    if (f.characterId === 'click') {
      clickShield = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.32, 1),
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          wireframe: true,
          transparent: true,
          opacity: 0.78,
        })
      );
      clickShield.position.y = 1.05;
      clickShield.visible = false;
      root.add(clickShield);
    }

    // Stun Warning Ring
    const stunRing = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 1.4),
      new THREE.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    stunRing.rotation.x = -Math.PI / 2;
    stunRing.position.y = 2.35;
    stunRing.visible = false;
    root.add(stunRing);

    // Charge Magic Circle under feet
    const chargeRing = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.6),
      new THREE.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color: 0xffffff,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    chargeRing.rotation.x = -Math.PI / 2;
    chargeRing.position.y = 0.08;
    chargeRing.visible = false;
    root.add(chargeRing);

    // IROHA Paint Mark vibrant splash ring around marked enemies
    const paintMarkRing = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 2.8),
      new THREE.MeshBasicMaterial({
        map: this.tex.vfxInkSplash,
        color: 0xe879f9,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    paintMarkRing.rotation.x = -Math.PI / 2;
    paintMarkRing.position.y = 0.11;
    paintMarkRing.visible = false;
    root.add(paintMarkRing);

    // Railway Ride Train (uses detailed prop_train_giant.glb scaled to ride size)
    let rideTrain: THREE.Object3D;
    if (this.propTemplates.train_giant) {
      rideTrain = this.propTemplates.train_giant.clone(true);
      rideTrain.scale.setScalar(0.28);
      rideTrain.position.y = 0.08;
    } else {
      rideTrain = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.75, 2.5),
        new THREE.MeshToonMaterial({ color: 0xfbbf24, gradientMap: this.tex.toonGradient })
      );
      rideTrain.position.y = 0.45;
    }
    rideTrain.visible = false;
    bodyGroup.add(rideTrain);

    // In-world floating HP bar for CPU / enemies (high-contrast border + bright fill)
    const hpBarBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.76, 0.24),
      new THREE.MeshBasicMaterial({ color: 0x090d1a, side: THREE.DoubleSide })
    );
    hpBarBg.position.set(0, 2.66, 0);
    hpBarBg.renderOrder = 14;
    const hpBarFill = new THREE.Mesh(
      new THREE.PlaneGeometry(1.64, 0.15),
      new THREE.MeshBasicMaterial({ color: f.isPlayer ? 0x34d399 : 0xff3b5c, side: THREE.DoubleSide })
    );
    hpBarFill.position.set(0, 2.66, 0.02);
    hpBarFill.renderOrder = 15;
    if (f.isPlayer) {
      hpBarBg.visible = false;
      hpBarFill.visible = false;
    }
    root.add(hpBarBg, hpBarFill);

    // Ground contact shadow disc for every fighter so silhouettes anchor cleanly on the street
    const contactShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.76, 20),
      new THREE.MeshBasicMaterial({ color: 0x050814, transparent: true, opacity: 0.42, depthWrite: false })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.032;
    root.add(contactShadow);

    // Tactical ground base ring (player = bright character/cyan ring, enemies = crisp crimson ring)
    let aimArrow: THREE.Mesh | null = null;
    if (f.isPlayer) {
      aimArrow = new THREE.Mesh(
        new THREE.RingGeometry(0.84, 1.06, 28),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false })
      );
      aimArrow.rotation.x = -Math.PI / 2;
      aimArrow.position.y = 0.055;
      root.add(aimArrow);
    } else {
      const isAlly = f.team === 0;
      const enemyRing = new THREE.Mesh(
        new THREE.RingGeometry(0.74, 0.90, 24),
        new THREE.MeshBasicMaterial({
          color: isAlly ? 0x38bdf8 : 0xf43f5e,
          transparent: true,
          opacity: isAlly ? 0.85 : 0.72,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      enemyRing.rotation.x = -Math.PI / 2;
      enemyRing.position.y = 0.048;
      root.add(enemyRing);
    }

    // Render Bug fake visual afterimages (does not alter actual hitbox)
    const bugGhosts = new THREE.Group();
    const gMat1 = new THREE.MeshBasicMaterial({ color: 0xa3e635, transparent: true, opacity: 0.42, wireframe: true });
    const gMat2 = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, wireframe: true });
    const gh1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.82, 4, 8), gMat1);
    gh1.position.set(-0.95, 0.92, 0.25);
    const gh2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.82, 4, 8), gMat2);
    gh2.position.set(0.95, 0.92, -0.25);
    bugGhosts.add(gh1, gh2);
    bugGhosts.visible = false;
    root.add(bugGhosts);

    // EDITOR manifested Dream Sword (visible during PITCH UP, CUT, 1024x, and MY STUDIO)
    let editorSword: THREE.Group | undefined;
    let editorFaceGlasses: THREE.Object3D | undefined;
    if (f.characterId === 'editor') {
      editorFaceGlasses = bodyGroup.getObjectByName('EditorFaceGlasses') ?? undefined;
      editorSword = new THREE.Group();
      const hilt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.045, 0.34, 8),
        new THREE.MeshToonMaterial({ color: 0x0f172a, gradientMap: this.tex.toonGradient })
      );
      hilt.position.y = -0.1;
      const guard = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.06, 0.1),
        new THREE.MeshToonMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 0.7, gradientMap: this.tex.toonGradient })
      );
      guard.position.y = 0.08;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 1.38, 0.05),
        new THREE.MeshBasicMaterial({ color: 0xc084fc })
      );
      blade.position.y = 0.8;
      const bladeEdge = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 1.44, 0.025),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending })
      );
      bladeEdge.position.y = 0.8;
      editorSword.add(hilt, guard, blade, bladeEdge);
      editorSword.rotation.x = Math.PI * 0.42;
      editorSword.visible = false;
      weaponPivot.add(editorSword);
    }

    let constTitanGroup: THREE.Group | undefined;
    let constTitanShield: THREE.Mesh | undefined;
    if (f.characterId === 'construction') {
      // Rideable Giant Block Robot — BLOCK TITAN (20s Ult)
      constTitanGroup = new THREE.Group();
      const tOrange = new THREE.MeshToonMaterial({ color: 0xf97316, gradientMap: this.tex.toonGradient });
      const tYellow = new THREE.MeshToonMaterial({ color: 0xfacc15, gradientMap: this.tex.toonGradient });
      const tDark = new THREE.MeshToonMaterial({ color: 0x1e293b, gradientMap: this.tex.toonGradient });
      const tVisor = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      const torso = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.5, 1.15), tOrange);
      torso.position.set(0, 1.9, 0);
      const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 1.24), tYellow);
      chestPlate.position.set(0, 1.98, 0.04);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.72, 0.82), tYellow);
      head.position.set(0, 3.0, 0);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.86), tVisor);
      visor.position.set(0, 3.04, 0.03);
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.55, 0.62), tOrange);
      armL.position.set(-1.12, 1.75, 0.28);
      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.55, 0.62), tOrange);
      armR.position.set(1.12, 1.75, 0.28);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.15, 0.68), tDark);
      legL.position.set(-0.44, 0.58, 0);
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.15, 0.68), tDark);
      legR.position.set(0.44, 0.58, 0);
      constTitanGroup.add(torso, chestPlate, head, visor, armL, armR, legL, legR);
      constTitanGroup.visible = false;
      bodyGroup.add(constTitanGroup);

      constTitanShield = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 2.2, 0.24),
        new THREE.MeshToonMaterial({
          color: 0xfacc15,
          emissive: 0xf97316,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.85,
          gradientMap: this.tex.toonGradient,
        })
      );
      constTitanShield.position.set(0, 1.7, 1.45);
      constTitanShield.visible = false;
      bodyGroup.add(constTitanShield);
    }

    let musicBeatRing: THREE.Mesh | undefined;
    if (f.characterId === 'musician') {
      musicBeatRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.22, 28),
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      musicBeatRing.rotation.x = -Math.PI / 2;
      musicBeatRing.position.y = 0.08;
      root.add(musicBeatRing);
    }

    return {
      root,
      bodyGroup,
      rig,
      weaponPivot,
      weaponMeshes,
      weaponReleaseGroups,
      weaponSoulHalo,
      soulOrb,
      soulBody,
      soulAura,
      soulFace,
      soulMood: f.characterId === 'unknown' ? 'fierce' : 'idle',
      soulAccessories,
      parryShield,
      universalParryShield,
      releaseAuraGroups,
      stunRing,
      chargeRing,
      paintMarkRing,
      rideTrain,
      hpBarBg,
      hpBarFill,
      aimArrow,
      activeWeaponId: f.weaponId,
      koTimer: 0,
      lastDashTrail: 0,
      unknownLeakTimer: 0,
      animTime: 0,
      unknownCannon,
      unknownEyeMats,
      unknownGiantFists,
      nullBlade,
      nullFist,
      nullShield,
      nullWings,
      clickShield,
      bugGhosts,
      editorSword,
      editorFaceGlasses,
      constTitanGroup,
      constTitanShield,
      musicBeatRing,
    };
  }

  private attachCharacterOutfit(rig: FighterRig, fallbackGroup: THREE.Group, charId: CharacterId): void {
    const cDef = CHARACTERS[charId];
    const app = cDef.appearance;
    const headParent = rig.head ?? fallbackGroup;
    const torsoParent = rig.torso ?? fallbackGroup;
    const headOffY = rig.head ? 0 : 1.52;
    const torsoOffY = rig.torso ? 0 : 1.05;

    const toon = (color: number, emissive = 0x000000, emInt = 0) =>
      new THREE.MeshToonMaterial({
        color,
        emissive,
        emissiveIntensity: emInt,
        gradientMap: this.tex.toonGradient,
      });

    if(app.outfitStyle==='aster_coat'){
      const tg=new THREE.Group();tg.position.y=torsoOffY;
      for(const side of [-1,1]){const lapel=new THREE.Mesh(new THREE.BoxGeometry(.095,.35,.045),toon(0x7b79bd));lapel.position.set(side*.12,.12,.25);lapel.rotation.z=side*.36;tg.add(lapel);}
      const badge=new THREE.Mesh(new THREE.OctahedronGeometry(.10),toon(0xffcf66,0xffcf66,.6));badge.position.set(0,.18,.28);tg.add(badge);

      torsoParent.add(tg);
    }else if(app.outfitStyle==='collector_jacket'){
      const tg=new THREE.Group();tg.position.y=torsoOffY;
      const strap=new THREE.Mesh(new THREE.BoxGeometry(.075,.53,.045),toon(0xe2b84d));strap.position.set(.04,.1,.25);strap.rotation.z=-.5;tg.add(strap);
      for(let i=0;i<3;i++){const badge=new THREE.Mesh(new THREE.CylinderGeometry(.063,.063,.03,12),toon([0xfbbf24,0x2dd4bf,0x60a5fa][i]));badge.rotation.x=Math.PI/2;badge.position.set(-.13,.23-i*.105,.265);tg.add(badge);}torsoParent.add(tg);
    }else if(app.outfitStyle==='patch_coat'||app.outfitStyle==='broom_apron'){
      const patch=app.outfitStyle==='patch_coat';const hg=new THREE.Group();hg.position.y=headOffY;
      if(patch){for(const x of [-.13,.13]){const lens=new THREE.Mesh(new THREE.BoxGeometry(.16,.10,.035),toon(0x38bdf8,0x38bdf8,.3));lens.position.set(x,.06,.235);hg.add(lens);}const band=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,.04),toon(0x203b50));band.position.set(0,.06,.24);hg.add(band);}else{const cap=new THREE.Mesh(new THREE.CylinderGeometry(.24,.26,.13,12),toon(0x6b492f));cap.position.y=.22;hg.add(cap);const brim=new THREE.Mesh(new THREE.BoxGeometry(.34,.035,.2),toon(0xeab308));brim.position.set(0,.17,.17);hg.add(brim);}headParent.add(hg);
      const tg=new THREE.Group();tg.position.y=torsoOffY;const bib=new THREE.Mesh(new THREE.BoxGeometry(.34,.38,.055),toon(patch?0x203b50:0xeab308));bib.position.set(0,.1,.24);tg.add(bib);for(let i=0;i<3;i++){const mark=new THREE.Mesh(new THREE.BoxGeometry(.19,.035,.025),toon(patch?0xa3e635:0x35594e,patch?0x38bdf8:0x34d399,.25));mark.position.set(0,.19-i*.105,.277);tg.add(mark);}torsoParent.add(tg);
    }else if (app.outfitStyle === 'bug_hoodie') {
      const hg=new THREE.Group();hg.position.y=headOffY;for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.085,.23+(i%3)*.055,.19),toon(i===1?0xa3e635:i===4?0xa855f7:0x20192b));m.position.set((i-3)*.075,.25+(i%2)*.05,.04);m.rotation.z=(3-i)*.13;hg.add(m);}headParent.add(hg);
      const tg=new THREE.Group();tg.position.y=torsoOffY;const hood=new THREE.Mesh(new THREE.TorusGeometry(.26,.075,8,16),toon(0x171321));hood.rotation.x=1.2;hood.position.set(0,.43,-.04);tg.add(hood);for(let i=0;i<6;i++){const patch=new THREE.Mesh(new THREE.BoxGeometry(.09+(i%3)*.04,.035,.035),toon(i%2?0xa3e635:0xa855f7,i%2?0xa3e635:0xa855f7,.5));patch.position.set((i%3-1)*.12,.05+Math.floor(i/3)*.15,.22);tg.add(patch);}const cubes=new THREE.Group();cubes.name='BugReleaseCubes';cubes.visible=false;for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(.13,.13,.13),toon(i%2?0xa3e635:0xa855f7,i%2?0xa3e635:0xa855f7,.8));const a=i*Math.PI/3;c.position.set(Math.cos(a)*.58,.25+Math.sin(a*2)*.16,Math.sin(a)*.58);cubes.add(c);}tg.add(cubes);torsoParent.add(tg);
    } else if (app.outfitStyle === 'volt_hoodie') {
      const hg=new THREE.Group();hg.position.y=headOffY;
      for(let i=0;i<5;i++){const spike=new THREE.Mesh(new THREE.ConeGeometry(.11,.38,4),toon(i%2?0x262934:0xfacc15));spike.position.set((i-2)*.11,.29+(.05*(2-Math.abs(i-2))),0);spike.rotation.z=(2-i)*.24;hg.add(spike);}headParent.add(hg);
      const tg=new THREE.Group();tg.position.y=torsoOffY;const hood=new THREE.Mesh(new THREE.TorusGeometry(.26,.08,8,16),toon(0x20242c));hood.rotation.x=1.2;hood.position.set(0,.44,-.04);tg.add(hood);
      for(let i=0;i<3;i++){const strip=new THREE.Mesh(new THREE.BoxGeometry(.12,.23,.05),toon(0xfacc15,0xfacc15,.4));strip.position.set(.035-i*.045,.2-i*.13,.24);strip.rotation.z=i===1?-.85:.45;tg.add(strip);}const pack=new THREE.Group();pack.name='VoltReleasePack';pack.visible=false;const casing=new THREE.Mesh(new THREE.BoxGeometry(.42,.53,.23),toon(0x20242c));casing.position.set(0,.21,-.29);pack.add(casing);for(let i=0;i<3;i++){const led=new THREE.Mesh(new THREE.BoxGeometry(.28,.045,.025),toon(0xfacc15,0xfacc15,1));led.position.set(0,.08+i*.12,-.42);pack.add(led);}tg.add(pack);torsoParent.add(tg);
      for(const arm of [rig.armR,rig.armL])if(arm){const cuff=new THREE.Mesh(new THREE.BoxGeometry(.17,.14,.17),toon(0xfacc15,0x67e8f9,.5));cuff.position.y=-.49;arm.add(cuff);}
    } else if (app.outfitStyle === 'tech_hoodie') {
      // REI: Cyber hoodie cowl + glowing cyan headset/visor + back tech pouch
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 8, 16, Math.PI), toon(app.accentColor, app.accentColor, 0.8));
      band.position.set(0, 0.16, 0);
      const earL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.11), toon(0x0f172a, app.accentColor, 0.45));
      earL.position.set(-0.24, 0.11, 0.01);
      const earR = earL.clone();
      earR.position.x = 0.24;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.05), toon(0x7dd3fc, 0x38bdf8, 1.0));
      visor.position.set(0, 0.15, 0.21);
      headGrp.add(band, earL, earR, visor);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const hood = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.085, 8, 16), toon(app.coatColor));
      hood.rotation.x = Math.PI * 0.42;
      hood.position.set(0, 0.46, -0.05);
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.14), toon(0x0f172a));
      pack.position.set(0, 0.24, -0.22);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.03), toon(app.accentColor, app.accentColor, 1.1));
      strip.position.set(0, 0.32, -0.3);
      torsoGrp.add(hood, pack, strip);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'rain_coat') {
      // SHIGURE: High rain collar capelet + aqua trim + raindrop hairpin
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const pin = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), toon(0x38bdf8, 0x38bdf8, 0.9));
      pin.scale.set(0.7, 1.25, 0.7);
      pin.position.set(0.22, 0.22, 0.14);
      headGrp.add(pin);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.48, 0.34, 12, 1, true), toon(app.coatColor));
      cape.position.set(0, 0.34, 0);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.028, 6, 18), toon(app.accentColor, app.accentColor, 0.75));
      trim.rotation.x = Math.PI / 2;
      trim.position.set(0, 0.18, 0);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.14, 12, 1, true), toon(0x274066));
      collar.position.set(0, 0.48, 0);
      torsoGrp.add(cape, trim, collar);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'traffic_vest') {
      // SIGNAL: Traffic warden peaked cap + neon-yellow reflective X-vest + red shoulder pads
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.14, 12), toon(0x1e293b));
      crown.position.set(0, 0.31, 0);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.18), toon(0x0f172a));
      brim.position.set(0, 0.25, 0.18);
      brim.rotation.x = 0.12;
      const badge = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.09, 3), toon(app.accentColor, app.accentColor, 0.9));
      badge.position.set(0, 0.31, 0.22);
      headGrp.add(crown, brim, badge);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const strapMat = toon(0xfacc15, 0xfacc15, 0.55);
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.32), strapMat);
      s1.position.set(0, 0.24, 0);
      s1.rotation.z = 0.55;
      const s2 = s1.clone();
      s2.rotation.z = -0.55;
      const padL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.24), toon(app.accentColor));
      padL.position.set(-0.32, 0.42, 0);
      const padR = padL.clone();
      padR.position.x = 0.32;
      torsoGrp.add(s1, s2, padL, padR);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'painter_smock') {
      // IROHA: Tilted artist beret + colorful flowing scarf + paint palette hip pouch
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.11, 14), toon(app.accentColor));
      beret.position.set(-0.04, 0.32, -0.02);
      beret.rotation.z = 0.24;
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), toon(0xf472b6, 0xf472b6, 0.6));
      pom.position.set(-0.08, 0.4, -0.02);
      headGrp.add(beret, pom);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.065, 8, 16), toon(0xf472b6, 0xf472b6, 0.35));
      scarf.rotation.x = Math.PI / 2;
      scarf.position.set(0, 0.44, 0);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.05), toon(0x38bdf8, 0x38bdf8, 0.35));
      tail.position.set(0.14, 0.22, -0.2);
      tail.rotation.x = 0.22;
      const pouch = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 10), toon(0xfbbf24));
      pouch.rotation.z = Math.PI / 2;
      pouch.position.set(-0.28, 0.06, 0.06);
      torsoGrp.add(scarf, tail, pouch);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'conductor_jacket') {
      // RAIL: Conductor peaked cap with gold band + brass epaulettes + amber scarf
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.14, 12), toon(0x1e2238));
      crown.position.set(0, 0.32, 0);
      const goldBand = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.23, 0.045, 12), toon(app.accentColor, app.accentColor, 0.65));
      goldBand.position.set(0, 0.27, 0);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.028, 0.17), toon(0x0f172a));
      brim.position.set(0, 0.25, 0.18);
      brim.rotation.x = 0.1;
      headGrp.add(crown, goldBand, brim);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const epL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.18), toon(app.accentColor, app.accentColor, 0.55));
      epL.position.set(-0.3, 0.45, 0);
      const epR = epL.clone();
      epR.position.x = 0.3;
      const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 16), toon(0xd97706));
      scarf.rotation.x = Math.PI / 2;
      scarf.position.set(0, 0.44, 0);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.04), toon(app.accentColor));
      tail.position.set(-0.12, 0.22, -0.21);
      tail.rotation.x = 0.26;
      torsoGrp.add(epL, epR, scarf, tail);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'boy_hoodie') {
      // UNKNOWN: Casual everyday boy hoodie resting on shoulders + drawstrings (no special battle suit)
      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const hoodRest = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.09, 8, 14), toon(app.coatColor));
      hoodRest.rotation.x = Math.PI * 0.44;
      hoodRest.position.set(0, 0.44, -0.07);
      const stringL = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.22, 6), toon(0xe2e8f0));
      stringL.position.set(-0.08, 0.30, 0.21);
      const stringR = stringL.clone();
      stringR.position.x = 0.08;
      torsoGrp.add(hoodRest, stringL, stringR);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'void_coat') {
      // NULL: Minimal monochrome black & white attire (NO halo, NO clone soul)
      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.27, 0.14, 10, 1, true), toon(0xf8fafc));
      collar.position.set(0, 0.46, 0);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.04), toon(0xf8fafc));
      trim.position.set(0, 0.24, 0.22);
      torsoGrp.add(collar, trim);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'prism_cape') {
      // MIRROR: Silver/white/black symmetric outfit + twin floating reflective glass shards
      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.16, 8, 1, true), toon(0xf8fafc, 0x94a3b8, 0.3));
      collar.position.set(0, 0.45, 0);
      const padL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.24), toon(0xcbd5e1, 0xe2e8f0, 0.4));
      padL.position.set(-0.31, 0.43, 0);
      const padR = padL.clone();
      padR.position.x = 0.31;
      const shardL = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), toon(0xe0f2fe, 0x67e8f9, 0.9));
      shardL.scale.set(0.6, 1.4, 0.3);
      shardL.position.set(-0.46, 0.52, -0.14);
      const shardR = shardL.clone();
      shardR.position.x = 0.46;
      torsoGrp.add(collar, padL, padR, shardL, shardR);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'cursor_jacket') {
      // CLICK: Black jacket + cyan & lime-green electronic visor and glowing collar
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.065, 0.05), toon(0x22d3ee, 0x22d3ee, 1.15));
      visor.position.set(0, 0.15, 0.21);
      const earDot = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), toon(0xa3e635, 0xa3e635, 1.1));
      earDot.position.set(0.24, 0.15, 0.04);
      headGrp.add(visor, earDot);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 6, 14), toon(0x0f172a, 0x22d3ee, 0.75));
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.45, 0);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.04), toon(0xa3e635, 0xa3e635, 1.0));
      stripe.position.set(0, 0.24, 0.22);
      torsoGrp.add(collar, stripe);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'coder_hoodie') {
      // NORMAL PROGRAMMER: Black hoodie with lime-green & cyan trim + over-ear headphones
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 8, 16, Math.PI), toon(0x111827, 0xa3e635, 0.65));
      band.position.set(0, 0.16, 0);
      const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.07, 12), toon(0x111827, 0x38bdf8, 0.7));
      earL.rotation.z = Math.PI / 2;
      earL.position.set(-0.24, 0.11, 0.01);
      const earR = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.07, 12), toon(0x111827, 0xa3e635, 0.7));
      earR.rotation.z = Math.PI / 2;
      earR.position.set(0.24, 0.11, 0.01);
      headGrp.add(band, earL, earR);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const hood = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.088, 8, 14), toon(0x111827));
      hood.rotation.x = Math.PI * 0.44;
      hood.position.set(0, 0.44, -0.06);
      const strL = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.24, 6), toon(0xa3e635, 0xa3e635, 0.85));
      strL.position.set(-0.08, 0.3, 0.22);
      const strR = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.24, 6), toon(0x38bdf8, 0x38bdf8, 0.85));
      strR.position.set(0.08, 0.3, 0.22);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.04), toon(0xa3e635, 0xa3e635, 0.9));
      trim.position.set(0, 0.04, 0.21);
      torsoGrp.add(hood, strL, strR, trim);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'creator_casual') {
      // EDITOR: Black-rimmed glasses (EditorFaceGlasses) + red/white/purple casual jacket + waist camera/edit rig
      const glassesGrp = new THREE.Group();
      glassesGrp.name = 'EditorFaceGlasses';
      glassesGrp.position.y = headOffY;
      const frameMat = toon(0x0f172a);
      const lensMat = new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.72 });
      const rimL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.095, 0.04), frameMat);
      rimL.position.set(-0.095, 0.14, 0.22);
      const rimR = rimL.clone();
      rimR.position.x = 0.095;
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.04), frameMat);
      bridge.position.set(0, 0.145, 0.225);
      const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.065, 0.046), lensMat);
      lensL.position.set(-0.095, 0.14, 0.222);
      const lensR = lensL.clone();
      lensR.position.x = 0.095;
      glassesGrp.add(rimL, rimR, bridge, lensL, lensR);
      headParent.add(glassesGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.075, 8, 14), toon(0xf8fafc));
      collar.rotation.x = Math.PI * 0.44;
      collar.position.set(0, 0.44, -0.04);
      const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.04), toon(0xf43f5e, 0xf43f5e, 0.75));
      stripeL.position.set(-0.14, 0.22, 0.21);
      const stripeR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.04), toon(0xa855f7, 0xa855f7, 0.75));
      stripeR.position.set(0.14, 0.22, 0.21);
      // Waist compact action camera + edit rig
      const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.12), toon(0x111827));
      camBody.position.set(-0.28, 0.04, 0.14);
      const camLens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.06, 10),
        toon(0xf43f5e, 0xf43f5e, 0.9)
      );
      camLens.rotation.x = Math.PI / 2;
      camLens.position.set(-0.28, 0.04, 0.21);
      torsoGrp.add(collar, stripeL, stripeR, camBody, camLens);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'cat_casual') {
      // CATTIA: White & pale-blue cardigan outfit, cat-ear headband with golden bell, cream bow & paw-print accents
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 8, 18, Math.PI), toon(0xf8fafc));
      band.position.set(0, 0.25, 0);
      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.22, 4), toon(0xfef3c7));
      earL.position.set(-0.16, 0.44, 0.02);
      earL.rotation.z = 0.26;
      const earInL = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 4), toon(0x93c5fd, 0x93c5fd, 0.7));
      earInL.position.set(-0.155, 0.43, 0.055);
      earInL.rotation.z = 0.26;
      const earR = earL.clone();
      earR.position.x = 0.16;
      earR.rotation.z = -0.26;
      const earInR = earInL.clone();
      earInR.position.x = 0.155;
      earInR.rotation.z = -0.26;
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), toon(0xfacc15, 0xfacc15, 0.45));
      bell.position.set(0.2, 0.34, 0.07);
      headGrp.add(band, earL, earInL, earR, earInR, bell);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const shawl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.18, 12), toon(0x93c5fd));
      shawl.position.set(0, 0.36, 0);
      const bow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), toon(0xfef3c7, 0xfef3c7, 0.3));
      bow.position.set(0, 0.34, 0.22);
      const skirtHem = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.16, 12), toon(0xf8fafc));
      skirtHem.position.set(0, -0.02, 0);
      torsoGrp.add(shawl, bow, skirtHem);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'animator_casual') {
      // ANIMATION: Yellow & black casual hoodie + pocket pencil & flipbook
      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 8, 14), toon(0xfacc15));
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.42;
      const pocketPad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.06), toon(0xfefce8));
      pocketPad.position.set(0.24, 0.04, 0.18);
      const pocketPencil = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 6), toon(0xfacc15));
      pocketPencil.position.set(0.30, 0.14, 0.19);
      pocketPencil.rotation.z = -0.22;
      torsoGrp.add(collar, pocketPad, pocketPencil);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'musician_street') {
      // MUSICIAN: Purple/cyan/black street jacket + over-ear studio headphones on head
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.036, 8, 18, Math.PI), toon(0x0f172a, 0x22d3ee, 0.4));
      band.position.set(0, 0.22, 0);
      const cupL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 12), toon(0xa855f7, 0x22d3ee, 0.55));
      cupL.rotation.z = Math.PI / 2;
      cupL.position.set(-0.26, 0.14, 0);
      const cupR = cupL.clone();
      cupR.position.x = 0.26;
      headGrp.add(band, cupL, cupR);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.055, 8, 14), toon(0x22d3ee, 0x22d3ee, 0.5));
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 0.42;
      torsoGrp.add(trim);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'builder_workwear') {
      // CONSTRUCTION: Orange & yellow workwear + yellow builder helmet + waist block pouch
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), toon(0xfacc15));
      helmet.position.set(0, 0.24, 0);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 14), toon(0xf97316));
      brim.position.set(0, 0.23, 0.04);
      headGrp.add(helmet, brim);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.38), toon(0xfacc15));
      strapL.position.set(-0.14, 0.22, 0);
      const strapR = strapL.clone();
      strapR.position.x = 0.14;
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.16), toon(0xf97316));
      pouch.position.set(-0.28, -0.02, 0.14);
      torsoGrp.add(strapL, strapR, pouch);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'bowling_shirt') {
      // BOWLER: Red & black sporty bowling shirt + orange racing stripes + athletic headband
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const headband = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 8, 16), toon(0xef4444, 0xf97316, 0.35));
      headband.rotation.x = Math.PI / 2;
      headband.position.set(0, 0.2, 0);
      headGrp.add(headband);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.38), toon(0xef4444));
      stripeL.position.set(-0.15, 0.22, 0);
      const stripeR = stripeL.clone();
      stripeR.position.x = 0.15;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 8, 14), toon(0xf97316));
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.44, 0);
      torsoGrp.add(stripeL, stripeR, collar);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'clockwork_coat') {
      // CHRONOS: Black & deep-green coat + golden pocket watch chain + floating back clock halo
      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const lapel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 8, 14), toon(0xeab308, 0xfacc15, 0.4));
      lapel.rotation.x = Math.PI / 2;
      lapel.position.set(0, 0.43, 0);
      const chain = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 6, 12, Math.PI), toon(0xfacc15, 0xeab308, 0.45));
      chain.position.set(0, 0.24, 0.19);
      chain.rotation.z = Math.PI;
      const backClock = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.025, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0.72 })
      );
      backClock.position.set(0, 0.36, -0.28);
      torsoGrp.add(lapel, chain, backClock);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'aquarium_dress') {
      // AQUARIUM: Breezy light-blue & white dress with translucent bubble hairpins and orange goldfish ribbon
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const bubble1 = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.85 })
      );
      bubble1.position.set(0.22, 0.24, 0.08);
      const bubble2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 })
      );
      bubble2.position.set(0.26, 0.16, 0.1);
      headGrp.add(bubble1, bubble2);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.16, 12), toon(0xe0f2fe));
      collar.position.set(0, 0.36, 0);
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), toon(0xfb923c, 0xfb923c, 0.35));
      ribbon.position.set(0, 0.34, 0.22);
      const skirtHem = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 0.22, 14), toon(0x38bdf8));
      skirtHem.position.set(0, -0.04, 0);
      torsoGrp.add(collar, ribbon, skirtHem);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'demolition_gear') {
      // CRUSHER: Yellow/black/red demolition hard hat + safety harness X-straps + waist toolbox belt
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.29, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), toon(0xfacc15));
      helmet.position.set(0, 0.24, 0);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.045, 14), toon(0x18181b));
      brim.position.set(0, 0.23, 0.04);
      const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.10, 0.05), toon(0xef4444, 0xef4444, 0.4));
      emblem.position.set(0, 0.34, 0.24);
      headGrp.add(helmet, brim, emblem);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.40), toon(0xef4444));
      strapL.position.set(-0.13, 0.22, 0);
      strapL.rotation.z = 0.26;
      const strapR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.40), toon(0xef4444));
      strapR.position.set(0.13, 0.22, 0);
      strapR.rotation.z = -0.26;
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.11, 12), toon(0xfacc15));
      belt.position.set(0, 0.0, 0);
      const toolboxHip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.16), toon(0xef4444));
      toolboxHip.position.set(-0.29, 0.02, 0.12);
      torsoGrp.add(strapL, strapR, belt, toolboxHip);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'lab_coat') {
      // CHEMIST: White lab-coat collar, forehead cyan/magenta safety goggles, and colorful test-tube belt
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const goggleL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.08), toon(0x22d3ee, 0x22d3ee, 0.45));
      goggleL.position.set(-0.10, 0.25, 0.22);
      const goggleR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.08), toon(0xec4899, 0xec4899, 0.45));
      goggleR.position.set(0.10, 0.25, 0.22);
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.025, 6, 14), toon(0xf8fafc));
      strap.rotation.x = Math.PI / 2;
      strap.position.set(0, 0.25, 0);
      headGrp.add(goggleL, goggleR, strap);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.16, 12), toon(0xf8fafc));
      collar.position.set(0, 0.36, 0);
      const coatHem = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.38, 0.24, 14), toon(0xf8fafc));
      coatHem.position.set(0, -0.05, 0);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.28, 0.07, 12), toon(0x84cc16));
      belt.position.set(0, 0.05, 0);
      const tRed = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 8), toon(0xec4899, 0xec4899, 0.4));
      tRed.position.set(0.24, 0.06, 0.14);
      const tBlue = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 8), toon(0x22d3ee, 0x22d3ee, 0.4));
      tBlue.position.set(0.16, 0.06, 0.20);
      torsoGrp.add(collar, coatHem, belt, tRed, tBlue);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'prankster_hoodie') {
      // MOUSETRAP: Sideways amber prankster cap with purple spring antenna + dark charcoal hoodie & orange gadget pouch
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), toon(0xf59e0b));
      cap.position.set(0, 0.24, 0);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.16), toon(0x1c1917));
      brim.position.set(0.20, 0.23, 0.04);
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 8), toon(0xa855f7, 0xa855f7, 0.45));
      antenna.position.set(0, 0.46, 0);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), toon(0xf97316, 0xf97316, 0.6));
      tip.position.set(0, 0.56, 0);
      headGrp.add(cap, brim, antenna, tip);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const hood = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 12), toon(0xf97316));
      hood.rotation.x = Math.PI / 2;
      hood.position.set(0, 0.34, -0.04);
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.12), toon(0xf59e0b));
      pouch.position.set(0.24, 0.04, 0.14);
      torsoGrp.add(hood, pouch);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'gadget_vest') {
      // SWITCH: Metallic silver headband with cyan LED + crimson-white gadget vest & chest red button emblem
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 6, 14), toon(0xcbd5e1));
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 0.25, 0);
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), toon(0x22d3ee, 0x22d3ee, 0.7));
      led.position.set(0, 0.25, 0.25);
      headGrp.add(band, led);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const btnBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.05, 12), toon(0xcbd5e1));
      btnBase.rotation.x = Math.PI / 2;
      btnBase.position.set(0, 0.18, 0.24);
      const btnRed = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), toon(0xef4444, 0xef4444, 0.65));
      btnRed.rotation.x = Math.PI / 2;
      btnRed.position.set(0, 0.18, 0.27);
      const padL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.22), toon(0xcbd5e1));
      padL.position.set(-0.32, 0.32, 0);
      const padR = padL.clone();
      padR.position.x = 0.32;
      torsoGrp.add(btnBase, btnRed, padL, padR);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'slime_parka') {
      // SLIME: Mint translucent slime hair-drop clip + oversized mint-white parka with pastel pink ribbon
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), toon(0xf472b6, 0xf472b6, 0.45));
      drop.position.set(-0.18, 0.29, 0.16);
      const drop2 = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), toon(0x34d399, 0x34d399, 0.45));
      drop2.position.set(0.18, 0.29, 0.14);
      headGrp.add(drop, drop2);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.34, 0.15, 12), toon(0x34d399, 0x34d399, 0.25));
      collar.position.set(0, 0.35, 0);
      const bow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.07), toon(0xf472b6));
      bow.position.set(0, 0.26, 0.24);
      const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.40, 0.22, 14), toon(0xecfdf5));
      hem.position.set(0, -0.05, 0);
      torsoGrp.add(collar, bow, hem);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'designer_apron') {
      // CARD MAKER: Indigo-cream designer coat, golden hairpin, and floating belt cards
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.04), toon(0xf59e0b, 0xf59e0b, 0.5));
      pin.position.set(0.16, 0.26, 0.20);
      headGrp.add(pin);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const scarf = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.32, 0.14, 12), toon(0xfef9c3));
      scarf.position.set(0, 0.34, 0);
      const cardL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.02), toon(0xfef9c3, 0x6366f1, 0.35));
      cardL.position.set(-0.28, 0.04, 0.14);
      const cardR = cardL.clone();
      cardR.position.x = 0.28;
      torsoGrp.add(scarf, cardL, cardR);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'duelist_coat') {
      // DUELIST: High-collar navy-gold duelist coat, crimson lapel, and glowing cyan mana crystal brooch
      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.26, 0.22, 12, 1, true), toon(0x1e1b4b, 0xeab308, 0.25));
      collar.position.set(0, 0.38, -0.02);
      const coatHem = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.42, 0.32, 14), toon(0x1e1b4b));
      coatHem.position.set(0, -0.08, 0);
      const brooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), toon(0x38bdf8, 0x38bdf8, 0.7));
      brooch.position.set(0, 0.20, 0.26);
      const goldTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.06, 12), toon(0xeab308, 0xeab308, 0.35));
      goldTrim.position.set(0, 0.04, 0);
      torsoGrp.add(collar, coatHem, brooch, goldTrim);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'aero_runner') {
      // STRIDER: Aero visor headband, sleek navy-cyan-orange runner collar, and glowing cyan propulsion shoe soles!
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.14), toon(0x0f172a, 0x06b6d4, 0.55));
      visor.position.set(0, 0.14, 0.19);
      const visorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.04), toon(0x22d3ee, 0x22d3ee, 0.95));
      visorGlow.position.set(0, 0.14, 0.25);
      headGrp.add(visor, visorGlow);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const aeroCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.12, 12), toon(0x0f172a, 0x06b6d4, 0.35));
      aeroCollar.position.set(0, 0.35, 0);
      const vStripe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.06), toon(0xf97316, 0xf97316, 0.65));
      vStripe.position.set(0, 0.16, 0.22);
      const soleL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.32), toon(0x22d3ee, 0x06b6d4, 0.95));
      soleL.position.set(-0.14, -0.78, 0.04);
      const soleR = soleL.clone();
      soleR.position.x = 0.14;
      const heelL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 8), toon(0xf97316, 0xf97316, 0.9));
      heelL.rotation.x = Math.PI / 2;
      heelL.position.set(-0.14, -0.74, -0.14);
      const heelR = heelL.clone();
      heelR.position.x = 0.14;
      torsoGrp.add(aeroCollar, vStripe, soleL, soleR, heelL, heelR);
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'pop_soda') {
      // DRINKER: Pop colorful backwards cap, sky-blue/orange/lemon street collar, and 6 colorful mini drink bottles clipped on waist belt!
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      const capCrown = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
        toon(0xf97316, 0xf97316, 0.25)
      );
      capCrown.position.set(0, 0.12, 0);
      const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.20), toon(0xfef08a, 0xf97316, 0.2));
      capBrim.position.set(0, 0.14, -0.22);
      headGrp.add(capCrown, capBrim);
      headParent.add(headGrp);

      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const popCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.11, 12), toon(0xfef08a, 0xf97316, 0.25));
      popCollar.position.set(0, 0.34, 0);
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.08, 14), toon(0x0f172a, 0x38bdf8, 0.2));
      belt.position.set(0, -0.04, 0);
      torsoGrp.add(popCollar, belt);

      // 6 colorful drink bottles clipped around the waist belt (Cola, Soda, Orange, Milk, Grape, Melon)
      const bottleColors = [0xdc2626, 0x38bdf8, 0xf97316, 0xf8fafc, 0xa855f7, 0x22c55e];
      for (let bi = 0; bi < 6; bi++) {
        const ang = (bi / 6) * Math.PI * 2 + 0.3;
        const bCol = bottleColors[bi];
        const bMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.036, 0.04, 0.16, 8),
          toon(bCol, bCol, 0.45)
        );
        bMesh.position.set(Math.cos(ang) * 0.32, -0.05, Math.sin(ang) * 0.32);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 6), toon(0xffffff, 0xffffff, 0.2));
        cap.position.set(Math.cos(ang) * 0.32, 0.045, Math.sin(ang) * 0.32);
        torsoGrp.add(bMesh, cap);
      }
      torsoParent.add(torsoGrp);
    } else if (app.outfitStyle === 'celestial_cloak') {
      // LIGHTBEARER: Small celestial traveler in star-patterned navy/purple cloak, pointed star-hood, glowing golden eyes, long flowing scarf!
      const headGrp = new THREE.Group();
      headGrp.position.y = headOffY;
      // Large wide-brimmed navy & purple celestial traveler hat/hood
      const brim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.44, 0.48, 0.05, 16),
        toon(0x1e2749, 0x5c3c92, 0.25)
      );
      brim.position.set(0, 0.14, 0);
      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
        toon(0x1e2749, 0x3b2667, 0.25)
      );
      crown.position.set(0, 0.15, 0);
      const hatBand = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.025, 6, 16),
        toon(0xffd84d, 0xffd84d, 0.65)
      );
      hatBand.rotation.x = Math.PI / 2;
      hatBand.position.set(0, 0.17, 0);
      // Pointed star-ear tufts on hood
      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), toon(0x28325e, 0x5c3c92, 0.22));
      earL.position.set(-0.20, 0.38, 0.02);
      earL.rotation.z = 0.28;
      const earR = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), toon(0x28325e, 0x5c3c92, 0.22));
      earR.position.set(0.20, 0.38, 0.02);
      earR.rotation.z = -0.28;
      // Glowing warm golden eyes
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffd84d });
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), eyeMat);
      eyeL.position.set(-0.085, 0.03, 0.22);
      const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), eyeMat);
      eyeR.position.set(0.085, 0.03, 0.22);
      headGrp.add(brim, crown, hatBand, earL, earR, eyeL, eyeR);
      headParent.add(headGrp);

      // Star-patterned navy/purple cloak & long flowing scarf
      const torsoGrp = new THREE.Group();
      torsoGrp.position.y = torsoOffY;
      const cloak = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.72, 12, 1, true),
        toon(0x1e2749, 0x3b2667, 0.25)
      );
      cloak.position.set(0, 0.0, -0.02);
      // Tiny golden star accents on cloak
      const starMat = new THREE.MeshBasicMaterial({ color: 0xffd84d });
      for (const [sx, sy, sz] of [
        [-0.22, -0.14, 0.22],
        [0.22, -0.16, 0.20],
        [0, -0.22, -0.32],
        [-0.26, -0.04, -0.20],
        [0.25, -0.08, -0.22],
      ]) {
        const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), starMat);
        st.position.set(sx, sy, sz);
        torsoGrp.add(st);
      }
      // Long flowing indigo scarf wrapped around neck + trailing tail
      const scarfCollar = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.065, 8, 16),
        toon(0x313e75, 0x5c3c92, 0.25)
      );
      scarfCollar.rotation.x = Math.PI / 2;
      scarfCollar.position.set(0, 0.34, 0.02);
      const scarfTail = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.56, 0.055),
        toon(0x283566, 0x5c3c92, 0.2)
      );
      scarfTail.name = 'LightbearerScarfTail';
      scarfTail.position.set(0.14, 0.04, -0.24);
      scarfTail.rotation.x = 0.24;
      torsoGrp.add(cloak, scarfCollar, scarfTail);
      torsoParent.add(torsoGrp);
    }
  }

  private buildReleaseAura(wid: WeaponId): THREE.Group {
    const grp = new THREE.Group();
    const wColor = WEAPONS[wid].colorHex;
    const baseRing = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 2.8),
      new THREE.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color: wColor,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    baseRing.name = 'AuraBase';
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = 0.1;
    grp.add(baseRing);

    const orbit = new THREE.Group();
    orbit.name = 'AuraOrbit';
    grp.add(orbit);

    if (wid === 'phone') {
      // Floating holographic game windows/weapons
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const win = new THREE.Mesh(
          new THREE.PlaneGeometry(0.7, 0.48),
          new THREE.MeshBasicMaterial({
            map: this.tex.domainGame,
            color: i % 2 === 0 ? 0x38bdf8 : 0xa3e635,
            transparent: true,
            opacity: 0.85,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        win.position.set(Math.cos(a) * 1.25, 1.35 + (i % 2) * 0.25, Math.sin(a) * 1.25);
        win.rotation.y = -a;
        orbit.add(win);
      }
    } else if (wid === 'umbrella') {
      // Swirling water currents + floating mini raincloud
      const cloud = new THREE.Mesh(
        new THREE.CylinderGeometry(0.82, 0.96, 0.26, 12),
        new THREE.MeshBasicMaterial({
          color: 0x60a5fa,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        })
      );
      cloud.position.y = 2.65;
      grp.add(cloud);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const drop = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: this.tex.vfxWaterDrop, color: 0x7dd3fc, transparent: true, opacity: 0.9 })
        );
        drop.position.set(Math.cos(a) * 1.15, 1.15, Math.sin(a) * 1.15);
        drop.scale.setScalar(0.45);
        orbit.add(drop);
      }
    } else if (wid === 'stopsign') {
      // Floating orbiting STOP traffic signs
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const sign = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: this.tex.shardByWeapon.stopsign, transparent: true, opacity: 0.95 })
        );
        sign.position.set(Math.cos(a) * 1.3, 1.45, Math.sin(a) * 1.3);
        sign.scale.setScalar(0.62);
        orbit.add(sign);
      }
    } else if (wid === 'paintbrush') {
      // Rainbow-glowing orbiting paint orbs
      const cols = [0xf43f5e, 0xfbbf24, 0x34d399, 0x38bdf8, 0xc084fc];
      cols.forEach((c, i) => {
        const a = (i / cols.length) * Math.PI * 2;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.16, 8, 8),
          new THREE.MeshBasicMaterial({ color: c })
        );
        orb.position.set(Math.cos(a) * 1.2, 1.2 + Math.sin(i * 1.5) * 0.25, Math.sin(a) * 1.2);
        orbit.add(orb);
      });
    } else if (wid === 'railway') {
      // Glowing golden rail ring + electric sparks
      const railRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.25, 0.06, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
      );
      railRing.rotation.x = Math.PI / 2;
      railRing.position.y = 0.24;
      orbit.add(railRing);
    } else if (wid === 'enigma') {
      // UNKNOWN: Crimson-black leaking soul energy shards
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const shard = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.2, 0),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xdc2626 : 0x1c060c, wireframe: i % 2 === 1 })
        );
        shard.position.set(Math.cos(a) * 1.35, 1.35 + (i % 2) * 0.25, Math.sin(a) * 1.35);
        orbit.add(shard);
      }
    } else if (wid === 'eraser') {
      // NULL uses Imagination Switch instead of Release, minimal white rings if ever shown
      const r1 = new THREE.Mesh(
        new THREE.TorusGeometry(1.18, 0.04, 6, 24),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      r1.rotation.x = Math.PI / 2;
      r1.position.y = 0.85;
      orbit.add(r1);
    } else if (wid === 'handmirror') {
      // MIRROR: Orbiting silver-white mirror panes
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const pane = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.56, 0.05),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf8fafc : 0x67e8f9, transparent: true, opacity: 0.88 })
        );
        pane.position.set(Math.cos(a) * 1.25, 1.25, Math.sin(a) * 1.25);
        pane.rotation.y = -a;
        orbit.add(pane);
      }
    } else if (wid === 'mouse') {
      // CLICK: Orbiting cyan & lime cursor pointers
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const ptr = new THREE.Mesh(
          new THREE.ConeGeometry(0.14, 0.38, 4),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x22d3ee : 0xa3e635 })
        );
        ptr.position.set(Math.cos(a) * 1.25, 1.3, Math.sin(a) * 1.25);
        ptr.rotation.x = Math.PI / 2;
        ptr.rotation.z = -a;
        orbit.add(ptr);
      }
    } else if (wid === 'laptop') {
      // NORMAL PROGRAMMER VERSION UPDATE v2.0.0: Orbiting glowing terminal/code windows & digital halo
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const win = new THREE.Mesh(
          new THREE.BoxGeometry(0.56, 0.36, 0.04),
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xa3e635 : 0x38bdf8,
            transparent: true,
            opacity: 0.78,
            wireframe: i % 2 === 1,
          })
        );
        win.position.set(Math.cos(a) * 1.32, 1.32 + (i % 2) * 0.25, Math.sin(a) * 1.32);
        win.rotation.y = -a;
        orbit.add(win);
      }
    } else if (wid === 'glasses') {
      // EDITOR MY STUDIO: Orbiting warm purple/rose video-editing timeline clips & playhead bars
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const clip = new THREE.Mesh(
          new THREE.BoxGeometry(0.52, 0.2, 0.04),
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xa855f7 : 0xf43f5e,
            transparent: true,
            opacity: 0.82,
          })
        );
        clip.position.set(Math.cos(a) * 1.3, 1.25 + (i % 2) * 0.24, Math.sin(a) * 1.3);
        clip.rotation.y = -a;
        orbit.add(clip);
      }
    }
    return grp;
  }

  private buildSoulAccessory(wid: WeaponId): THREE.Group {
    const grp = new THREE.Group();
    if (wid === 'phone') {
      // Floating glowing retro pixel cubes
      const matC = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const matL = new THREE.MeshBasicMaterial({ color: 0xa3e635 });
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), matL);
      c1.position.set(-0.26, 0.28, 0);
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), matC);
      c2.position.set(0.26, 0.24, 0.05);
      grp.add(c1, c2);
    } else if (wid === 'umbrella') {
      // Floating aqua water droplets
      const sp1 = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.vfxWaterDrop, transparent: true }));
      sp1.position.set(-0.30, 0.22, 0);
      sp1.scale.setScalar(0.24);
      const sp2 = sp1.clone();
      sp2.position.set(0.30, 0.12, 0);
      sp2.scale.setScalar(0.18);
      grp.add(sp1, sp2);
    } else if (wid === 'stopsign') {
      // Mini floating triangular STOP badge
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.shardByWeapon.stopsign, transparent: true }));
      sp.position.set(0, 0.42, 0);
      sp.scale.setScalar(0.34);
      grp.add(sp);
    } else if (wid === 'paintbrush') {
      // Floating rainbow paint droplets
      const cols = [0xf43f5e, 0xfbbf24, 0x38bdf8, 0xc084fc];
      cols.forEach((c, i) => {
        const a = (i / cols.length) * Math.PI * 2;
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), new THREE.MeshBasicMaterial({ color: c }));
        orb.position.set(Math.cos(a) * 0.36, 0.24, Math.sin(a) * 0.36);
        grp.add(orb);
      });
    } else if (wid === 'railway') {
      // Floating train ticket & golden wheel halo
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.shardByWeapon.railway, transparent: true }));
      sp.position.set(0.28, 0.26, 0);
      sp.scale.setScalar(0.30);
      const wheel = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.03, 6, 12),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
      );
      wheel.position.set(0, 0.42, 0);
      wheel.rotation.x = Math.PI / 2;
      grp.add(sp, wheel);
    } else if (wid === 'enigma') {
      // UNKNOWN rogue soul: jagged crimson energy horns
      const hornL = new THREE.Mesh(
        new THREE.ConeGeometry(0.08, 0.26, 5),
        new THREE.MeshBasicMaterial({ color: 0xdc2626 })
      );
      hornL.position.set(-0.18, 0.32, 0);
      hornL.rotation.z = 0.35;
      const hornR = hornL.clone();
      hornR.position.x = 0.18;
      hornR.rotation.z = -0.35;
      grp.add(hornL, hornR);
    } else if (wid === 'eraser') {
      // NULL has no Clone Soul
    } else if (wid === 'handmirror') {
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14, 0),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
      );
      crystal.scale.set(0.75, 1.35, 0.75);
      crystal.position.set(0, 0.44, 0);
      grp.add(crystal);
    } else if (wid === 'mouse') {
      const ptr = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.28, 4),
        new THREE.MeshBasicMaterial({ color: 0xa3e635 })
      );
      ptr.position.set(0, 0.44, 0);
      ptr.rotation.z = -0.35;
      grp.add(ptr);
    } else if (wid === 'laptop') {
      // NORMAL PROGRAMMER Clone Soul (Lint): Dark-rimmed glasses + floating debug windows!
      const gMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.03), gMat);
      lensL.position.set(-0.09, 0.04, 0.29);
      const lensR = lensL.clone();
      lensR.position.x = 0.09;
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.03), gMat);
      bridge.position.set(0, 0.04, 0.29);
      const dbgWin1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.18, 0.02),
        new THREE.MeshBasicMaterial({ color: 0xa3e635, transparent: true, opacity: 0.75 })
      );
      dbgWin1.position.set(-0.36, 0.24, 0);
      dbgWin1.rotation.y = 0.35;
      const dbgWin2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.16, 0.02),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
      );
      dbgWin2.position.set(0.36, 0.14, 0.04);
      dbgWin2.rotation.y = -0.35;
      grp.add(lensL, lensR, bridge, dbgWin1, dbgWin2);
    } else if (wid === 'glasses') {
      // EDITOR Clone Soul (テロップ): Floating video-editing timeline tracks & red playhead
      const track1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.08, 0.02),
        new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.82 })
      );
      track1.position.set(-0.34, 0.26, 0.02);
      track1.rotation.y = 0.28;
      const track2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.08, 0.02),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.82 })
      );
      track2.position.set(0.34, 0.16, 0.04);
      track2.rotation.y = -0.28;
      const playhead = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.28, 0.03),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      playhead.position.set(-0.28, 0.26, 0.05);
      grp.add(track1, track2, playhead);
    } else if (wid === 'catheadband') {
      // CATTIA Cat Clone Soul (ルナ): Glowing translucent pale-blue & white kitten ears + expressive wagging tail
      const earMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.9 });
      const inMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.95 });
      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 4), earMat);
      earL.name = 'CatSoulEarL';
      earL.position.set(-0.16, 0.30, 0);
      earL.rotation.z = 0.28;
      const earR = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 4), earMat);
      earR.name = 'CatSoulEarR';
      earR.position.set(0.16, 0.30, 0);
      earR.rotation.z = -0.28;
      const innerL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 4), inMat);
      innerL.position.set(-0.155, 0.29, 0.03);
      innerL.rotation.z = 0.28;
      const innerR = innerL.clone();
      innerR.position.x = 0.155;
      innerR.rotation.z = -0.28;
      const tailGrp = new THREE.Group();
      tailGrp.name = 'CatSoulTail';
      tailGrp.position.set(0, -0.04, -0.24);
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.36, 8), earMat);
      t1.position.set(0, 0.12, -0.10);
      t1.rotation.x = -0.65;
      const tTip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), inMat);
      tTip.position.set(0, 0.28, -0.20);
      tailGrp.add(t1, tTip);
      grp.add(earL, earR, innerL, innerR, tailGrp);
    } else if (wid === 'flipbook') {
      // ANIMATION Soul (コマ): Floating cel animation frame & yellow pencil halo
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.34, 0.03),
        new THREE.MeshBasicMaterial({ color: 0xfefce8, transparent: true, opacity: 0.9 })
      );
      frame.position.set(0, 0.32, -0.06);
      const border = new THREE.Mesh(
        new THREE.BoxGeometry(0.49, 0.37, 0.04),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, wireframe: true })
      );
      border.position.copy(frame.position);
      const pencil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.42, 6),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      pencil.position.set(0.30, 0.16, 0.04);
      pencil.rotation.z = -0.45;
      grp.add(frame, border, pencil);
    } else if (wid === 'headphones') {
      // MUSICIAN Soul (ビート): Floating cyan headphones halo + musical note
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.03, 6, 16, Math.PI),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee })
      );
      arc.position.set(0, 0.14, 0);
      const noteHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee })
      );
      noteHead.position.set(0.32, 0.24, 0);
      const noteStem = new THREE.Mesh(
        new THREE.BoxGeometry(0.035, 0.28, 0.035),
        new THREE.MeshBasicMaterial({ color: 0xa855f7 })
      );
      noteStem.position.set(0.37, 0.38, 0);
      grp.add(arc, noteHead, noteStem);
    } else if (wid === 'blocks') {
      // CONSTRUCTION Soul (タテル): Mini yellow safety helmet + orbiting toy block
      const helm = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      helm.position.set(0, 0.22, 0);
      const brim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.035, 12),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      brim.position.set(0, 0.22, 0.04);
      const miniBlock = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.16, 0.16),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      miniBlock.position.set(0.34, 0.12, 0);
      grp.add(helm, brim, miniBlock);
    } else if (wid === 'bowling') {
      // BOWLER Soul (プロ魂): Translucent orange aura ring + orbiting mini bowling pin
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.3, 0.03, 8, 16),
        new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.78 })
      );
      ring.rotation.x = Math.PI / 2;
      const miniPin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.065, 0.24, 10),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      miniPin.position.set(0.34, 0.12, 0);
      grp.add(ring, miniPin);
    } else if (wid === 'pocketwatch') {
      // CHRONOS Soul (クロノ職人): Translucent golden clockwork gear ring
      const gearRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.34, 0.035, 8, 16),
        new THREE.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0.85 })
      );
      const gearInner = new THREE.Mesh(
        new THREE.TorusGeometry(0.18, 0.025, 6, 12),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.8 })
      );
      gearInner.position.set(0.26, 0.18, 0);
      grp.add(gearRing, gearInner);
    } else if (wid === 'fishbowl') {
      // AQUARIUM Clone Soul (フィン): Translucent floating orange goldfish with fins and rising bubbles
      const finMat = new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.9 });
      const tailMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.85 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), finMat);
      body.scale.set(0.85, 0.85, 1.35);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 4), tailMat);
      tail.position.set(0, 0, -0.24);
      tail.rotation.x = Math.PI / 2;
      const bub1 = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.85 })
      );
      bub1.position.set(0.18, 0.24, 0.06);
      const bub2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.038, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
      );
      bub2.position.set(-0.14, 0.3, -0.05);
      grp.add(body, tail, bub1, bub2);
    } else if (wid === 'toolbox') {
      // CRUSHER Clone Soul (カイ): Black-yellow mechanic hard hat, red beacon, and orbiting gear
      const helm = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
        new THREE.MeshBasicMaterial({ color: 0x18181b })
      );
      helm.position.set(0, 0.22, 0);
      const brim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.035, 12),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      brim.position.set(0, 0.22, 0.04);
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      beacon.position.set(0, 0.44, 0);
      const gear = new THREE.Mesh(
        new THREE.TorusGeometry(0.14, 0.035, 6, 8),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      gear.position.set(0.34, 0.12, 0);
      grp.add(helm, brim, beacon, gear);
    } else if (wid === 'chemkit') {
      // CHEMIST Clone Soul (ラボ): Cautious researcher spirit with round glasses & orbiting molecular ring
      const glassL = new THREE.Mesh(
        new THREE.TorusGeometry(0.085, 0.018, 6, 12),
        new THREE.MeshBasicMaterial({ color: 0x0f172a })
      );
      glassL.position.set(-0.10, 0.04, 0.22);
      const glassR = glassL.clone();
      glassR.position.x = 0.10;
      const orbRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.025, 6, 18),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85 })
      );
      orbRing.rotation.x = Math.PI / 3;
      const manual = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.14, 0.04),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      manual.position.set(0.32, 0.18, 0);
      grp.add(glassL, glassR, orbRing, manual);
    } else if (wid === 'toymousetrap') {
      // MOUSETRAP Clone Soul (トリック): Mischievous amber-purple spirit with mouse ears & glowing spring halo
      const earL = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      earL.position.set(-0.20, 0.22, 0);
      const earR = earL.clone();
      earR.position.x = 0.20;
      const springRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.30, 0.025, 6, 16),
        new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.85 })
      );
      springRing.rotation.x = Math.PI / 2.6;
      grp.add(earL, earR, springRing);
    } else if (wid === 'redbutton') {
      // SWITCH Clone Soul (リレー): Clockwork engineer spirit with spinning amber gear halo & cyan spark antenna
      const gearHalo = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.032, 6, 10),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      gearHalo.rotation.x = Math.PI / 2;
      gearHalo.position.y = 0.24;
      const btnCrown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.10, 0.10, 0.07, 12),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      btnCrown.position.y = 0.28;
      grp.add(gearHalo, btnCrown);
    } else if (wid === 'slimejar') {
      // SLIME Clone Soul (メルト): Squishy translucent mint-pink slime spirit with orbiting bubbles
      const gelAura = new THREE.Mesh(
        new THREE.SphereGeometry(0.31, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.42 })
      );
      const bubble1 = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.85 })
      );
      bubble1.position.set(0.28, 0.20, 0.08);
      const bubble2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.85 })
      );
      bubble2.position.set(-0.26, 0.14, -0.06);
      grp.add(gelAura, bubble1, bubble2);
    } else if (wid === 'blankcards') {
      // CARD MAKER Clone Soul (ルール): Game designer spirit framed by glowing golden card border & glasses
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.62, 0.03),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true })
      );
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(0.20, 0.28, 0.02),
        new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
      );
      card.position.set(0.32, 0.12, 0);
      grp.add(frame, card);
    } else if (wid === 'deckcase') {
      // DUELIST Clone Soul (ドロー): Radiant gold & cyan card spirit with hovering holographic mana diamond
      const diamond = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14, 0),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 })
      );
      diamond.position.set(0, 0.36, 0);
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.025, 6, 16),
        new THREE.MeshBasicMaterial({ color: 0xeab308 })
      );
      halo.rotation.x = Math.PI / 2.2;
      grp.add(diamond, halo);
    } else if (wid === 'kineticsneaker') {
      // STRIDER Clone Soul (スプリント): Streamlined cyan-orange speed spirit with swept aero fins & velocity ring!
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.30, 0.025, 6, 18),
        new THREE.MeshBasicMaterial({ color: 0x06b6d4 })
      );
      ring.rotation.x = Math.PI / 2.1;
      const finL = new THREE.Mesh(
        new THREE.ConeGeometry(0.09, 0.34, 5),
        new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 })
      );
      finL.rotation.z = Math.PI / 2.4;
      finL.position.set(-0.26, 0.06, -0.08);
      const finR = finL.clone();
      finR.rotation.z = -Math.PI / 2.4;
      finR.position.x = 0.26;
      grp.add(ring, finL, finR);
    } else if (wid === 'drinkbottle') {
      // DRINKER Clone Soul (フィズ): Bubbly carbonated spirit with soda ring and colorful fizzy spheres!
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.30, 0.024, 6, 18),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      ring.rotation.x = Math.PI / 2.1;
      grp.add(ring);
      const bCols = [0xfef08a, 0xf97316, 0x22c55e, 0xe0f2fe];
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2;
        const bub = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 8, 6),
          new THREE.MeshBasicMaterial({ color: bCols[i], transparent: true, opacity: 0.9 })
        );
        bub.position.set(Math.cos(ang) * 0.28, 0.20 + (i % 2) * 0.14, Math.sin(ang) * 0.28);
        grp.add(bub);
      }
    } else if (wid === 'chalk') {
      // CHALK Clone Soul (ボード): Mini floating wooden-framed blackboard halo + chalk motes!
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.32, 0.05),
        new THREE.MeshBasicMaterial({ color: 0xb45309 })
      );
      frame.position.set(0, 0.32, -0.06);
      const slate = new THREE.Mesh(
        new THREE.BoxGeometry(0.40, 0.26, 0.06),
        new THREE.MeshBasicMaterial({ color: 0x1f4d3a })
      );
      slate.position.set(0, 0.32, -0.06);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.018, 6, 18),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      ring.rotation.x = Math.PI / 2.2;
      grp.add(frame, slate, ring);
    } else if (wid === 'flipphone') {
      // REN Clone Soul (コール): Red & lime-green signal rings + tiny antenna!
      const ring1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.022, 6, 18),
        new THREE.MeshBasicMaterial({ color: 0x84cc16 })
      );
      ring1.rotation.x = Math.PI / 2.1;
      const ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(0.26, 0.018, 6, 16),
        new THREE.MeshBasicMaterial({ color: 0xe11d48 })
      );
      ring2.rotation.y = Math.PI / 3;
      const ant = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, 0.24, 6),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
      );
      ant.position.set(0.14, 0.32, 0);
      ant.rotation.z = -0.3;
      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0x84cc16 })
      );
      tip.position.set(0.18, 0.43, 0);
      grp.add(ring1, ring2, ant, tip);
    } else if(wid==='starchart'){const core=new THREE.Mesh(new THREE.OctahedronGeometry(.27),new THREE.MeshBasicMaterial({color:0xffcf66}));const ring=new THREE.Mesh(new THREE.TorusGeometry(.36,.032,6,18),new THREE.MeshBasicMaterial({color:0xb8a8ff}));ring.rotation.x=.7;grp.add(core,ring);
    } else if(wid==='capcase'){const coin=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.07,20),new THREE.MeshStandardMaterial({color:0xfbbf24,metalness:.5,roughness:.42}));coin.rotation.x=Math.PI/2;grp.add(coin);const rim=new THREE.Mesh(new THREE.TorusGeometry(.17,.019,6,20),new THREE.MeshBasicMaterial({color:0xffee99}));rim.position.z=.04;grp.add(rim);
    } else if(wid==='usbdrive'||wid==='broomstick'){
      const patch=wid==='usbdrive';const core=new THREE.Mesh(patch?new THREE.BoxGeometry(.23,.23,.23):new THREE.SphereGeometry(.17,10,8),new THREE.MeshBasicMaterial({color:patch?0x38bdf8:0xeab308}));grp.add(core);for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.09,.045,.09),new THREE.MeshBasicMaterial({color:patch?0xa3e635:0x34d399}));m.position.set(Math.cos(i*Math.PI/2)*.27,.06,Math.sin(i*Math.PI/2)*.27);grp.add(m);}
    } else if (wid === 'glitchcart') {
      for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(i===0?.3:.09,i===0?.3:.09,i===0?.3:.09),new THREE.MeshBasicMaterial({color:i%2?0xa3e635:0xa855f7}));m.position.set(i===0?0:Math.cos(i*1.6)*.24,i===0?0:Math.sin(i*1.6)*.24,0);grp.add(m);}
    } else if (wid === 'powerbank') {
      const bolt=new THREE.Mesh(new THREE.OctahedronGeometry(.23),new THREE.MeshBasicMaterial({color:0xfacc15}));bolt.scale.set(.65,1.35,.65);grp.add(bolt);const ring=new THREE.Mesh(new THREE.TorusGeometry(.31,.025,6,16),new THREE.MeshBasicMaterial({color:0x67e8f9}));ring.rotation.x=1.2;grp.add(ring);
    } else if (wid === 'stellarlantern') {
      // LIGHTBEARER Clone Soul (ソル): Radiant golden 4-point star-spirit guide with celestial orbit ring!
      const starCore = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
      );
      const starRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.36, 0.022, 6, 18),
        new THREE.MeshBasicMaterial({ color: 0xffd84d })
      );
      starRing.rotation.x = Math.PI / 2.2;
      const starGlow = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xffd84d, transparent: true, opacity: 0.32, depthWrite: false })
      );
      grp.add(starCore, starRing, starGlow);
    }
    return grp;
  }

  private buildProceduralWeapon(wid: WeaponId): THREE.Object3D {
    const grp = new THREE.Group();
    const wDef = WEAPONS[wid];
    if(wid==='starchart'){const disc=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.07,24),new THREE.MeshStandardMaterial({color:0x252646}));disc.rotation.x=Math.PI/2;grp.add(disc);const ring=new THREE.Mesh(new THREE.TorusGeometry(.27,.025,6,24),new THREE.MeshBasicMaterial({color:0xffcf66}));ring.position.z=.045;grp.add(ring);for(const [x,y] of [[-.13,.07],[.04,.15],[.14,-.06],[-.07,-.15]]){const star=new THREE.Mesh(new THREE.OctahedronGeometry(.035),new THREE.MeshBasicMaterial({color:0xb8a8ff}));star.position.set(x,y,.055);grp.add(star);}return grp;}
    if(wid==='capcase'){const box=new THREE.Mesh(new THREE.BoxGeometry(.38,.45,.11),new THREE.MeshStandardMaterial({color:0x244047}));grp.add(box);for(let i=0;i<6;i++){const cap=new THREE.Mesh(new THREE.CylinderGeometry(.078,.078,.045,12),new THREE.MeshStandardMaterial({color:[0xfbbf24,0x2dd4bf,0x60a5fa,0xf472b6,0xa3e635,0xfb923c][i]}));cap.rotation.x=Math.PI/2;cap.position.set((i%2-.5)*.18,(1-Math.floor(i/2))*.134,.075);grp.add(cap);}return grp;}
    if(wid==='usbdrive'){const body=new THREE.Mesh(new THREE.BoxGeometry(.22,.44,.1),new THREE.MeshStandardMaterial({color:0x203b50}));grp.add(body);const port=new THREE.Mesh(new THREE.BoxGeometry(.15,.13,.075),new THREE.MeshStandardMaterial({color:0xcbd5e1}));port.position.y=.28;grp.add(port);return grp;}if(wid==='broomstick'){const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.035,.04,1.3,8),new THREE.MeshStandardMaterial({color:0x986331}));const head=new THREE.Mesh(new THREE.BoxGeometry(.38,.25,.2),new THREE.MeshStandardMaterial({color:0xeab308}));head.position.y=-.72;grp.add(shaft,head);return grp;}
    if (wid === 'glitchcart') {const shell=new THREE.Mesh(new THREE.BoxGeometry(.42,.48,.12),new THREE.MeshStandardMaterial({color:0x30283d}));grp.add(shell);const label=new THREE.Mesh(new THREE.BoxGeometry(.32,.23,.015),new THREE.MeshBasicMaterial({color:0xa855f7}));label.position.set(0,.065,.067);grp.add(label);return grp;}
    if (wid === 'powerbank') {
      const base=new THREE.Mesh(new THREE.BoxGeometry(.38,.63,.17),new THREE.MeshStandardMaterial({color:0x252831}));grp.add(base);
      for(let i=0;i<4;i++){const led=new THREE.Mesh(new THREE.BoxGeometry(.055,.035,.025),new THREE.MeshBasicMaterial({color:0xfacc15}));led.position.set((i-1.5)*.08,.18,.1);grp.add(led);}return grp;
    }
    if (wid === 'stellarlantern') {
      const bulb = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0,-0.24),new THREE.Vector2(0.17,-0.24),new THREE.Vector2(0.18,-0.12),new THREE.Vector2(0.31,0.04),new THREE.Vector2(0.42,0.25),new THREE.Vector2(0.40,0.43),new THREE.Vector2(0.29,0.57),new THREE.Vector2(0,0.65)],24),new THREE.MeshStandardMaterial({color:0xffdf51,emissive:0xffbf25,emissiveIntensity:1.2,roughness:0.32}));
      grp.add(bulb);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.16,0.23,20),new THREE.MeshStandardMaterial({color:0x94a3b8,metalness:0.5,roughness:0.4})); base.position.y=-0.32;grp.add(base);
      for(let i=0;i<4;i++){const thread=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.017,6,20),new THREE.MeshStandardMaterial({color:0x596575}));thread.rotation.x=Math.PI/2;thread.position.y=-0.40+i*0.05;grp.add(thread);}
      return grp;
    }
    if (wid === 'fishbowl') {
      // AQUARIUM Dream Weapon: Little Fishbowl with translucent cyan glass, water sphere, and tiny orange fish
      const glass = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.38 })
      );
      const water = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 14, 10, 0, Math.PI * 2, Math.PI * 0.25, Math.PI * 0.75),
        new THREE.MeshToonMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.4,
          transparent: true,
          opacity: 0.72,
          gradientMap: this.tex.toonGradient,
        })
      );
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.18, 0.025, 8, 16),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.26;
      const fish = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xfb923c })
      );
      fish.scale.set(0.7, 0.8, 1.45);
      fish.position.set(0.06, -0.02, 0.04);
      const rel = new THREE.Group();
      rel.name = 'ReleaseGroup';
      const skyRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.03, 6, 18),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
      );
      skyRing.rotation.x = Math.PI / 2;
      rel.add(skyRing);
      rel.visible = false;
      grp.add(glass, water, rim, fish, rel);
      return grp;
    }
    if (wid === 'enigma') {
      // UNKNOWN's fantasy weapon is his own body (no held item)
      return grp;
    }
    if (wid === 'eraser') {
      // NULL carries no weapon at idle (manifests white weapons dynamically on action)
      return grp;
    }
    if (wid === 'handmirror') {
      // MIRROR: Compact silver/white/black symmetric hand mirror with orbiting glass shard
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.055, 0.4, 8),
        new THREE.MeshToonMaterial({ color: 0x0f172a, gradientMap: this.tex.toonGradient })
      );
      handle.position.y = -0.24;
      const frame = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.06, 16),
        new THREE.MeshToonMaterial({ color: 0xe2e8f0, emissive: 0x94a3b8, emissiveIntensity: 0.35, gradientMap: this.tex.toonGradient })
      );
      frame.rotation.x = Math.PI / 2;
      frame.position.y = 0.22;
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.08, 16),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      glass.rotation.x = Math.PI / 2;
      glass.position.y = 0.22;
      const rel = new THREE.Group();
      rel.name = 'ReleaseGroup';
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.44, 0.035, 6, 16),
        new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
      );
      halo.position.y = 0.22;
      rel.add(halo);
      rel.visible = false;
      grp.add(handle, frame, glass, rel);
      return grp;
    }
    if (wid === 'mouse') {
      // CLICK: Black wireless mouse with glowing cyan & lime-green LED accents
      const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.15, 0.24, 6, 10),
        new THREE.MeshToonMaterial({ color: 0x0f172a, emissive: 0x22d3ee, emissiveIntensity: 0.32, gradientMap: this.tex.toonGradient })
      );
      body.scale.set(1.0, 1.0, 0.65);
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 0.14, 10),
        new THREE.MeshBasicMaterial({ color: 0xa3e635 })
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(0, 0.14, 0.1);
      const rel = new THREE.Group();
      rel.name = 'ReleaseGroup';
      const cursorRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.4, 0.035, 6, 16),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee })
      );
      rel.add(cursorRing);
      rel.visible = false;
      grp.add(body, wheel, rel);
      return grp;
    }
    if (wid === 'laptop') {
      // NORMAL PROGRAMMER: Floating dark laptop (normal at idle, glowing code terminals on ReleaseGroup!)
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.05, 0.42),
        new THREE.MeshToonMaterial({ color: 0x111827, gradientMap: this.tex.toonGradient })
      );
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.38, 0.035),
        new THREE.MeshToonMaterial({ color: 0x1e293b, emissive: 0x38bdf8, emissiveIntensity: 0.55, gradientMap: this.tex.toonGradient })
      );
      screen.position.set(0, 0.2, -0.2);
      screen.rotation.x = -0.25;
      const rel = new THREE.Group();
      rel.name = 'ReleaseGroup';
      const w1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.24, 0.02),
        new THREE.MeshBasicMaterial({ color: 0xa3e635, transparent: true, opacity: 0.78 })
      );
      w1.position.set(-0.46, 0.35, -0.05);
      const w2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.22, 0.02),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 })
      );
      w2.position.set(0.46, 0.38, -0.05);
      rel.add(w1, w2);
      rel.visible = false;
      grp.add(base, screen, rel);
      return grp;
    }
    if (wid === 'glasses') {
      // EDITOR fallback glasses
      const fMat = new THREE.MeshToonMaterial({ color: 0x0f172a, gradientMap: this.tex.toonGradient });
      const lMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.72 });
      const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.05), fMat);
      l1.position.set(-0.15, 0, 0);
      const l2 = l1.clone();
      l2.position.x = 0.15;
      const gl1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.06), lMat);
      gl1.position.set(-0.15, 0, 0);
      const gl2 = gl1.clone();
      gl2.position.x = 0.15;
      grp.add(l1, l2, gl1, gl2);
      return grp;
    }
    const fallback = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.72, 0.2),
      new THREE.MeshToonMaterial({ color: wDef.colorHex, gradientMap: this.tex.toonGradient })
    );
    grp.add(fallback);
    return grp;
  }

  private updateStriderPooledVfx(sim: BattleSimulation, dt: number): void {
    // Lazily pre-allocate fixed pool of 16 afterimage silhouettes (zero per-frame allocations)
    if (this.striderGhostPool.length === 0) {
      const geo = new THREE.CapsuleGeometry(0.30, 0.92, 4, 8);
      for (let i = 0; i < 16; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0x06b6d4,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.visible = false;
        this.scene.add(mesh);
        this.striderGhostPool.push({ mesh, mat, life: 0, maxLife: 0.24 });
      }
    }

    // Fade active pooled afterimages
    for (const g of this.striderGhostPool) {
      if (g.life > 0) {
        g.life = Math.max(0, g.life - dt);
        const ratio = g.life / Math.max(0.05, g.maxLife);
        g.mat.opacity = ratio * 0.42;
        g.mesh.scale.set(0.85 + ratio * 0.18, 0.92 + ratio * 0.1, 0.85 + ratio * 0.18);
        if (g.life <= 0) g.mesh.visible = false;
      }
    }

    this.striderVfxAccum += dt;
    const emitInterval = this.qualityPreset === 'low' ? 0.095 : 0.055;
    if (this.striderVfxAccum < emitInterval) return;
    this.striderVfxAccum = 0;

    for (const f of sim.fighters) {
      if (!f.alive || f.characterId !== 'strider') continue;
      const rushing =
        f.striderFullThrottleTimer > 0 ||
        f.striderOverboostTimer > 0 ||
        f.striderWallKickTimer > 0 ||
        f.striderDropKickTimer > 0;
      const speed = Math.hypot(f.vx, f.vz);
      const highSpeed = rushing || (f.striderSpeedMeter >= 38 && speed > 4.5);
      if (!highSpeed) continue;

      const slot = this.striderGhostPool[this.striderGhostCursor];
      this.striderGhostCursor = (this.striderGhostCursor + 1) % this.striderGhostPool.length;
      slot.mesh.position.set(f.x - f.facingX * 0.25, f.y + 0.92, f.z - f.facingZ * 0.25);
      slot.mesh.rotation.y = Math.atan2(f.facingX, f.facingZ);
      slot.mat.color.setHex(f.striderFullThrottleTimer > 0 || f.striderWallKickTimer > 0 ? 0xf97316 : 0x06b6d4);
      slot.maxLife = rushing ? 0.28 : 0.18;
      slot.life = slot.maxLife;
      slot.mat.opacity = 0.42;
      slot.mesh.visible = true;

      // Pooled shoe-sole sparks & speed lines via existing ring-buffer particle pool
      this.spawnBurst(
        f.x - f.facingX * 0.35,
        f.y + 0.18,
        f.z - f.facingZ * 0.35,
        rushing ? 0xf97316 : 0x22d3ee,
        rushing ? 3 : 1,
        rushing ? 6.5 : 3.8,
        'kineticsneaker',
        'light'
      );
    }
  }

  private updateFighterVisual(vis: FighterVisual, f: FighterState, elapsed: number, dt: number): void {
    // Handle KO collapse pose cleanly before hiding
    if (!f.alive) {
      vis.koTimer += dt;
      if (f.characterId === 'cattia') {
        // CATTIA KO: Cat Clone Soul NEVER disappears — it lowers and snuggles gently beside her!
        vis.root.visible = true;
        vis.bodyGroup.rotation.x = Math.min(Math.PI / 2, vis.koTimer * 3.0);
        vis.bodyGroup.position.y = Math.max(-0.35, -vis.koTimer * 0.65);
        vis.soulOrb.visible = true;
        vis.soulOrb.position.set(
          Math.cos(elapsed * 1.4) * 0.32 + 0.55,
          0.42 + Math.sin(elapsed * 2.8) * 0.08,
          Math.sin(elapsed * 1.4) * 0.25
        );
        return;
      }
      if (vis.koTimer < 0.65) {
        vis.root.visible = true;
        vis.bodyGroup.rotation.x = Math.min(Math.PI / 2, vis.koTimer * 3.2);
        vis.bodyGroup.position.y = Math.max(-0.35, -vis.koTimer * 0.7);
        vis.soulOrb.position.y += dt * 1.4;
      } else {
        vis.root.visible = false;
      }
      return;
    }

    vis.koTimer = 0;
    vis.root.visible = true;
    vis.bodyGroup.rotation.x = 0;
    vis.bodyGroup.position.y = 0;

    // Per-character Hit-Stop pauses ONLY this fighter's animation clock!
    if (f.hitStopTimer <= 0) {
      vis.animTime += dt;
    }
    const animT = vis.animTime;

    vis.root.position.set(f.x, f.y, f.z);
    const faceAngle = Math.atan2(f.facingX, f.facingZ);
    vis.bodyGroup.rotation.y = faceAngle;

    const isUnknownPossessed = f.characterId === 'unknown' && f.unknownPossessedTimer > 0;
    const isUnknownSeparated = f.characterId === 'unknown' && f.unknownSeparatedTimer > 0;

    const profile=soulverseProfile(f.characterId);
    if(profile&&f.soulShiftTimer>0){
      if(!vis.soulShiftRing){const ring=new THREE.Mesh(new THREE.RingGeometry(1.05,1.14,24),new THREE.MeshBasicMaterial({color:SOUL_MODES[profile.mode].color,side:THREE.DoubleSide,transparent:true,opacity:.8,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.08;vis.root.add(ring);vis.soulShiftRing=ring;}
      vis.soulShiftRing.visible=true;vis.soulShiftRing.rotation.z=elapsed*1.8;vis.soulShiftRing.scale.setScalar(1+.12*Math.sin(elapsed*6));
    }else if(vis.soulShiftRing)vis.soulShiftRing.visible=false;
    // Weapon switch & Clone Soul accent sync
    const wDef = WEAPONS[f.weaponId];
    if (vis.activeWeaponId !== f.weaponId) {
      const oldW = vis.weaponMeshes[vis.activeWeaponId];
      if (oldW) oldW.visible = false;
      const newW = this.ensureWeaponVisual(f.weaponId,f.characterId,vis.weaponPivot,vis.weaponMeshes,vis.weaponReleaseGroups);
      if (newW) newW.visible = true;

      const oldAcc = vis.soulAccessories[vis.activeWeaponId];
      if (oldAcc) oldAcc.visible = false;
      let newAcc = vis.soulAccessories[f.weaponId];
      if(!newAcc){newAcc=this.buildSoulAccessory(f.weaponId);vis.soulAccessories[f.weaponId]=newAcc;vis.soulOrb.add(newAcc);}
      if (newAcc) newAcc.visible = true;

      vis.activeWeaponId = f.weaponId;
      const sCol = f.characterId === 'unknown' ? 0x1c060c : wDef.colorHex;
      const aCol = f.characterId === 'unknown' ? 0xdc2626 : wDef.colorHex;
      (vis.soulBody.material as THREE.MeshBasicMaterial).color.setHex(sCol);
      (vis.soulAura.material as THREE.MeshBasicMaterial).color.setHex(aCol);
      (vis.weaponSoulHalo.material as THREE.MeshBasicMaterial).color.setHex(wDef.colorHex);
      if (vis.aimArrow) (vis.aimArrow.material as THREE.MeshBasicMaterial).color.setHex(wDef.colorHex);
    }

    // --- Procedural Anime Limb Animations (Idle, Run, Dash, Attack, Parry, Hit) ---
    const speed = Math.hypot(f.vx, f.vz);
    const isMoving = speed > 0.8;
    const isDashing = f.dashTimer > 0;
    const isParrying = f.parryTimer > 0 || f.universalParryTimer > 0 || f.nullShieldTimer > 0;
    const isAttacking = f.attackAnimTimer > 0;
    const isHit = f.flashTimer > 0;

    const swing = isAttacking ? Math.sin((f.attackAnimTimer / 0.25) * Math.PI) : 0;

    if (vis.rig.pelvis && vis.rig.torso && vis.rig.legL && vis.rig.legR && vis.rig.armL && vis.rig.armR) {
      const cid = f.characterId;
      const runFreq = isUnknownPossessed
        ? 16.5
        : cid === 'rail'
          ? 15.5
          : cid === 'signal'
            ? 11.2
            : cid === 'iroha'
              ? 14.2
              : 13.5;
      const charRunPhase = animT * runFreq;
      const attackTwist = isUnknownPossessed
        ? -0.82
        : cid === 'signal'
          ? -0.72
          : cid === 'iroha'
            ? -0.62
            : cid === 'shigure'
              ? -0.55
              : -0.42;

      if (isDashing || f.nullWingTimer > 0) {
        vis.rig.torso.rotation.x = isUnknownPossessed ? 0.56 : cid === 'rail' ? 0.52 : 0.42;
        vis.rig.legL.rotation.x = -0.65;
        vis.rig.legR.rotation.x = 0.55;
        vis.rig.armL.rotation.x = 0.7;
        vis.rig.armR.rotation.x = 0.6;
      } else if (isParrying) {
        vis.rig.torso.rotation.x = -0.08;
        vis.rig.armR.rotation.x = -1.35;
        vis.rig.armR.rotation.z = -0.35;
        vis.rig.armL.rotation.x = -0.95;
        vis.rig.legL.rotation.x = -0.22;
        vis.rig.legR.rotation.x = 0.22;
      } else if (isHit) {
        vis.rig.torso.rotation.x = -0.32;
        vis.rig.armL.rotation.x = -0.45;
        vis.rig.armR.rotation.x = -0.35;
      } else if (isMoving) {
        // UNKNOWN POSSESSED walks with a menacing hunched predator stride
        const strideAmp = isUnknownPossessed ? 0.96 : cid === 'signal' ? 0.66 : cid === 'rail' ? 0.88 : 0.78;
        const stride = Math.sin(charRunPhase) * strideAmp;
        vis.rig.pelvis.position.y =
          (isUnknownPossessed ? 0.72 : 0.78) + Math.abs(Math.cos(charRunPhase)) * (cid === 'iroha' ? 0.11 : 0.08);
        vis.rig.torso.rotation.x = isUnknownPossessed ? 0.34 : cid === 'shigure' ? 0.1 : cid === 'rail' ? 0.24 : 0.16;
        vis.rig.legL.rotation.x = stride;
        vis.rig.legR.rotation.x = -stride;
        vis.rig.armL.rotation.x = isUnknownPossessed && isAttacking ? -1.45 + swing * 1.9 : -stride * 0.65;
        vis.rig.armR.rotation.x = isAttacking ? -1.45 + swing * 1.9 : stride * 0.45 - (isUnknownPossessed ? 0.55 : 0.35);
        vis.rig.armR.rotation.z = isUnknownPossessed ? 0.24 : 0;
      } else {
        // Character-flavored idle breathing pose
        const bobAmp = isUnknownPossessed ? 0.04 : cid === 'iroha' ? 0.045 : cid === 'shigure' ? 0.018 : 0.025;
        const bobFreq = isUnknownPossessed ? 5.2 : cid === 'iroha' ? 4.4 : cid === 'shigure' ? 2.4 : 3.2;
        vis.rig.pelvis.position.y = (isUnknownPossessed ? 0.73 : 0.78) + Math.sin(animT * bobFreq) * bobAmp;
        vis.rig.torso.rotation.x =
          Math.sin(animT * bobFreq) * 0.03 + (isUnknownPossessed ? 0.24 : cid === 'rail' ? 0.06 : 0);
        vis.rig.legL.rotation.x = cid === 'signal' || isUnknownPossessed ? -0.1 : 0;
        vis.rig.legR.rotation.x = cid === 'signal' || isUnknownPossessed ? 0.1 : 0;
        vis.rig.armL.rotation.x =
          isAttacking && cid === 'unknown' && f.unknownComboStep === 2
            ? -1.45 + swing * 1.9
            : isUnknownPossessed
              ? -0.42
              : cid === 'rei'
                ? 0.14
                : Math.sin(animT * bobFreq + 1) * 0.06;
        vis.rig.armR.rotation.x = isAttacking
          ? -1.45 + swing * 1.9
          : (isUnknownPossessed ? -0.52 : cid === 'shigure' ? -0.4 : -0.25) + Math.sin(animT * bobFreq) * 0.05;
        vis.rig.armR.rotation.z = isUnknownPossessed ? 0.22 : cid === 'iroha' ? Math.sin(animT * 3.0) * 0.08 : 0;
      }
      if (isAttacking) {
        vis.rig.torso.rotation.y = swing * attackTwist;
      } else {
        vis.rig.torso.rotation.y = 0;
      }
      // NORMAL PROGRAMMER: Lively typing motion on floating laptop while moving or idle!
      if (cid === 'programmer' && !isDashing && !isParrying && !isHit) {
        const typeFreq = isAttacking || f.skillGlowTimer > 0 ? 28 : 15;
        vis.rig.armL.rotation.x = -0.85 + Math.sin(animT * typeFreq) * 0.16;
        vis.rig.armR.rotation.x = -0.85 + Math.cos(animT * typeFreq) * 0.16;
        vis.rig.armL.rotation.z = -0.18;
        vis.rig.armR.rotation.z = 0.18;
      }
    }

    // Render Bug / TAIL FEINT decoy visual afterimages (does not alter actual hitbox)
    if (vis.bugGhosts) {
      const showDecoy = f.bugGhostTimer > 0 || f.cattiaDecoyTimer > 0;
      vis.bugGhosts.visible = showDecoy;
      if (showDecoy) {
        vis.bugGhosts.rotation.y = elapsed * (f.cattiaDecoyTimer > 0 ? 6.5 : 4.5);
        vis.bugGhosts.position.x = Math.sin(elapsed * 32) * 0.18;
        vis.bugGhosts.position.z = Math.cos(elapsed * 29) * 0.18;
      }
    }

    // CATTIA Cat Clone Soul expressive ear & tail mood animation
    if (f.characterId === 'cattia') {
      const catAcc = vis.soulAccessories.catheadband;
      if (catAcc) {
        const tail = catAcc.getObjectByName('CatSoulTail');
        const earL = catAcc.getObjectByName('CatSoulEarL');
        const earR = catAcc.getObjectByName('CatSoulEarR');
        const mood = f.cattiaMood;
        if (tail) {
          const swayFreq = mood === 'alert' || mood === 'fierce' ? 14 : mood === 'happy' ? 7.5 : mood === 'purr' ? 2.4 : 4.0;
          const swayAmp = mood === 'alert' ? 0.55 : mood === 'happy' ? 0.42 : 0.25;
          tail.rotation.y = Math.sin(elapsed * swayFreq) * swayAmp;
          tail.rotation.x = mood === 'alert' ? 0.45 : mood === 'purr' ? -0.2 : 0;
        }
        if (earL && earR) {
          const earTilt = mood === 'alert' ? 0.1 : mood === 'purr' ? 0.48 : 0.28 + Math.sin(elapsed * 3.5) * 0.06;
          earL.rotation.z = earTilt;
          earR.rotation.z = -earTilt;
        }
      }
    }

    // ANIMATION: comic squash/stretch & enlarged right arm during normal attack + Overdrive scale pop
    if (f.characterId === 'animation') {
      if (f.animSquashTimer > 0) {
        const t = Math.sin((f.animSquashTimer / 0.28) * Math.PI);
        vis.bodyGroup.scale.set(1.0 + t * 0.24, 1.0 - t * 0.16, 1.0 + t * 0.24);
        if (vis.rig.armR) vis.rig.armR.scale.setScalar(1.0 + t * 1.45);
      } else {
        const odSc = f.animOverdriveTimer > 0 ? 1.06 : 1.0;
        vis.bodyGroup.scale.setScalar(odSc);
        if (vis.rig.armR) vis.rig.armR.scale.setScalar(1.0);
      }
    }

    // MUSICIAN: pulsing beat ring synced to personal BPM
    if (f.characterId === 'musician' && vis.musicBeatRing) {
      const beatPhase = (elapsed * (f.musicBpm / 60)) % 1.0;
      const distToBeat = Math.min(beatPhase, 1.0 - beatPhase);
      const pulse = distToBeat < 0.14 ? 1.24 : 0.96 + (1 - distToBeat) * 0.12;
      vis.musicBeatRing.scale.setScalar(pulse);
      const bm = vis.musicBeatRing.material as THREE.MeshBasicMaterial;
      bm.color.setHex(f.musicClimaxTimer > 0 ? 0xf472b6 : distToBeat < 0.14 ? 0xfacc15 : 0x22d3ee);
      bm.opacity = distToBeat < 0.14 ? 0.88 : 0.42;
    }

    // CONSTRUCTION: Rideable giant BLOCK TITAN robot & Block Shield
    if (f.characterId === 'construction') {
      const inTitan = f.constTitanTimer > 0;
      if (vis.constTitanGroup) {
        vis.constTitanGroup.visible = inTitan;
        if (inTitan) {
          const chargePct = f.isCharging ? Math.min(1, f.chargeTimer / Math.max(0.1, wDef.combat.chargeTime)) : 0;
          const shake = chargePct > 0 ? Math.sin(elapsed * (chargePct >= 1 ? 38 : 22)) * (chargePct >= 1 ? 0.07 : 0.03) : 0;
          vis.constTitanGroup.position.y = Math.abs(Math.sin(elapsed * 5.0)) * 0.08 + (chargePct >= 1 ? 0.06 : 0);
          vis.constTitanGroup.position.x = shake;
          vis.constTitanGroup.scale.setScalar(1 + chargePct * 0.06);
        }
      }
      if (vis.constTitanShield) {
        vis.constTitanShield.visible = inTitan && f.constTitanShieldTimer > 0;
      }
    }

    // Dash afterimage trail (crimson-black for UNKNOWN POSSESSED!)
    if (isDashing && elapsed - vis.lastDashTrail > 0.045) {
      vis.lastDashTrail = elapsed;
      const trailCol = isUnknownPossessed ? 0xdc2626 : wDef.colorHex;
      this.spawnTimedPlane(this.tex.vfxSpark, trailCol, f.x, 0.9, f.z, 1.0, isUnknownPossessed ? 2.2 : 1.8, 0.22, 0, 0.65);
    }

    // --- UNKNOWN special visual state (Eyes, Giant Fists, Skill 1 Cannon Erosion, Irregular Soul Leak) ---
    if (f.characterId === 'unknown') {
      if (vis.unknownEyeMats) {
        const eyeHex = isUnknownPossessed ? 0xff1f42 : 0x38bdf8;
        for (const m of vis.unknownEyeMats) m.color.setHex(eyeHex);
      }
      if (vis.unknownGiantFists) {
        for (const fist of vis.unknownGiantFists) fist.visible = isUnknownPossessed;
      }
      if (vis.unknownCannon) {
        vis.unknownCannon.visible = f.unknownCannonTimer > 0;
        if (f.unknownCannonTimer > 0) {
          const eroded = f.unknownCannonTimer <= 0.16;
          const barrel = vis.unknownCannon.getObjectByName('CannonBarrel') as THREE.Mesh | undefined;
          const muzzle = vis.unknownCannon.getObjectByName('CannonMuzzle') as THREE.Mesh | undefined;
          if (barrel) {
            const bm = barrel.material as THREE.MeshToonMaterial;
            bm.color.setHex(eroded ? 0x1c060c : 0x38bdf8);
            bm.emissive.setHex(eroded ? 0xdc2626 : 0x0284c7);
          }
          if (muzzle) {
            (muzzle.material as THREE.MeshBasicMaterial).color.setHex(eroded ? 0xff1f42 : 0x7dd3fc);
          }
          const sc = eroded ? 1.28 + Math.sin(elapsed * 48) * 0.14 : 1.0;
          vis.unknownCannon.scale.setScalar(sc);
        }
      }
      if (vis.aimArrow) {
        (vis.aimArrow.material as THREE.MeshBasicMaterial).color.setHex(
          isUnknownPossessed || f.imaginationReleased ? 0xdc2626 : 0x38bdf8
        );
      }
      // Irregular crimson-black soul energy leaking from UNKNOWN's body when soul is inside
      if (!isUnknownSeparated) {
        vis.unknownLeakTimer -= dt;
        if (vis.unknownLeakTimer <= 0) {
          vis.unknownLeakTimer = isUnknownPossessed || f.imaginationReleased ? 0.18 + Math.random() * 0.16 : 0.45 + Math.random() * 0.65;
          this.spawnBurst(
            f.x + (Math.random() - 0.5) * 0.5,
            1.15 + Math.random() * 0.5,
            f.z + (Math.random() - 0.5) * 0.5,
            Math.random() < 0.65 ? 0xdc2626 : 0x1c060c,
            isUnknownPossessed ? 4 : 2,
            2.6
          );
        }
      }
    }

    // --- NULL dynamic white weapon manifestation + fatigue cracks ---
    if (f.characterId === 'null') {
      if (vis.nullBlade) {
        vis.nullBlade.visible = f.nullManifestTimer > 0 && f.nullManifestKind === 'blade';
        const crack = vis.nullBlade.getObjectByName('CrackOverlay');
        if (crack) crack.visible = f.nullFatigue.blade >= 3;
      }
      if (vis.nullFist) {
        vis.nullFist.visible = f.nullManifestTimer > 0 && f.nullManifestKind === 'fist';
        const crack = vis.nullFist.getObjectByName('CrackOverlay');
        if (crack) crack.visible = f.nullFatigue.fist >= 3;
      }
      if (vis.nullShield) {
        vis.nullShield.visible = f.nullShieldTimer > 0;
        const crack = vis.nullShield.getObjectByName('CrackOverlay');
        if (crack) crack.visible = f.nullFatigue.shield >= 3;
      }
      if (vis.nullWings) {
        vis.nullWings.visible = f.nullWingTimer > 0;
        const crack = vis.nullWings.getObjectByName('CrackOverlay');
        if (crack) crack.visible = f.nullFatigue.wing >= 3;
      }
    }

    // --- CLICK PROTECT firewall shield ---
    if (vis.clickShield) {
      vis.clickShield.visible = f.clickShieldTimer > 0;
      if (f.clickShieldTimer > 0) {
        vis.clickShield.rotation.y = elapsed * 2.5;
        vis.clickShield.rotation.x = elapsed * 1.3;
      }
    }

    // --- EDITOR face glasses passive, manifested Dream Sword, & 1024x purple afterimages ---
    if (f.characterId === 'editor') {
      if (vis.editorFaceGlasses) {
        vis.editorFaceGlasses.visible = f.editorGlassesLostTimer <= 0;
      }
      if (vis.editorSword) {
        const showSword =
          f.editorGlassesLostTimer <= 0 &&
          (isAttacking || f.isCharging || f.editorHyperTimer > 0 || f.skillGlowTimer > 0 || f.imaginationReleased);
        vis.editorSword.visible = showSword;
      }
      if (f.editorHyperTimer > 0 && elapsed - vis.lastDashTrail > 0.025) {
        vis.lastDashTrail = elapsed;
        this.spawnTimedPlane(this.tex.vfxSlash, 0xa855f7, f.x, 0.95, f.z, 1.3, 2.6, 0.24, 6.0, 0.85);
      }
    }

    // --- Weapon Normal vs. Imagination Release (空想解放) State ---
    const isFantasyRelease = f.imaginationReleased || f.skillGlowTimer > 0 || f.isCharging || isAttacking || isParrying || f.rideTimer > 0;
    const relGrp = vis.weaponReleaseGroups[f.weaponId];
    if (relGrp) {
      relGrp.visible = isFantasyRelease;
      if (isFantasyRelease) {
        relGrp.rotation.y = animT * (f.imaginationReleased ? 6.5 : 4.5);
      }
    }
    if(f.characterId==='aster'){const sword=vis.weaponMeshes.starchart?.getObjectByName('ShockSlicerSword');const disc=vis.weaponMeshes.starchart?.getObjectByName('StarChartOriginal');if(sword)sword.visible=f.asterSlicerTimer>0;if(disc)disc.visible=f.asterSlicerTimer<=0;}
    if(f.characterId==='bug'){const cubes=vis.bodyGroup.getObjectByName('BugReleaseCubes');if(cubes){cubes.visible=f.imaginationReleased;cubes.rotation.y+=.025;}}
    if(f.characterId==='volt'){const pack=vis.bodyGroup.getObjectByName('VoltReleasePack');if(pack)pack.visible=f.imaginationReleased||f.voltOverdrive>0;const battery=vis.weaponMeshes['powerbank'];if(battery)battery.scale.setScalar(f.imaginationReleased?1.35:.92);}
    const hideWeaponHalo = f.characterId === 'null' || (f.characterId === 'unknown' && !isUnknownPossessed);
    vis.weaponSoulHalo.visible = !hideWeaponHalo;
    if (!hideWeaponHalo) {
      vis.weaponSoulHalo.rotation.z = animT * (f.imaginationReleased ? 6.4 : isFantasyRelease ? 5.2 : 1.4);
      (vis.weaponSoulHalo.material as THREE.MeshBasicMaterial).opacity = f.imaginationReleased ? 0.92 : isFantasyRelease ? 0.72 : 0.28;
      if (f.imaginationReleased && f.weaponId === 'paintbrush') {
        const rainbow = [0xf43f5e, 0xfbbf24, 0x34d399, 0x38bdf8, 0xc084fc];
        (vis.weaponSoulHalo.material as THREE.MeshBasicMaterial).color.setHex(rainbow[Math.floor(elapsed * 8) % rainbow.length]);
      } else {
        (vis.weaponSoulHalo.material as THREE.MeshBasicMaterial).color.setHex(isUnknownPossessed ? 0xdc2626 : wDef.colorHex);
      }
    }

    // Weapon-specific persistent Imagination Release 3D transformation aura
    if(f.imaginationReleased&&!vis.releaseAuraGroups[f.weaponId]){
      const aura=this.buildReleaseAura(f.weaponId);vis.releaseAuraGroups[f.weaponId]=aura;vis.root.add(aura);
    }
    for (const wid of Object.keys(vis.releaseAuraGroups) as WeaponId[]) {
      const aura = vis.releaseAuraGroups[wid];
      if (!aura) continue;
      const show = f.imaginationReleased && wid === f.weaponId;
      aura.visible = show;
      if (show) {
        const orbit = aura.getObjectByName('AuraOrbit');
        if (orbit) orbit.rotation.y = elapsed * 2.4;
        const base = aura.getObjectByName('AuraBase');
        if (base) base.rotation.z = -elapsed * 1.8;
      }
    }

    if (f.characterId === 'programmer') {
      vis.weaponPivot.position.set(0, 1.16 + Math.sin(elapsed * 5.0) * 0.06, 0.72);
      vis.weaponPivot.rotation.x = 0.12 + swing * 0.15;
      vis.weaponPivot.rotation.y = Math.sin(elapsed * 2.2) * 0.08;
    } else if (f.characterId === 'drinker') {
      // DRINKER: Dynamic bottle liquid color, SHAKE charge vibration, DRINK TIME sipping motion, and Giant SODA ROCKET mount!
      const drinkCol = f.drinkerActiveColorHex || 0x38bdf8;
      const bottleObj = vis.weaponMeshes['drinkbottle'];
      if (bottleObj) {
        if (bottleObj.userData._lastDrinkCol !== drinkCol) {
          bottleObj.userData._lastDrinkCol = drinkCol;
          bottleObj.traverse((ch) => {
            if ((ch as THREE.Mesh).isMesh && (ch.name.includes('LiquidCore') || ch.name.includes('LiquidTop'))) {
              const m = (ch as THREE.Mesh).material as THREE.MeshStandardMaterial;
              if (m && m.color) {
                m.color.setHex(drinkCol);
                if (m.emissive) m.emissive.setHex(drinkCol);
              }
            }
          });
        }
      }
      if (f.drinkerDrinkMotionTimer > 0) {
        // Dedicated drinking motion: raise & tilt bottle toward head!
        const sip = Math.sin((1 - f.drinkerDrinkMotionTimer / 0.6) * Math.PI);
        vis.weaponPivot.rotation.x = -1.35 * sip;
        vis.weaponPivot.rotation.z = 0.45 * sip;
        vis.weaponPivot.rotation.y = 0.25 * sip;
      } else if (f.isCharging && f.chargeTimer > 0.08) {
        // Vigorous SHAKE animation: frequency & amplitude scale with pressure!
        const chR = Math.min(1, f.chargeTimer / 1.5);
        const shake = Math.sin(elapsed * (32 + chR * 28)) * (0.35 + chR * 0.55);
        vis.weaponPivot.rotation.x = shake;
        vis.weaponPivot.rotation.z = Math.cos(elapsed * 36) * 0.22 * chR;
        vis.weaponPivot.rotation.y = 0;
        if (Math.random() < 0.25 + chR * 0.45) {
          this.spawnBurst(f.x, 1.35, f.z, drinkCol, 1, 3.2 + chR * 2.5, 'drinkbottle', 'light');
        }
      } else {
        vis.weaponPivot.rotation.x = swing * 1.1;
        vis.weaponPivot.rotation.y = swing * -0.7;
        vis.weaponPivot.rotation.z = 0;
      }

      // Giant rideable SODA ROCKET bottle under DRINKER while riding!
      let rocketMesh = vis.bodyGroup.getObjectByName('DrinkerSodaRocket') as THREE.Group | undefined;
      if (f.drinkerRocketTimer > 0) {
        if (!rocketMesh) {
          rocketMesh = new THREE.Group();
          rocketMesh.name = 'DrinkerSodaRocket';
          const bodyMat = new THREE.MeshToonMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55, gradientMap: this.tex.toonGradient });
          const liqMat = new THREE.MeshToonMaterial({ color: drinkCol, emissive: drinkCol, emissiveIntensity: 0.75, gradientMap: this.tex.toonGradient });
          liqMat.name = 'RocketLiquidMat';
          const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.46, 2.2, 14), bodyMat);
          shell.rotation.x = Math.PI / 2;
          const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.40, 1.8, 12), liqMat);
          liq.name = 'RocketLiquid';
          liq.rotation.x = Math.PI / 2;
          const nose = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.7, 14), new THREE.MeshToonMaterial({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 0.45, gradientMap: this.tex.toonGradient }));
          nose.rotation.x = Math.PI / 2;
          nose.position.z = 1.45;
          const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.35, 12), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
          nozzle.rotation.x = Math.PI / 2;
          nozzle.position.z = -1.2;
          const jet = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.4, 10), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.78 }));
          jet.rotation.x = -Math.PI / 2;
          jet.position.z = -1.95;
          jet.name = 'RocketJet';
          rocketMesh.add(shell, liq, nose, nozzle, jet);
          rocketMesh.position.set(0, 0.65, 0.15);
          vis.bodyGroup.add(rocketMesh);
        }
        rocketMesh.visible = true;
        const liqObj = rocketMesh.getObjectByName('RocketLiquid') as THREE.Mesh | undefined;
        if (liqObj) {
          const lm = liqObj.material as THREE.MeshToonMaterial;
          lm.color.setHex(drinkCol);
          lm.emissive.setHex(drinkCol);
        }
        const jetObj = rocketMesh.getObjectByName('RocketJet');
        if (jetObj) {
          jetObj.scale.set(1 + Math.sin(elapsed * 34) * 0.16, 1 + Math.sin(elapsed * 28) * 0.25, 1 + Math.cos(elapsed * 34) * 0.16);
        }
        // Continuous lightweight pooled carbonated rear spray particles
        if (Math.random() < 0.65) {
          this.spawnBurst(
            f.x - f.drinkerRocketDirX * 1.4,
            0.7,
            f.z - f.drinkerRocketDirZ * 1.4,
            0xe0f2fe,
            2,
            5.5,
            'drinkbottle',
            'light'
          );
        }
      } else if (rocketMesh) {
        rocketMesh.visible = false;
      }
    } else if (f.characterId === 'rei') {
      // REI GAME SYSTEM 2.0: Morph holographic weapon by active app + pop-in animation + shield bubble
      const morphGrp = vis.weaponPivot.getObjectByName('ReiAppMorphGroup') as THREE.Group | undefined;
      if (morphGrp) {
        const activeName = `rei_app_${f.reiActiveApp}`;
        for (const ch of morphGrp.children) {
          ch.visible = ch.name === activeName;
        }
        const morphT = f.reiMorphAnimTimer > 0 ? 1 - f.reiMorphAnimTimer / 0.45 : 1;
        const popScale = f.reiMorphAnimTimer > 0 ? 0.35 + Math.sin(morphT * Math.PI * 0.75) * 0.85 : 1.0;
        morphGrp.scale.setScalar(Math.max(0.25, popScale));
        if (f.reiActiveApp === 'puzzle') {
          morphGrp.rotation.y = elapsed * 2.4;
        } else if (f.reiActiveApp === 'rpg') {
          morphGrp.rotation.y = Math.sin(elapsed * 2.5) * 0.25;
        } else {
          morphGrp.rotation.y = 0;
        }
      }
      vis.weaponPivot.rotation.x = swing * 1.1;
      vis.weaponPivot.rotation.y = swing * -0.8;
      const reiShield = vis.root.getObjectByName('ReiShieldBubble') as THREE.Mesh | undefined;
      if (reiShield) {
        reiShield.visible = f.reiShieldTimer > 0 && f.reiShieldHp > 0;
        if (reiShield.visible) {
          reiShield.rotation.y = elapsed * 1.6;
          reiShield.scale.setScalar(1.0 + Math.sin(elapsed * 8) * 0.03);
        }
      }
    } else if (f.characterId === 'chalk') {
      // CHALK: Scale white chalk stick length dynamically based on chalkAmount (0..100) + giant blackboard eraser on charge!
      const chalkObj = vis.weaponMeshes['chalk'];
      if (chalkObj) {
        const stick = chalkObj.getObjectByName('ChalkStick');
        if (stick) {
          const lenScale = 0.20 + 0.80 * Math.max(0, Math.min(1, f.chalkAmount / 100));
          stick.scale.set(1, 1, lenScale);
        }
      }
      vis.weaponPivot.rotation.x = swing * 1.15;
      vis.weaponPivot.rotation.y = swing * -0.8;
      if (f.skillGlowTimer > 0 && Math.random() < 0.35) {
        this.spawnBurst(f.x, 1.25, f.z, 0xffffff, 1, 2.8, 'chalk', 'light');
      }
      // Giant Blackboard Eraser while charging 「黒板消し」
      let eraserMesh = vis.weaponPivot.getObjectByName('ChalkGiantEraser') as THREE.Group | undefined;
      if (f.isCharging && f.chargeTimer > 0.12) {
        if (!eraserMesh) {
          eraserMesh = new THREE.Group();
          eraserMesh.name = 'ChalkGiantEraser';
          const back = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.44), new THREE.MeshToonMaterial({ color: 0xf97316, gradientMap: this.tex.toonGradient }));
          back.position.y = 0.16;
          const felt = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.18, 0.48), new THREE.MeshToonMaterial({ color: 0x334155, gradientMap: this.tex.toonGradient }));
          felt.position.y = -0.08;
          const dust = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.44), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 }));
          dust.position.y = -0.18;
          eraserMesh.add(back, felt, dust);
          eraserMesh.position.set(0, 0.25, 0.65);
          vis.weaponPivot.add(eraserMesh);
        }
        const chR = Math.min(1, f.chargeTimer / 1.2);
        eraserMesh.visible = true;
        eraserMesh.scale.setScalar(0.65 + 0.65 * chR);
        eraserMesh.rotation.z = Math.sin(elapsed * 24) * 0.15 * chR;
      } else if (eraserMesh) {
        eraserMesh.visible = false;
      }

      // Clone Soul "ボード" (Board): glides out to draw lines/shapes in CHALK's place & materializes larger during BLACKBOARD WORLD!
      if (vis.soulOrb) {
        const boardActive = f.chalkBoardDrawTimer > 0 || f.chalkInBlackboardWorld || f.chalkDrawMode !== 'none';
        if (boardActive) {
          const dx = f.chalkBoardTargetX - f.x;
          const dz = f.chalkBoardTargetZ - f.z;
          const dist = Math.hypot(dx, dz);
          const clampDist = Math.min(4.2, dist);
          const ox = dist > 0.2 ? (dx / dist) * clampDist : f.facingX * 1.3;
          const oz = dist > 0.2 ? (dz / dist) * clampDist : f.facingZ * 1.3;
          vis.soulOrb.position.set(ox, f.chalkInBlackboardWorld ? 1.85 + Math.sin(elapsed * 4.5) * 0.22 : 1.55 + Math.sin(elapsed * 6.0) * 0.15, oz);
          vis.soulOrb.scale.setScalar(f.chalkInBlackboardWorld ? 1.55 : 1.25);
          if (Math.random() < 0.22) {
            this.spawnBurst(f.x + ox, 1.3, f.z + oz, 0xfef08a, 1, 2.2, 'chalk', 'light');
          }
        } else {
          vis.soulOrb.scale.setScalar(1.0);
        }
      }

      // Floating 3D Giant Blackboard during Ultimate 「黒板いっぱいの落書き」
      let ultBoard = vis.root.getObjectByName('ChalkUltBoard') as THREE.Group | undefined;
      if (f.chalkDrawMode === 'ult' || f.chalkUltQueue.length > 0) {
        if (!ultBoard) {
          ultBoard = new THREE.Group();
          ultBoard.name = 'ChalkUltBoard';
          const frame = new THREE.Mesh(
            new THREE.BoxGeometry(3.4, 2.0, 0.14),
            new THREE.MeshToonMaterial({ color: 0xb45309, gradientMap: this.tex.toonGradient })
          );
          const slate = new THREE.Mesh(
            new THREE.BoxGeometry(3.15, 1.75, 0.16),
            new THREE.MeshBasicMaterial({ color: 0x16382a })
          );
          ultBoard.add(frame, slate);
          ultBoard.position.set(0, 3.0, -0.9);
          vis.root.add(ultBoard);
        }
        ultBoard.visible = true;
        ultBoard.rotation.y = Math.atan2(f.facingX, f.facingZ);
        ultBoard.position.y = 3.05 + Math.sin(elapsed * 3.5) * 0.12;
      } else if (ultBoard) {
        ultBoard.visible = false;
      }

      // Chalk Dust Stealth Shimmer (from Charge Attack 「黒板消し」)
      if (f.chalkStealthTimer > 0 && Math.random() < 0.35) {
        this.spawnBurst(f.x + (Math.random() - 0.5) * 1.2, 0.9 + Math.random() * 0.9, f.z + (Math.random() - 0.5) * 1.2, 0xf8fafc, 1, 1.8, 'chalk', 'light');
      }
      vis.bodyGroup.visible = f.chalkStealthTimer > 0 ? Math.floor(elapsed * 14) % 3 !== 0 : true;
    } else if (f.characterId === 'ren') {
      // REN: Flip-phone upper lid snaps open on attacks/skills and closes subtly when idle!
      const phoneObj = vis.weaponMeshes['flipphone'];
      if (phoneObj) {
        const lid = phoneObj.getObjectByName('PhoneUpperLid');
        if (lid) {
          const openAmt = f.attackAnimTimer > 0 || f.skillGlowTimer > 0 || f.isCharging ? -0.45 : -0.15 + Math.sin(elapsed * 3.0) * 0.08;
          lid.rotation.x = openAmt;
        }
      }
      vis.weaponPivot.rotation.x = swing * 0.95;
      vis.weaponPivot.rotation.y = swing * -0.55;
      if (f.renInConnectedWorld && Math.random() < 0.22) {
        this.spawnBurst(f.x, 1.35, f.z, Math.random() < 0.5 ? 0xe11d48 : 0x84cc16, 1, 3.0, 'flipphone', 'light');
      }
    } else if (f.characterId === 'lightbearer') {
      // LIGHTBEARER: Cradles large glowing Stellar Lantern in front; raises overhead during SUNLIGHT charge or SAVE THE WORLD; hides when deployed or broken!
      const lanternObj = vis.weaponMeshes['stellarlantern'];
      const hideHandLantern = f.lbLanternDeployed || f.lbLanternBroken;
      if (lanternObj) {
        lanternObj.visible = !hideHandLantern;
      }
      vis.weaponSoulHalo.visible = !hideHandLantern;
      const lumScale = 0.72 + 0.35 * (f.lbLuminance / 100);
      const liftY =
        f.lbUltSaveWorldTelegraph > 0
          ? 2.15 + (0.8 - f.lbUltSaveWorldTelegraph) * 0.9
          : f.isCharging
            ? 1.0 + Math.min(1, f.chargeTimer / 1.5) * 0.92
            : 0.96 + Math.sin(elapsed * 2.6) * 0.04;
      vis.weaponPivot.position.set(0, liftY, f.isCharging || f.lbUltSaveWorldTelegraph > 0 ? 0.22 : 0.56);
      vis.weaponPivot.rotation.set(0, elapsed * (f.lbInLastSun ? 1.8 : 0.6), 0);
      vis.weaponSoulHalo.scale.setScalar(lumScale * (f.lbInLastSun ? 1.35 : 1.0));
      const scarf = vis.bodyGroup.getObjectByName('LightbearerScarfTail');
      if (scarf) {
        const spd = Math.hypot(f.vx, f.vz);
        scarf.rotation.x = 0.22 + Math.min(0.65, spd * 0.06) + Math.sin(elapsed * 6.5) * 0.12;
      }
      if (f.lbInLastSun && Math.random() < 0.28) {
        this.spawnBurst(f.x + (Math.random() - 0.5) * 1.4, 1.2 + Math.random() * 1.1, f.z + (Math.random() - 0.5) * 1.4, 0xffd84d, 1, 2.2, 'stellarlantern', 'light');
      }
    } else {
      vis.weaponPivot.rotation.x = swing * 1.1;
      vis.weaponPivot.rotation.y = swing * -0.7;
    }

    // Universal REN CROSSTALK tangled red & lime-green signal rings on rooted fighters
    let xtalkRings = vis.bodyGroup.getObjectByName('RenCrosstalkRings') as THREE.Group | undefined;
    if (f.renCrosstalkRootTimer > 0) {
      if (!xtalkRings) {
        xtalkRings = new THREE.Group();
        xtalkRings.name = 'RenCrosstalkRings';
        const r1 = new THREE.Mesh(
          new THREE.TorusGeometry(0.88, 0.045, 6, 20),
          new THREE.MeshBasicMaterial({ color: 0xe11d48, transparent: true, opacity: 0.9 })
        );
        r1.rotation.x = Math.PI / 2.2;
        r1.position.y = 0.75;
        const r2 = new THREE.Mesh(
          new THREE.TorusGeometry(0.95, 0.04, 6, 20),
          new THREE.MeshBasicMaterial({ color: 0x84cc16, transparent: true, opacity: 0.9 })
        );
        r2.rotation.x = Math.PI / 1.8;
        r2.rotation.y = 0.7;
        r2.position.y = 1.15;
        xtalkRings.add(r1, r2);
        vis.bodyGroup.add(xtalkRings);
      }
      xtalkRings.visible = true;
      xtalkRings.rotation.y = elapsed * 5.5;
    } else if (xtalkRings) {
      xtalkRings.visible = false;
    }
    const glowScale = f.imaginationReleased
      ? 1.24 + Math.sin(elapsed * 14) * 0.08
      : f.skillGlowTimer > 0
        ? 1.32 + Math.sin(elapsed * 22) * 0.10
        : isFantasyRelease
          ? 1.12
          : 1.0;
    vis.weaponPivot.scale.setScalar(glowScale);

    // --- Clone Soul Spirit Hover & Emotional Expression ---
    if (f.characterId === 'null' || isUnknownSeparated) {
      vis.soulOrb.visible = false;
    } else {
      vis.soulOrb.visible = true;
      vis.soulOrb.position.set(
        -Math.cos(faceAngle) * 0.92,
        1.92 + Math.sin(elapsed * 4.5 + f.x) * 0.18,
        Math.sin(faceAngle) * 0.92
      );
      vis.soulOrb.rotation.y = Math.sin(elapsed * 2.0) * 0.35;

      let desiredMood: SoulMood = f.characterId === 'unknown' ? 'fierce' : 'idle';
      if (f.stunTimer > 0 || f.flashTimer > 0 || f.hp < f.maxHp * 0.3) desiredMood = 'dizzy';
      else if (f.imaginationReleased || isAttacking || f.isCharging || f.skillGlowTimer > 0 || isUnknownPossessed) desiredMood = 'fierce';
      else if (f.speedBuffTimer > 0) desiredMood = 'happy';

      if (desiredMood !== vis.soulMood) {
        vis.soulMood = desiredMood;
        (vis.soulFace.material as THREE.SpriteMaterial).map = this.tex.soulFaces[desiredMood];
      }
    }

    // Umbrella guard shield, Universal Parry frontal shield, Stun ring, Charge magic circle, Train ride
    vis.parryShield.visible = f.parryTimer > 0;
    if (f.parryTimer > 0) vis.parryShield.rotation.y = elapsed * 3.5;

    vis.universalParryShield.visible = f.universalParryTimer > 0;
    if (f.universalParryTimer > 0) {
      const pPulse = 1.0 + Math.sin(elapsed * 40) * 0.06;
      vis.universalParryShield.scale.setScalar(pPulse);
      (vis.universalParryShield.material as THREE.MeshBasicMaterial).color.setHex(
        f.universalParryTriggered ? 0xfef08a : isUnknownPossessed ? 0xef4444 : 0xe0f2fe
      );
    }

    vis.stunRing.visible = f.stunTimer > 0;
    if (f.stunTimer > 0) vis.stunRing.rotation.z = elapsed * 6;

    vis.rideTrain.visible = f.rideTimer > 0;

    const isConstTitan = f.characterId === 'construction' && f.constTitanTimer > 0;
    if (f.isCharging && f.chargeTimer > (isConstTitan ? 0.03 : 0.12)) {
      const pct = Math.min(1, f.chargeTimer / wDef.combat.chargeTime);
      vis.chargeRing.visible = true;
      vis.chargeRing.scale.setScalar(isConstTitan ? 1.35 + pct * 1.15 : 0.75 + pct * 0.75);
      vis.chargeRing.rotation.z = elapsed * (isConstTitan ? 4.8 : 3.2);
      (vis.chargeRing.material as THREE.MeshBasicMaterial).color.setHex(
        pct >= 1 ? 0xffffff : isConstTitan ? 0xfacc15 : wDef.colorHex
      );
    } else {
      vis.chargeRing.visible = false;
    }

    if (f.paintMarkTimer > 0) {
      vis.paintMarkRing.visible = true;
      vis.paintMarkRing.rotation.z = -elapsed * 2.4;
      const pulse = 0.92 + Math.sin(elapsed * 8.0) * 0.14;
      vis.paintMarkRing.scale.setScalar(pulse);
      const pmPalette = [0xe879f9, 0x38bdf8, 0xf472b6, 0xfacc15];
      const pmCol = pmPalette[Math.floor(elapsed * 3.5) % pmPalette.length];
      (vis.paintMarkRing.material as THREE.MeshBasicMaterial).color.setHex(pmCol);
    } else if (f.chalkMarkTimer > 0) {
      // CHALK 「白いチョークの印」 (+10% shape damage indicator)
      vis.paintMarkRing.visible = true;
      vis.paintMarkRing.rotation.z = elapsed * 2.8;
      const pulse = 0.96 + Math.sin(elapsed * 10.0) * 0.12;
      vis.paintMarkRing.scale.setScalar(pulse);
      (vis.paintMarkRing.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);
    } else {
      vis.paintMarkRing.visible = false;
    }

    // Billboard HP bar for enemies
    if (!f.isPlayer) {
      const ratio = Math.max(0.01, f.hp / f.maxHp);
      vis.hpBarFill.scale.x = ratio;
      vis.hpBarFill.position.x = -(1 - ratio) * 0.82;
      vis.hpBarBg.quaternion.copy(this.camera.quaternion);
      vis.hpBarFill.quaternion.copy(this.camera.quaternion);
    }

    // Hit squash feedback (plus subtle hit-stop vibrate)
    if (f.hitStopTimer > 0) {
      vis.bodyGroup.scale.set(1.06, 0.94, 1.06);
    } else if (isHit) {
      vis.bodyGroup.scale.set(1.08, 0.92, 1.08);
    } else {
      vis.bodyGroup.scale.set(1, 1, 1);
    }
  }

  private createSummonMesh(s: SummonEntity): THREE.Group {
    const grp = new THREE.Group();

    if (s.kind === 'rei_turret') {
      // REI SHOOTING WORLD floating cyan digital turret
      const body = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        new THREE.MeshToonMaterial({ color: 0x0f172a, emissive: 0x22d3ee, emissiveIntensity: 0.7, gradientMap: this.tex.toonGradient })
      );
      body.position.y = 1.15;
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.12, 0.72, 8),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
      );
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 1.15, 0.45);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.5, 0.62, 16),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;
      grp.add(body, barrel, ring);
      return grp;
    }

    if (s.kind === 'unknown_soul') {
      // UNKNOWN's independent rogue soul entity (crimson-black menacing spirit with 500 HP bar!)
      const bodyGrp = new THREE.Group();
      bodyGrp.name = 'RogueSoulBody';
      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(s.radius * 0.82, 1),
        new THREE.MeshToonMaterial({
          color: 0x1c060c,
          emissive: 0xdc2626,
          emissiveIntensity: 0.9,
          gradientMap: this.tex.toonGradient,
        })
      );
      const aura = new THREE.Mesh(
        new THREE.SphereGeometry(s.radius * 1.15, 12, 10),
        new THREE.MeshBasicMaterial({
          color: 0xdc2626,
          transparent: true,
          opacity: 0.35,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      aura.name = 'RogueSoulAura';
      const face = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.tex.soulFaces.fierce, transparent: true, depthWrite: false })
      );
      face.position.set(0, 0.08, s.radius * 0.88);
      face.scale.setScalar(s.radius * 1.35);
      const hornL = new THREE.Mesh(
        new THREE.ConeGeometry(0.16, 0.52, 5),
        new THREE.MeshBasicMaterial({ color: 0xff1f42 })
      );
      hornL.position.set(-0.34, 0.54, 0);
      hornL.rotation.z = 0.4;
      const hornR = hornL.clone();
      hornR.position.x = 0.34;
      hornR.rotation.z = -0.4;
      bodyGrp.add(core, aura, face, hornL, hornR);

      // Independent HP bar above separated soul (500 HP)
      const hpBg = new THREE.Mesh(
        new THREE.PlaneGeometry(1.48, 0.2),
        new THREE.MeshBasicMaterial({ color: 0x090d1a, side: THREE.DoubleSide })
      );
      hpBg.name = 'SoulHpBg';
      hpBg.position.set(0, 1.32, 0);
      hpBg.renderOrder = 14;
      const hpFill = new THREE.Mesh(
        new THREE.PlaneGeometry(1.36, 0.12),
        new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide })
      );
      hpFill.name = 'SoulHpFill';
      hpFill.position.set(0, 1.32, 0.02);
      hpFill.renderOrder = 15;

      grp.add(bodyGrp, hpBg, hpFill);
      return grp;
    }

    if (s.kind === 'mirror_clone') {
      // MIRROR's Mirror Clone: uses MIRROR's actual 3D model + independent HP bar + attack telegraph ring!
      const bodyGrp = new THREE.Group();
      bodyGrp.name = 'MirrorCloneBody';
      const cDef = CHARACTERS.mirror;
      const app = cDef.appearance;
      const rig: FighterRig = { pelvis: null, torso: null, head: null, armL: null, armR: null, legL: null, legR: null };
      if (this.fighterTemplate) {
        const clone = this.fighterTemplate.clone(true);
        clone.scale.set(app.scaleX, app.scaleY, app.scaleZ);
        clone.traverse((obj) => {
          if (obj.name === 'Pelvis') rig.pelvis = obj;
          else if (obj.name === 'TorsoPivot') rig.torso = obj;
          else if (obj.name === 'HeadPivot') rig.head = obj;
          else if (obj.name === 'ArmLPivot') rig.armL = obj;
          else if (obj.name === 'ArmRPivot') rig.armR = obj;
          else if (obj.name === 'LegLPivot') rig.legL = obj;
          else if (obj.name === 'LegRPivot') rig.legR = obj;

          if ((obj as THREE.Mesh).isMesh && !obj.userData.isOutline) {
            const m = obj as THREE.Mesh;
            const orig = m.material as THREE.MeshToonMaterial;
            if (!orig) return;
            const mat = orig.clone();
            if (mat.name.includes('Coat')) mat.color.setHex(app.coatColor).lerp(new THREE.Color(0xe0f2fe), 0.35);
            else if (mat.name.includes('Accent')) {
              mat.color.setHex(0x67e8f9);
              mat.emissive.setHex(0x67e8f9);
              mat.emissiveIntensity = 1.1;
            } else if (mat.name.includes('Hair')) mat.color.setHex(app.hairColor);
            mat.transparent = true;
            mat.opacity = 0.84;
            m.material = mat;
          }
        });
        bodyGrp.add(clone);
        this.attachCharacterOutfit(rig, bodyGrp, 'mirror');
      } else {
        const fb = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.4, 0.88, 6, 10),
          new THREE.MeshToonMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.84, gradientMap: this.tex.toonGradient })
        );
        fb.position.y = 0.9;
        bodyGrp.add(fb);
      }
      // Equip handmirror on right arm
      const wp = new THREE.Group();
      const mirrorMesh = this.buildProceduralWeapon('handmirror');
      wp.add(mirrorMesh);
      if (rig.armR) {
        rig.armR.rotation.x = -0.35;
        wp.position.set(0.08, -0.54, 0.14);
        rig.armR.add(wp);
      } else {
        wp.position.set(0.54, 0.95, 0.28);
        bodyGrp.add(wp);
      }

      // Base reflective ring
      const baseRing = new THREE.Mesh(
        new THREE.RingGeometry(0.72, 0.94, 24),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      baseRing.rotation.x = -Math.PI / 2;
      baseRing.position.y = 0.05;

      // Clear attack telegraph ring (visible right before clone fires)
      const tele = new THREE.Mesh(
        new THREE.PlaneGeometry(2.3, 2.3),
        new THREE.MeshBasicMaterial({
          map: this.tex.vfxMagicCircle,
          color: 0x67e8f9,
          transparent: true,
          opacity: 0.95,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      tele.name = 'CloneTelegraph';
      tele.rotation.x = -Math.PI / 2;
      tele.position.y = 0.12;
      tele.visible = false;

      // Independent HP bar above clone so enemies can counterplay
      const hpBg = new THREE.Mesh(
        new THREE.PlaneGeometry(1.48, 0.2),
        new THREE.MeshBasicMaterial({ color: 0x090d1a, side: THREE.DoubleSide })
      );
      hpBg.name = 'CloneHpBg';
      hpBg.position.set(0, 2.52, 0);
      hpBg.renderOrder = 14;
      const hpFill = new THREE.Mesh(
        new THREE.PlaneGeometry(1.36, 0.12),
        new THREE.MeshBasicMaterial({ color: 0x67e8f9, side: THREE.DoubleSide })
      );
      hpFill.name = 'CloneHpFill';
      hpFill.position.set(0, 2.52, 0.02);
      hpFill.renderOrder = 15;

      grp.add(bodyGrp, baseRing, tele, hpBg, hpFill);
      return grp;
    }

    if (s.kind === 'prog_cpu') {
      // GAME START Ally Mini CPU character (retro arcade bot with glowing visor, antenna & HP bar)
      const bodyGrp = new THREE.Group();
      bodyGrp.name = 'ProgCpuBody';
      const mainCol = s.isGoldenCpu ? 0xfbbf24 : 0xa3e635;
      const torso = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.72, 0.64),
        new THREE.MeshToonMaterial({ color: 0x111827, emissive: mainCol, emissiveIntensity: 0.35, gradientMap: this.tex.toonGradient })
      );
      const visor = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.22, 0.08),
        new THREE.MeshBasicMaterial({ color: s.isGoldenCpu ? 0xfef08a : 0x38bdf8 })
      );
      visor.position.set(0, 0.12, 0.32);
      const ant = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.32, 6),
        new THREE.MeshBasicMaterial({ color: mainCol })
      );
      ant.position.set(0, 0.52, 0);
      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 8),
        new THREE.MeshBasicMaterial({ color: mainCol })
      );
      tip.position.set(0, 0.7, 0);
      bodyGrp.add(torso, visor, ant, tip);

      const hpBg = new THREE.Mesh(
        new THREE.PlaneGeometry(1.22, 0.17),
        new THREE.MeshBasicMaterial({ color: 0x090d1a, side: THREE.DoubleSide })
      );
      hpBg.name = 'CpuHpBg';
      hpBg.position.set(0, 1.05, 0);
      hpBg.renderOrder = 14;
      const hpFill = new THREE.Mesh(
        new THREE.PlaneGeometry(1.12, 0.1),
        new THREE.MeshBasicMaterial({ color: mainCol, side: THREE.DoubleSide })
      );
      hpFill.name = 'CpuHpFill';
      hpFill.position.set(0, 1.05, 0.02);
      hpFill.renderOrder = 15;

      grp.add(bodyGrp, hpBg, hpFill);
      return grp;
    }

    if (s.kind === 'cattia_giant_cat') {
      // CATTIA Ult: 「ナインライブス — NINE LIVES」 Translucent glowing Giant Spirit Cat with ears, tail, HP bar & dash telegraph
      const bodyGrp = new THREE.Group();
      bodyGrp.name = 'GiantCatBody';
      const spiritMat = new THREE.MeshToonMaterial({
        color: 0xe0f2fe,
        emissive: 0x93c5fd,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.86,
        gradientMap: this.tex.toonGradient,
      });
      const creamMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.92 });
      const torso = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 2.1), spiritMat);
      torso.position.set(0, 0.72, 0);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), spiritMat);
      head.position.set(0, 1.32, 0.95);
      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.56, 4), creamMat);
      earL.position.set(-0.42, 1.96, 0.92);
      earL.rotation.z = 0.24;
      const earR = earL.clone();
      earR.position.x = 0.42;
      earR.rotation.z = -0.24;
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), eyeMat);
      eyeL.position.set(-0.24, 1.38, 1.54);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.24;
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.55, 8), spiritMat);
      tail.position.set(0, 1.25, -1.25);
      tail.rotation.x = -0.65;
      bodyGrp.add(torso, head, earL, earR, eyeL, eyeR, tail);

      // Dash telegraph line (lights up when telegraphTimer > 0)
      const tele = new THREE.Mesh(
        new THREE.PlaneGeometry(1.6, 6.8),
        new THREE.MeshBasicMaterial({
          color: 0xfef3c7,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      tele.name = 'CatTelegraph';
      tele.rotation.x = -Math.PI / 2;
      tele.position.set(0, 0.14, 3.8);
      tele.visible = false;

      const hpBg = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 0.2),
        new THREE.MeshBasicMaterial({ color: 0x090d1a, side: THREE.DoubleSide })
      );
      hpBg.name = 'CpuHpBg';
      hpBg.position.set(0, 2.55, 0);
      hpBg.renderOrder = 14;
      const hpFill = new THREE.Mesh(
        new THREE.PlaneGeometry(1.78, 0.12),
        new THREE.MeshBasicMaterial({ color: 0x93c5fd, side: THREE.DoubleSide })
      );
      hpFill.name = 'CpuHpFill';
      hpFill.position.set(0, 2.55, 0.02);
      hpFill.renderOrder = 15;

      grp.add(bodyGrp, tele, hpBg, hpFill);
      return grp;
    }

    if (s.kind === 'anim_afterimage') {
      // ANIMATION Skill 2 「ループ再生」: reuses fighterTemplate as a translucent yellow hand-drawn afterimage!
      const ghostMat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.52,
        wireframe: false,
      });
      if (this.fighterTemplate) {
        const clone = this.fighterTemplate.clone(true);
        clone.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            (obj as THREE.Mesh).material = ghostMat;
          }
        });
        grp.add(clone);
      } else {
        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.9, 6, 10), ghostMat);
        body.position.y = 1.0;
        grp.add(body);
      }
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.65, 0.9, 16),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;
      grp.add(ring);
      return grp;
    }

    if (s.kind === 'const_turret') {
      // CONSTRUCTION Skill 2 「砲台」: studded orange/yellow block turret with twin barrels & HP bar
      const baseMat = new THREE.MeshToonMaterial({ color: 0xf97316, gradientMap: this.tex.toonGradient });
      const topMat = new THREE.MeshToonMaterial({ color: 0xfacc15, gradientMap: this.tex.toonGradient });
      const darkMat = new THREE.MeshToonMaterial({ color: 0x1e293b, gradientMap: this.tex.toonGradient });
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.85, 1.3), baseMat);
      base.position.y = 0.42;
      const head = new THREE.Group();
      head.name = 'TurretHead';
      head.position.y = 1.05;
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.95), topMat);
      const barrelL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.9, 8), darkMat);
      barrelL.rotation.x = Math.PI / 2;
      barrelL.position.set(-0.22, 0.05, 0.65);
      const barrelR = barrelL.clone();
      barrelR.position.x = 0.22;
      head.add(core, barrelL, barrelR);

      const hpBg = new THREE.Mesh(
        new THREE.PlaneGeometry(1.2, 0.14),
        new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide })
      );
      hpBg.name = 'CpuHpBg';
      hpBg.position.set(0, 1.95, 0);
      const hpFill = new THREE.Mesh(
        new THREE.PlaneGeometry(1.12, 0.09),
        new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide })
      );
      hpFill.name = 'CpuHpFill';
      hpFill.position.set(0, 1.95, 0.01);
      grp.add(base, head, hpBg, hpFill);
      return grp;
    }

    if (s.kind === 'bowling_pin') {
      // BOWLER Skill 2 「ピンセッティング」: crisp white bowling pin with red neck stripes
      const whiteMat = new THREE.MeshToonMaterial({ color: 0xf8fafc, gradientMap: this.tex.toonGradient });
      const redMat = new THREE.MeshToonMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.25, gradientMap: this.tex.toonGradient });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.95, 12), whiteMat);
      body.position.y = 0.48;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.34, 12), whiteMat);
      neck.position.y = 1.08;
      const stripe1 = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.145, 0.08, 12), redMat);
      stripe1.position.y = 1.02;
      const stripe2 = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.132, 0.07, 12), redMat);
      stripe2.position.y = 1.15;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 10, 8), whiteMat);
      head.position.y = 1.32;
      grp.add(body, neck, stripe1, stripe2, head);
      return grp;
    }

    if (s.kind === 'aquarium_fish') {
      // Translucent orange & cyan imaginary goldfish
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 10, 8),
        new THREE.MeshToonMaterial({ color: 0xfb923c, emissive: 0x38bdf8, emissiveIntensity: 0.35, transparent: true, opacity: 0.9, gradientMap: this.tex.toonGradient })
      );
      body.scale.set(0.75, 0.85, 1.5);
      body.position.y = 0.72;
      const tail = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.42, 4),
        new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.85 })
      );
      tail.rotation.x = Math.PI / 2;
      tail.position.set(0, 0.72, -0.52);
      grp.add(body, tail);
      return grp;
    }

    if (s.kind === 'aquarium_jellyfish') {
      // Translucent glowing blue jellyfish with floating tentacles
      const bell = new THREE.Mesh(
        new THREE.SphereGeometry(0.62, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 })
      );
      bell.position.y = 1.15;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(3.1, 3.5, 28),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;
      grp.add(bell, ring);
      for (let t = 0; t < 4; t++) {
        const a = (t / 4) * Math.PI * 2;
        const tent = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.02, 0.75, 6),
          new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.75 })
        );
        tent.position.set(Math.cos(a) * 0.28, 0.68, Math.sin(a) * 0.28);
        grp.add(tent);
      }
      return grp;
    }

    if (s.kind === 'aquarium_octopus') {
      // Translucent orange-pink octopus with vortex pull ring
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.58, 12, 10),
        new THREE.MeshToonMaterial({ color: 0xfb923c, emissive: 0xf43f5e, emissiveIntensity: 0.35, transparent: true, opacity: 0.88, gradientMap: this.tex.toonGradient })
      );
      head.position.y = 0.85;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(3.8, 4.4, 28),
        new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;
      grp.add(head, ring);
      return grp;
    }

    if (s.kind === 'aquarium_ray') {
      // Wide floating translucent manta ray shield blocking up to 3 enemy normal projectiles
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.14, 1.15),
        new THREE.MeshToonMaterial({ color: 0x38bdf8, emissive: 0x7dd3fc, emissiveIntensity: 0.5, transparent: true, opacity: 0.78, gradientMap: this.tex.toonGradient })
      );
      wing.position.y = 1.05;
      const tail = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.07, 1.1, 6),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85 })
      );
      tail.rotation.x = Math.PI / 2;
      tail.position.set(0, 1.05, -0.95);
      grp.add(wing, tail);
      return grp;
    }

    if(s.kind==='mousetrap_decoy'){
      const mat=(color:number)=>new THREE.MeshToonMaterial({color,gradientMap:this.tex.toonGradient});
      const body=new THREE.Mesh(new THREE.BoxGeometry(.49,.66,.32),mat(0x1c1917));body.position.y=.99;grp.add(body);
      const head=new THREE.Mesh(new THREE.SphereGeometry(.24,12,8),mat(0xe6bb9f));head.position.y=1.51;grp.add(head);
      const cap=new THREE.Mesh(new THREE.SphereGeometry(.25,12,8,0,Math.PI*2,0,Math.PI*.55),mat(0xf59e0b));cap.position.y=1.65;grp.add(cap);
      const brim=new THREE.Mesh(new THREE.BoxGeometry(.24,.045,.16),mat(0x1c1917));brim.position.set(.19,1.64,.04);grp.add(brim);
      const ant=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.18,8),mat(0xa855f7));ant.position.y=1.85;grp.add(ant);
      for(const side of [-1,1]){const arm=new THREE.Group();arm.name='DecoyArm'+side;arm.position.set(side*.32,1.23,0);const mesh=new THREE.Mesh(new THREE.BoxGeometry(.16,.49,.17),mat(0x1c1917));mesh.position.y=-.2;arm.add(mesh);grp.add(arm);const leg=new THREE.Group();leg.name='DecoyLeg'+side;leg.position.set(side*.13,.66,0);const l=new THREE.Mesh(new THREE.BoxGeometry(.19,.54,.22),mat(0x292524));l.position.y=-.25;leg.add(l);grp.add(leg);}
      const pouch=new THREE.Mesh(new THREE.BoxGeometry(.18,.14,.12),mat(0xf59e0b));pouch.position.set(.17,.85,.21);grp.add(pouch);
      return grp;
    }

    if (s.kind === 'duel_monster' || s.kind === 'duel_legend') {
      // DUELIST Summoned Monsters, Fusion Monsters & Legendary Ace Summons
      const isLegend = s.kind === 'duel_legend';
      const isFusion = Boolean(s.duelFusionKind);
      const evolved = Boolean(s.duelEvolved);
      const scale = isLegend ? 1.65 : isFusion ? 1.42 : evolved ? 1.25 : 1.0;
      const col = s.color;
      const baseRing = new THREE.Mesh(
        new THREE.RingGeometry(s.radius * 0.72, s.radius * 1.08, 20),
        new THREE.MeshBasicMaterial({
          color: isLegend ? 0xfef08a : isFusion ? 0x38bdf8 : evolved ? 0xeab308 : col,
          transparent: true,
          opacity: 0.88,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      baseRing.rotation.x = -Math.PI / 2;
      baseRing.position.y = 0.07;

      // Mimic disguised as treasure chest!
      if (!isLegend && !isFusion && s.duelCardKind === 'mimic' && !s.duelMimicRevealed) {
        const chest = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.68, 0.72),
          new THREE.MeshToonMaterial({ color: 0xb45309, emissive: 0xf59e0b, emissiveIntensity: 0.35, gradientMap: this.tex.toonGradient })
        );
        chest.position.y = 0.38;
        const clasp = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.22, 0.76),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        clasp.position.y = 0.42;
        grp.add(baseRing, chest, clasp);
        return grp;
      }

      const bodyGeo =
        isLegend && s.duelLegendKind === 'aegis_titan'
          ? new THREE.CylinderGeometry(0.62 * scale, 0.78 * scale, 1.25 * scale, 8)
          : isLegend && s.duelLegendKind === 'phantom_emperor'
            ? new THREE.ConeGeometry(0.55 * scale, 1.35 * scale, 6)
            : isLegend || s.duelCardKind === 'dragon' || s.duelFusionKind === 'arcane_dragon'
              ? new THREE.OctahedronGeometry(0.56 * scale, 1)
              : s.duelCardKind === 'golem' ||
                  s.duelCardKind === 'mech_knight' ||
                  s.duelFusionKind === 'slime_golem' ||
                  s.duelFusionKind === 'guardian_titan'
                ? new THREE.BoxGeometry(0.88 * scale, 1.15 * scale, 0.88 * scale)
                : new THREE.IcosahedronGeometry(0.48 * scale, 1);

      const body = new THREE.Mesh(
        bodyGeo,
        new THREE.MeshToonMaterial({
          color: col,
          emissive: isLegend ? 0xf97316 : isFusion ? 0x38bdf8 : col,
          emissiveIntensity: isLegend ? 0.68 : isFusion ? 0.58 : evolved ? 0.5 : 0.36,
          gradientMap: this.tex.toonGradient,
        })
      );
      body.position.y = 0.68 * scale;
      grp.add(baseRing, body);

      if (isLegend || s.duelCardKind === 'dragon' || s.duelFusionKind === 'arcane_dragon') {
        const wingL = new THREE.Mesh(
          new THREE.BoxGeometry(0.95 * scale, 0.12, 0.55 * scale),
          new THREE.MeshBasicMaterial({ color: isLegend ? 0xfef08a : 0xeab308, transparent: true, opacity: 0.84 })
        );
        wingL.position.set(-0.78 * scale, 0.85 * scale, -0.1);
        wingL.rotation.z = 0.32;
        const wingR = wingL.clone();
        wingR.position.x = 0.78 * scale;
        wingR.rotation.z = -0.32;
        grp.add(wingL, wingR);
      }
      if (evolved || isLegend || isFusion) {
        const crown = new THREE.Mesh(
          new THREE.TorusGeometry(0.48 * scale, 0.05, 6, 16),
          new THREE.MeshBasicMaterial({ color: isFusion ? 0x38bdf8 : 0xfef08a })
        );
        crown.rotation.x = Math.PI / 2;
        crown.position.y = 1.48 * scale;
        grp.add(crown);
      }
      return grp;
    }

    // Default: IROHA Paint creature summon
    const body = new THREE.Mesh(
      new THREE.IcosahedronGeometry(s.radius, 1),
      new THREE.MeshToonMaterial({
        map: this.tex.domainPaint,
        color: s.color,
        emissive: s.color,
        emissiveIntensity: 0.35,
        gradientMap: this.tex.toonGradient,
      })
    );
    body.castShadow = this.highQuality;
    const face = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.tex.soulFaces.fierce, transparent: true, depthWrite: false })
    );
    face.position.set(0, 0.12, s.radius * 0.9);
    face.scale.setScalar(s.radius * 1.35);
    const earL = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.45, 6),
      new THREE.MeshToonMaterial({ color: 0xfbbf24, gradientMap: this.tex.toonGradient })
    );
    earL.position.set(-0.36, 0.56, 0);
    earL.rotation.z = 0.35;
    const earR = earL.clone();
    earR.position.x = 0.36;
    earR.rotation.z = -0.35;
    grp.add(body, face, earL, earR);
    return grp;
  }

  private createProjectileMesh(kind: string, radius: number, color: number, cracked = false): THREE.Object3D {
    if(kind.startsWith('aster_')){
      const g=new THREE.Group();
      if(kind==='aster_orb'){
        const orb=new THREE.Mesh(new THREE.SphereGeometry(radius,12,8),new THREE.MeshBasicMaterial({color:0xffcf66}));const ring=new THREE.Mesh(new THREE.TorusGeometry(radius*1.08,.04,5,18),new THREE.MeshBasicMaterial({color:0xb8a8ff}));ring.rotation.x=.7;g.add(orb,ring);return g;
      }
      const shape=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=radius*(i%2?.42:1),x=Math.cos(a)*r,y=Math.sin(a)*r;if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);}shape.closePath();
      const star=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));g.add(star);const cross=star.clone();cross.rotation.y=Math.PI/2;g.add(cross);
      if(kind==='aster_charge'){const ring=new THREE.Mesh(new THREE.TorusGeometry(radius*.78,radius*.055,6,18),new THREE.MeshBasicMaterial({color:0xffcf66}));ring.rotation.y=.55;g.add(ring);}return g;
    }
    if(kind==='collector_cap'||kind==='collector_coin'){
      const group=new THREE.Group();const coin=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,radius*.28,kind==='collector_cap'?12:20),new THREE.MeshStandardMaterial({color,metalness:kind==='collector_coin'?.45:.05,roughness:.43}));coin.rotation.x=Math.PI/2;group.add(coin);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(radius*.79,radius*.075,5,16),new THREE.MeshBasicMaterial({color:0xfff0b8}));rim.position.z=radius*.15;group.add(rim);return group;
    }
    if (kind === 'aqua_shot' || kind === 'aqua_burst') {
      const grp = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 14, 10),
        new THREE.MeshToonMaterial({
          color: 0x38bdf8,
          emissive: 0x7dd3fc,
          emissiveIntensity: kind === 'aqua_burst' ? 0.65 : 0.45,
          transparent: true,
          opacity: 0.88,
          gradientMap: this.tex.toonGradient,
        })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 1.05, Math.max(0.04, radius * 0.12), 6, 14),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.8 })
      );
      grp.add(sphere, ring);
      return grp;
    }
    if (kind === 'aqua_shark') {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 0.72, radius * 2.8, 8),
        new THREE.MeshToonMaterial({ color: 0x0284c7, emissive: 0x38bdf8, emissiveIntensity: 0.55, transparent: true, opacity: 0.9, gradientMap: this.tex.toonGradient })
      );
      body.rotation.x = Math.PI / 2;
      const fin = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 0.35, radius * 0.9, 4),
        new THREE.MeshBasicMaterial({ color: 0xbae6fd })
      );
      fin.position.set(0, radius * 0.65, -radius * 0.2);
      grp.add(body, fin);
      return grp;
    }
    if (kind === 'aqua_whale') {
      // AQUARIUM Ultimate: Giant translucent imaginary whale swimming through the air!
      const grp = new THREE.Group();
      const whaleMat = new THREE.MeshToonMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.82,
        gradientMap: this.tex.toonGradient,
      });
      const body = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.88, 16, 12), whaleMat);
      body.scale.set(0.95, 0.72, 2.25);
      const belly = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.72, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.75 })
      );
      belly.scale.set(0.85, 0.4, 2.0);
      belly.position.y = -radius * 0.28;
      const fluke = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.9, 0.22, radius * 0.95), whaleMat);
      fluke.position.set(0, 0.1, -radius * 2.1);
      const finL = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.2, 0.18, radius * 0.65), whaleMat);
      finL.position.set(-radius * 0.95, -0.2, radius * 0.25);
      finL.rotation.z = 0.28;
      const finR = finL.clone();
      finR.position.x = radius * 0.95;
      finR.rotation.z = -0.28;
      grp.add(body, belly, fluke, finL, finR);
      return grp;
    }
    if (kind === 'crusher_drill') {
      // CRUSHER Charge Attack 「装甲破壊」: Giant spinning yellow/steel demolition drill cone
      const grp = new THREE.Group();
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 0.85, radius * 2.6, 8),
        new THREE.MeshToonMaterial({ color: 0xfacc15, emissive: 0xef4444, emissiveIntensity: 0.45, gradientMap: this.tex.toonGradient })
      );
      cone.rotation.x = Math.PI / 2;
      const spiral = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.62, 0.11, 6, 12),
        new THREE.MeshBasicMaterial({ color: 0x18181b })
      );
      spiral.position.z = -radius * 0.35;
      const tipGlow = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.32, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      tipGlow.position.z = radius * 1.1;
      grp.add(cone, spiral, tipGlow);
      return grp;
    }
    if (kind === 'crusher_stop_plug') {
      // CRUSHER Skill 2 「緊急停止」: Red-black emergency stop button device with flashing beacon
      const grp = new THREE.Group();
      const housing = new THREE.Mesh(
        new THREE.BoxGeometry(radius * 1.5, radius * 1.1, radius * 1.5),
        new THREE.MeshToonMaterial({ color: 0xfacc15, gradientMap: this.tex.toonGradient })
      );
      const btn = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.52, radius * 0.58, radius * 0.48, 12),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      btn.position.y = radius * 0.65;
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.95, 0.06, 6, 14),
        new THREE.MeshBasicMaterial({ color: 0x18181b })
      );
      ring.rotation.x = Math.PI / 2;
      grp.add(housing, btn, ring);
      return grp;
    }
    if (kind === 'crusher_demo_arm') {
      // CRUSHER Ultimate 「完全解体」: Giant cel-shaded hydraulic demolition claw arm
      const grp = new THREE.Group();
      if (this.propTemplates.demo_arm) {
        const clone = this.propTemplates.demo_arm.clone(true);
        clone.scale.setScalar(1.05);
        clone.position.y = -0.7;
        grp.add(clone);
      } else {
        const boom = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 1.0, 3.6),
          new THREE.MeshToonMaterial({ color: 0xfacc15, gradientMap: this.tex.toonGradient })
        );
        const clawL = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.7, 2.1),
          new THREE.MeshToonMaterial({ color: 0xef4444, gradientMap: this.tex.toonGradient })
        );
        clawL.position.set(-0.75, 0, 2.2);
        clawL.rotation.y = 0.25;
        const clawR = clawL.clone();
        clawR.position.x = 0.75;
        clawR.rotation.y = -0.25;
        grp.add(boom, clawL, clawR);
      }
      return grp;
    }
    if (kind === 'chem_flask' || kind === 'chem_heavy') {
      // CHEMIST Normal/Charge: Glowing colorful reagent flask / sphere with bubble halo
      const grp = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(radius * (kind === 'chem_heavy' ? 1.1 : 0.92), 12, 10),
        new THREE.MeshToonMaterial({
          color,
          emissive: color,
          emissiveIntensity: kind === 'chem_heavy' ? 0.8 : 0.55,
          transparent: true,
          opacity: 0.9,
          gradientMap: this.tex.toonGradient,
        })
      );
      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.35, radius * 0.42, radius * 0.7, 8),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.78 })
      );
      neck.position.y = radius * 0.85;
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 1.12, 0.055, 6, 14),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.65 })
      );
      halo.rotation.x = Math.PI / 2;
      grp.add(body, neck, halo);
      return grp;
    }
    if (kind === 'mousetrap_snap' || kind === 'mousetrap_heavy') {
      const grp = new THREE.Group();
      const s = kind === 'mousetrap_heavy' ? 1.35 : 0.92;
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.46 * s, 0.08 * s, 0.62 * s),
        new THREE.MeshToonMaterial({ color: 0xf59e0b, emissive: 0xf97316, emissiveIntensity: 0.45, gradientMap: this.tex.toonGradient })
      );
      const bail = new THREE.Mesh(
        new THREE.TorusGeometry(0.24 * s, 0.035 * s, 6, 12, Math.PI),
        new THREE.MeshBasicMaterial({ color: 0xa855f7 })
      );
      bail.position.y = 0.08 * s;
      grp.add(board, bail);
      return grp;
    }
    if (kind === 'switch_bolt' || kind === 'switch_pulse' || kind === 'switch_laser') {
      const grp = new THREE.Group();
      if (kind === 'switch_laser') {
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 2.2, 8),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee })
        );
        beam.rotation.x = Math.PI / 2;
        grp.add(beam);
      } else {
        const btn = new THREE.Mesh(
          new THREE.CylinderGeometry(radius * 0.9, radius * 1.0, 0.24, 12),
          new THREE.MeshToonMaterial({ color, emissive: color, emissiveIntensity: 0.65, gradientMap: this.tex.toonGradient })
        );
        const rim = new THREE.Mesh(
          new THREE.TorusGeometry(radius * 1.05, 0.05, 6, 14),
          new THREE.MeshBasicMaterial({ color: 0xcbd5e1 })
        );
        rim.rotation.x = Math.PI / 2;
        grp.add(btn, rim);
      }
      return grp;
    }
    if (kind === 'slime_grab') {
      const grp = new THREE.Group();
      const fist = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 1.1, 12, 10),
        new THREE.MeshToonMaterial({ color: 0x34d399, emissive: 0x34d399, emissiveIntensity: 0.55, transparent: true, opacity: 0.85, gradientMap: this.tex.toonGradient })
      );
      const trail = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.24, 1.8, 8),
        new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.68 })
      );
      trail.rotation.x = Math.PI / 2;
      trail.position.z = -0.9;
      grp.add(fist, trail);
      return grp;
    }
    if (kind === 'card_blank' || kind === 'card_proto' || kind === 'card_custom') {
      const grp = new THREE.Group();
      const s = kind === 'card_blank' ? 1.0 : 1.35;
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(0.42 * s, 0.04, 0.58 * s),
        new THREE.MeshToonMaterial({ color: 0xfef9c3, emissive: color, emissiveIntensity: 0.6, gradientMap: this.tex.toonGradient })
      );
      const glow = new THREE.Mesh(
        new THREE.RingGeometry(0.32 * s, 0.44 * s, 14),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
      );
      glow.rotation.x = -Math.PI / 2;
      grp.add(card, glow);
      return grp;
    }
    if (kind === 'duel_bolt' || kind === 'duel_sacrifice' || kind === 'duel_monster_shot') {
      const grp = new THREE.Group();
      const s = kind === 'duel_sacrifice' ? 1.65 : 1.0;
      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(radius * s, 0),
        new THREE.MeshToonMaterial({ color, emissive: color, emissiveIntensity: 0.72, gradientMap: this.tex.toonGradient })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 1.2 * s, 0.05, 6, 14),
        new THREE.MeshBasicMaterial({ color: 0xeab308 })
      );
      ring.rotation.x = Math.PI / 2;
      grp.add(core, ring);
      return grp;
    }
    if (kind === 'drink_shot' || kind === 'drink_blast') {
      const grp = new THREE.Group();
      const isBlast = kind === 'drink_blast';
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(radius * (isBlast ? 1.05 : 0.92), 12, 10),
        new THREE.MeshToonMaterial({ color, emissive: color, emissiveIntensity: isBlast ? 0.85 : 0.65, gradientMap: this.tex.toonGradient })
      );
      core.scale.set(isBlast ? 1.35 : 0.95, 0.85, isBlast ? 1.55 : 1.35);
      const foam = new THREE.Mesh(
        new THREE.TorusGeometry(radius * (isBlast ? 1.15 : 0.95), isBlast ? 0.09 : 0.05, 6, 14),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.82 })
      );
      foam.rotation.x = Math.PI / 2;
      const bub1 = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.28, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      bub1.position.set(radius * 0.65, radius * 0.35, -radius * 0.5);
      const bub2 = bub1.clone();
      bub2.scale.setScalar(0.75);
      bub2.position.set(-radius * 0.6, -radius * 0.2, -radius * 0.7);
      grp.add(core, foam, bub1, bub2);
      return grp;
    }
    if (kind === 'soda_rocket_giant') {
      const grp = new THREE.Group();
      const shell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.48, 2.3, 14),
        new THREE.MeshToonMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.58, gradientMap: this.tex.toonGradient })
      );
      shell.rotation.x = Math.PI / 2;
      const liq = new THREE.Mesh(
        new THREE.CylinderGeometry(0.40, 0.42, 1.85, 12),
        new THREE.MeshToonMaterial({ color, emissive: color, emissiveIntensity: 0.85, gradientMap: this.tex.toonGradient })
      );
      liq.rotation.x = Math.PI / 2;
      const nose = new THREE.Mesh(
        new THREE.ConeGeometry(0.46, 0.72, 14),
        new THREE.MeshToonMaterial({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 0.55, gradientMap: this.tex.toonGradient })
      );
      nose.rotation.x = Math.PI / 2;
      nose.position.z = 1.5;
      const plume = new THREE.Mesh(
        new THREE.ConeGeometry(0.50, 1.5, 10),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85 })
      );
      plume.rotation.x = -Math.PI / 2;
      plume.position.z = -1.9;
      grp.add(shell, liq, nose, plume);
      return grp;
    }
    if (kind === 'bowling_ball' || kind === 'bowling_curve' || kind === 'bowling_giant') {
      const grp = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 16, 12),
        new THREE.MeshToonMaterial({
          color,
          emissive: kind === 'bowling_giant' ? 0xfacc15 : 0xf97316,
          emissiveIntensity: kind === 'bowling_giant' ? 0.55 : 0.32,
          gradientMap: this.tex.toonGradient,
        })
      );
      const stripe = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.98, Math.max(0.05, radius * 0.1), 8, 16),
        new THREE.MeshBasicMaterial({ color: kind === 'bowling_curve' ? 0xfacc15 : 0x18181b })
      );
      stripe.rotation.x = Math.PI / 2;
      grp.add(sphere, stripe);
      return grp;
    }
    if (kind === 'music_note') {
      const grp = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color });
      const head = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.65, 10, 8), mat);
      const stem = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.22, radius * 1.75, radius * 0.22), mat);
      stem.position.set(radius * 0.42, radius * 0.72, 0);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.75, radius * 0.32, radius * 0.18), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
      flag.position.set(radius * 0.72, radius * 1.42, 0);
      grp.add(head, stem, flag);
      return grp;
    }
    if (kind === 'const_turret_shot') {
      return new THREE.Mesh(
        new THREE.BoxGeometry(radius * 1.35, radius * 1.35, radius * 1.35),
        new THREE.MeshToonMaterial({ color: 0xfacc15, emissive: 0xf97316, emissiveIntensity: 0.45, gradientMap: this.tex.toonGradient })
      );
    }
    if (kind === 'car' && this.propTemplates.car) {
      const grp = new THREE.Group();
      const inst = this.propTemplates.car.clone(true);
      inst.position.y = -0.3;
      // Red unparryable warning ring around speeding car
      const warn = new THREE.Mesh(
        new THREE.RingGeometry(radius * 1.15, radius * 1.38, 24),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
      );
      warn.rotation.x = -Math.PI / 2;
      warn.position.y = -0.82;
      grp.add(inst, warn);
      return grp;
    }
    if (kind === 'giant_train' && this.propTemplates.train_giant) {
      const grp = new THREE.Group();
      const inst = this.propTemplates.train_giant.clone(true);
      inst.position.y = -0.8;
      // Red unparryable warning aura for giant express train
      const warn = new THREE.Mesh(
        new THREE.RingGeometry(radius * 1.05, radius * 1.28, 28),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
      );
      warn.rotation.x = -Math.PI / 2;
      warn.position.y = -0.95;
      grp.add(inst, warn);
      return grp;
    }
    if (kind === 'water_wave') {
      const grp = new THREE.Group();
      const wave = new THREE.Mesh(
        new THREE.PlaneGeometry(radius * 2.4, radius * 1.35),
        new THREE.MeshBasicMaterial({
          map: this.tex.vfxSlash,
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.94,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      wave.rotation.x = -Math.PI / 2;
      grp.add(wave);
      return grp;
    }
    if ((kind === 'train_mini' || kind === 'train_express') && this.weaponTemplates.railway) {
      const inst = this.weaponTemplates.railway.clone(true);
      inst.scale.setScalar(kind === 'train_express' ? 2.4 : 1.35);
      const rel = inst.getObjectByName('ReleaseGroup');
      if (rel) rel.visible = true;
      return inst;
    }
    if (kind === 'ink') {
      const grp = new THREE.Group();
      const drop = new THREE.Mesh(
        new THREE.IcosahedronGeometry(radius, 1),
        new THREE.MeshToonMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.55,
          gradientMap: this.tex.toonGradient,
        })
      );
      const splash = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.tex.vfxInkSplash,
          color,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      splash.scale.setScalar(radius * 3.0);
      grp.add(drop, splash);
      return grp;
    }
    if (kind === 'unknown_beam') {
      // UNKNOWN Skill 1: Unstable crimson-black overwritten piercing beam
      const grp = new THREE.Group();
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.45, radius * 0.45, radius * 4.4, 8),
        new THREE.MeshBasicMaterial({ color: 0x1c060c })
      );
      core.rotation.x = Math.PI / 2;
      const aura = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, radius * 4.8, 8),
        new THREE.MeshBasicMaterial({ color: 0xdc2626, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
      );
      aura.rotation.x = Math.PI / 2;
      const wire = new THREE.Mesh(
        new THREE.OctahedronGeometry(radius * 1.1, 0),
        new THREE.MeshBasicMaterial({ color: 0xff1f42, wireframe: true })
      );
      grp.add(core, aura, wire);
      return grp;
    }
    if (kind === 'null_shot') {
      // NULL SHOT: Pure white geometric fantasy bolt (with dark crack wireframe if fatigued!)
      const grp = new THREE.Group();
      const bolt = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 0.75, radius * 3.4, 6),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      bolt.rotation.x = Math.PI / 2;
      grp.add(bolt);
      if (cracked) {
        const crack = new THREE.Mesh(
          new THREE.ConeGeometry(radius * 0.88, radius * 3.6, 6),
          new THREE.MeshBasicMaterial({ color: 0x0f172a, wireframe: true })
        );
        crack.rotation.x = Math.PI / 2;
        grp.add(crack);
      }
      return grp;
    }
    if (kind === 'prism_beam') {
      // MIRROR: Reflective silver-white & cyan straight light beam
      const grp = new THREE.Group();
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(radius * 0.55, radius * 0.55, radius * 4.6),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(radius * 1.05, 0),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.88 })
      );
      grp.add(beam, shard);
      return grp;
    }
    if (kind === 'code_shot' || kind === 'code_pierce' || kind === 'code_mini') {
      // NORMAL PROGRAMMER: Code/Symbol projectile (3rd shot is elongated piercing cyan/lime bolt!)
      const grp = new THREE.Group();
      const isPierce = kind === 'code_pierce';
      const core = new THREE.Mesh(
        new THREE.BoxGeometry(radius * (isPierce ? 0.9 : 1.0), radius * (isPierce ? 0.9 : 1.0), radius * (isPierce ? 3.8 : 1.8)),
        new THREE.MeshBasicMaterial({ color })
      );
      const wire = new THREE.Mesh(
        new THREE.BoxGeometry(radius * (isPierce ? 1.25 : 1.35), radius * (isPierce ? 1.25 : 1.35), radius * (isPierce ? 4.1 : 2.1)),
        new THREE.MeshBasicMaterial({ color: isPierce ? 0xa3e635 : 0x38bdf8, wireframe: true })
      );
      const glyph = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.tex.vfxDigitalNoise,
          color: isPierce ? 0x38bdf8 : 0xa3e635,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glyph.scale.setScalar(radius * (isPierce ? 3.4 : 2.5));
      grp.add(core, wire, glyph);
      return grp;
    }
    if (kind === 'cut_ground' || kind === 'cut_rock') {
      // EDITOR Skill 1: Cut terrain slab or giant cut rock with glowing video-clip frame
      const grp = new THREE.Group();
      const isRock = kind === 'cut_rock';
      const slab = new THREE.Mesh(
        isRock ? new THREE.DodecahedronGeometry(radius * 0.95, 0) : new THREE.BoxGeometry(radius * 2.2, 0.35, radius * 1.5),
        new THREE.MeshToonMaterial({
          map: isRock ? this.tex.concreteWall : this.tex.asphalt,
          color: isRock ? 0x94a3b8 : 0x64748b,
          emissive: 0xa855f7,
          emissiveIntensity: 0.35,
          gradientMap: this.tex.toonGradient,
        })
      );
      const frame = new THREE.LineSegments(
        new THREE.EdgesGeometry(isRock ? new THREE.BoxGeometry(radius * 1.9, radius * 1.9, radius * 1.9) : new THREE.BoxGeometry(radius * 2.3, 0.44, radius * 1.6)),
        new THREE.LineBasicMaterial({ color: isRock ? 0xf43f5e : 0xc084fc })
      );
      grp.add(slab, frame);
      return grp;
    }
    if (kind === 'like_homing') {
      // EDITOR Ult: Glowing crimson/pink Like orb projectile
      const grp = new THREE.Group();
      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(radius * 1.15, 0),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 1.3, 0.06, 6, 14),
        new THREE.MeshBasicMaterial({ color: 0xfda4af })
      );
      grp.add(core, ring);
      return grp;
    }
    if (kind === 'comment_pierce') {
      // EDITOR Ult: Piercing white/purple speech-bubble comment bar
      const grp = new THREE.Group();
      const bubble = new THREE.Mesh(
        new THREE.BoxGeometry(radius * 1.4, radius * 0.85, radius * 3.2),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      const border = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(radius * 1.5, radius * 0.95, radius * 3.3)),
        new THREE.LineBasicMaterial({ color: 0xa855f7 })
      );
      grp.add(bubble, border);
      return grp;
    }
    if (kind === 'cat_feint') {
      // CATTIA Skill 1: Glowing translucent cat phantom dashing forward
      const grp = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.85 });
      const earMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.92 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.85, 10, 8), mat);
      body.scale.set(0.9, 0.8, 1.45);
      const earL = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.28, radius * 0.55, 4), earMat);
      earL.position.set(-radius * 0.35, radius * 0.72, radius * 0.35);
      const earR = earL.clone();
      earR.position.x = radius * 0.35;
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, radius * 1.6, 6), earMat);
      tail.position.set(0, radius * 0.35, -radius * 1.15);
      tail.rotation.x = -0.7;
      grp.add(body, earL, earR, tail);
      return grp;
    }
    if (kind === 'cat_claw_wave') {
      // CATTIA: Triple pale-blue/cream crescent cat-claw slash wave
      const grp = new THREE.Group();
      const cMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });
      for (const ox of [-0.36, 0, 0.36]) {
        const claw = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, radius * 2.2), cMat);
        claw.position.set(ox, 0, 0);
        grp.add(claw);
      }
      return grp;
    }
    // Digital pixel shot (Phone)
    const grp = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(radius * 1.1, 0),
      new THREE.MeshBasicMaterial({ color })
    );
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.tex.vfxDigitalNoise,
        color: 0xa3e635,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.scale.setScalar(radius * 2.8);
    grp.add(core, halo);
    return grp;
  }

  private createZoneMesh(z: ZoneEntity): THREE.Group {
    const { kind, radius, color } = z;
    const grp = new THREE.Group();
    if(kind.startsWith('aster_')){
      const mat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide});
      if(kind==='aster_link'||kind==='aster_ult_line'||kind==='aster_beam'){
        const w=z.asterWidth??1.2;const plane=new THREE.Mesh(new THREE.PlaneGeometry(w,radius*2),mat);plane.rotation.x=-Math.PI/2;grp.add(plane);
        for(const x of [-w/2,w/2]){const edge=new THREE.Mesh(new THREE.BoxGeometry(.07,.05,radius*2),new THREE.MeshBasicMaterial({color}));edge.position.set(x,.03,0);grp.add(edge);}
      }else{
        const floor=new THREE.Mesh(new THREE.CircleGeometry(radius,24),mat);floor.rotation.x=-Math.PI/2;const ring=new THREE.Mesh(new THREE.RingGeometry(radius*.88,radius,24),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.025;grp.add(floor,ring);
        if(kind==='aster_lightning'){const pts=[new THREE.Vector3(0,.02,0),new THREE.Vector3(.22,1.2,.1),new THREE.Vector3(-.24,2.4,-.12),new THREE.Vector3(.20,3.7,.1),new THREE.Vector3(0,5.4,0)];const bolt=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xc7e5ff,transparent:true,opacity:.65}));bolt.name='StarLightning';grp.add(bolt);}
        if(kind==='aster_seed'){const star=new THREE.Mesh(new THREE.OctahedronGeometry(.38),new THREE.MeshBasicMaterial({color:0xffcf66}));star.position.y=.75;star.scale.y=1.7;grp.add(star);}
      }return grp;
    }
    if(['broom_tornado','patch_scan','mt_warning','mousetrap_suction','mousetrap_wire','mousetrap_dummy'].includes(kind)){
      const mat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false});
      if(kind==='mousetrap_wire'){const wire=new THREE.Mesh(new THREE.BoxGeometry(.12,.08,radius*2),new THREE.MeshBasicMaterial({color:0xfb7185}));wire.rotation.y=-Math.atan2(z.dirZ,z.dirX);wire.position.y=.1;grp.add(wire);}
      else{const floor=new THREE.Mesh(new THREE.CircleGeometry(radius,24),mat);floor.rotation.x=-Math.PI/2;const ring=new THREE.Mesh(new THREE.RingGeometry(Math.max(.01,radius-.13),radius,24),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;grp.add(floor,ring);if(kind==='broom_tornado'){for(let i=0;i<6;i++){const swirl=new THREE.Mesh(new THREE.TorusGeometry(radius*(.25+i*.11),.05,5,24),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.34}));swirl.rotation.x=Math.PI/2;swirl.position.y=.25+i*.38;grp.add(swirl);}}else if(kind==='mousetrap_dummy'){const box=new THREE.Mesh(new THREE.BoxGeometry(.8,.22,.7),new THREE.MeshStandardMaterial({color:0xf59e0b}));box.position.y=.15;grp.add(box);}}
      return grp;
    }
    if (kind==='bug_warning'||kind==='bug_echo'||kind==='bug_anchor'){const floor=new THREE.Mesh(new THREE.CircleGeometry(radius,24),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}));floor.rotation.x=-Math.PI/2;const ring=new THREE.Mesh(new THREE.RingGeometry(radius*.9,radius,24),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.02;grp.add(floor,ring);for(let i=0;i<4;i++){const mark=new THREE.Mesh(new THREE.BoxGeometry(.19,.04,.19),new THREE.MeshBasicMaterial({color:0xa3e635}));const a=i*Math.PI/2;mark.position.set(Math.cos(a)*radius*.78,.03,Math.sin(a)*radius*.78);grp.add(mark);}return grp;}
    if (kind === 'aquarium_sky') {
      // AQUARIUM Release: 「空中水族館 — SKY AQUARIUM」 8m translucent light-blue aquatic domain with glowing bubble ring
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 36),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.92, radius, 40),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.09, 8, 40),
        new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 2.4;
      grp.add(floor, ring, halo);
      return grp;
    }
    if (kind === 'aquarium_stream') {
      // AQUARIUM Skill 2 / Ult trail: 12m x 3m (or 22m x 4m) translucent flowing water stream with directional chevrons
      const w = z.width ?? 3.0;
      const d = z.depth ?? 12.0;
      const river = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false })
      );
      river.rotation.x = -Math.PI / 2;
      const border = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.06, d)),
        new THREE.LineBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.85 })
      );
      border.position.y = 0.04;
      grp.add(river, border);
      // Directional flow arrows pointing +Z (aligned with dirX/dirZ via rotation.y)
      const arrowMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false });
      const steps = Math.max(3, Math.floor(d / 3.2));
      for (let i = 0; i < steps; i++) {
        const arrow = new THREE.Mesh(new THREE.ConeGeometry(w * 0.24, 0.85, 3), arrowMat);
        arrow.rotation.x = Math.PI / 2;
        arrow.position.set(0, 0.08, -d * 0.38 + (i / Math.max(1, steps - 1)) * (d * 0.76));
        grp.add(arrow);
      }
      return grp;
    }
    if (kind === 'aquarium_whale_telegraph') {
      // AQUARIUM Ultimate 0.8s telegraph: 25m x 5m glowing deep-sea warning corridor
      const w = z.width ?? 5.0;
      const d = z.depth ?? 25.0;
      const lane = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
      );
      lane.rotation.x = -Math.PI / 2;
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.1, d)),
        new THREE.LineBasicMaterial({ color: 0x7dd3fc })
      );
      edges.position.y = 0.06;
      grp.add(lane, edges);
      return grp;
    }
    if (kind === 'crusher_factory') {
      // CRUSHER Release 「巨大解体工場」: 6.5m demolition factory floor with hazard ring, safety cones, barricades & flashing beacons
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(z.radius, 32),
        new THREE.MeshBasicMaterial({ color: 0x18181b, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(z.radius - 0.35, z.radius, 32),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      const innerRing = new THREE.Mesh(
        new THREE.RingGeometry(z.radius * 0.55 - 0.14, z.radius * 0.55, 24),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
      );
      innerRing.rotation.x = -Math.PI / 2;
      innerRing.position.y = 0.05;
      grp.add(floor, ring, innerRing);
      // 6 perimeter safety cones & 3 yellow-black factory barricades with red beacons
      const coneMat = new THREE.MeshToonMaterial({ color: 0xef4444, gradientMap: this.tex.toonGradient });
      const barMat = new THREE.MeshToonMaterial({ color: 0xfacc15, gradientMap: this.tex.toonGradient });
      const postMat = new THREE.MeshBasicMaterial({ color: 0x18181b });
      const beaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const cx = Math.cos(a) * (z.radius - 0.45);
        const cz = Math.sin(a) * (z.radius - 0.45);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 8), coneMat);
        cone.position.set(cx, 0.31, cz);
        grp.add(cone);
        if (i % 2 === 0) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.18), barMat);
          bar.position.set(Math.cos(a + 0.52) * (z.radius - 0.35), 0.45, Math.sin(a + 0.52) * (z.radius - 0.35));
          bar.rotation.y = -(a + 0.52) + Math.PI / 2;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.05, 8), postMat);
          post.position.set(bar.position.x, 0.52, bar.position.z);
          const light = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), beaconMat);
          light.position.set(bar.position.x, 1.12, bar.position.z);
          grp.add(bar, post, light);
        }
      }
      return grp;
    }
    if (kind === 'crusher_disassemble') {
      // CRUSHER Skill 1 「分解」: Glowing yellow-red disassembly target ring & wrench burst
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(z.radius - 0.25, z.radius, 24),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.06;
      const cross1 = new THREE.Mesh(
        new THREE.BoxGeometry(z.radius * 1.4, 0.08, 0.2),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85 })
      );
      cross1.position.y = 0.09;
      cross1.rotation.y = Math.PI / 4;
      const cross2 = cross1.clone();
      cross2.rotation.y = -Math.PI / 4;
      grp.add(ring, cross1, cross2);
      return grp;
    }
    if (kind === 'crusher_ult_telegraph') {
      // CRUSHER Ultimate 「完全解体」 telegraph: wide red-yellow hazard corridor
      const w = z.width ?? 4.4;
      const d = z.depth ?? 13.5;
      const lane = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
      );
      lane.rotation.x = -Math.PI / 2;
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.12, d)),
        new THREE.LineBasicMaterial({ color: 0xfacc15 })
      );
      edges.position.y = 0.06;
      grp.add(lane, edges);
      return grp;
    }
    if (kind === 'chem_trace') {
      // CHEMIST Passive: Glowing colorful reagent puddle trace on the ground with clear Lv.1..Lv.3 visual indicators!
      const lv = Math.max(1, Math.min(3, z.chemLevel ?? 1));
      const puddle = new THREE.Mesh(
        new THREE.CircleGeometry(z.radius, 22),
        new THREE.MeshBasicMaterial({ color: z.color, transparent: true, opacity: 0.38 + lv * 0.08, side: THREE.DoubleSide, depthWrite: false })
      );
      puddle.rotation.x = -Math.PI / 2;
      puddle.position.y = 0.04;
      const rim = new THREE.Mesh(
        new THREE.RingGeometry(z.radius - 0.14, z.radius, 22),
        new THREE.MeshBasicMaterial({ color: lv >= 3 ? 0xfef08a : 0xf8fafc, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
      );
      rim.rotation.x = -Math.PI / 2;
      rim.position.y = 0.05;
      grp.add(puddle, rim);
      // Concentric inner level rings for Lv.2 and Lv.3
      for (let r = 2; r <= lv; r++) {
        const innerR = z.radius * (r === 2 ? 0.66 : 0.36);
        const lvRing = new THREE.Mesh(
          new THREE.RingGeometry(innerR - 0.1, innerR, 20),
          new THREE.MeshBasicMaterial({ color: r === 3 ? 0xffffff : z.color, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false })
        );
        lvRing.rotation.x = -Math.PI / 2;
        lvRing.position.y = 0.06;
        grp.add(lvRing);
      }
      // 1..3 floating glowing reagent orbs clearly showing Lv.1 / Lv.2 / Lv.3
      for (let k = 0; k < lv; k++) {
        const ang = (k * Math.PI * 2) / lv;
        const dist = lv === 1 ? 0 : 0.48;
        const bub = new THREE.Mesh(
          new THREE.SphereGeometry(0.18 + (lv - 1) * 0.04, 10, 10),
          new THREE.MeshBasicMaterial({ color: lv === 3 ? 0xfef08a : z.color, transparent: true, opacity: 0.92 })
        );
        bub.position.set(Math.cos(ang) * dist, 0.34 + (lv - 1) * 0.08, Math.sin(ang) * dist);
        grp.add(bub);
      }
      grp.userData.chemLevel = lv;
      return grp;
    }
    if (kind === 'chem_reaction') {
      // CHEMIST Skill 2 / Ult detonation burst ring & glowing dome
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(z.radius * 0.72, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
        new THREE.MeshBasicMaterial({ color: z.color, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
      );
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(z.radius - 0.35, z.radius, 28),
        new THREE.MeshBasicMaterial({ color: z.color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.06;
      grp.add(dome, ring);
      return grp;
    }
    if (kind === 'chem_lab') {
      // CHEMIST Release 「空想研究室」: 6.5m futuristic holographic lab floor with molecular orbital rings & glowing test-tube pillars
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(z.radius, 6),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(z.radius - 0.32, z.radius, 6),
        new THREE.MeshBasicMaterial({ color: 0x84cc16, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(z.radius * 0.62, 0.06, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.55 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 2.2;
      grp.add(floor, ring, halo);
      const cols = [0xef4444, 0x22d3ee, 0x84cc16];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const tube = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, 1.5, 10),
          new THREE.MeshBasicMaterial({ color: cols[i % 3], transparent: true, opacity: 0.68 })
        );
        tube.position.set(Math.cos(a) * (z.radius - 0.5), 0.78, Math.sin(a) * (z.radius - 0.5));
        grp.add(tube);
      }
      return grp;
    }
    if (
      kind === 'mousetrap_snare' ||
      kind === 'mousetrap_pitfall' ||
      kind === 'mousetrap_spring' ||
      kind === 'mousetrap_bomb_box' ||
      kind === 'mousetrap_fake_heal'
    ) {
      const col =
        kind === 'mousetrap_pitfall'
          ? 0x1c1917
          : kind === 'mousetrap_spring'
            ? 0xa855f7
            : kind === 'mousetrap_bomb_box'
              ? 0xef4444
              : kind === 'mousetrap_fake_heal'
                ? 0x22c55e
                : 0xf59e0b;
      const base = new THREE.Mesh(
        new THREE.CircleGeometry(z.radius, 18),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: kind === 'mousetrap_pitfall' ? 0.72 : 0.35, side: THREE.DoubleSide, depthWrite: false })
      );
      base.rotation.x = -Math.PI / 2;
      base.position.y = 0.04;
      const rim = new THREE.Mesh(
        new THREE.RingGeometry(z.radius - 0.18, z.radius, 18),
        new THREE.MeshBasicMaterial({ color: z.trapLinked ? 0xf97316 : 0xfde047, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false })
      );
      rim.rotation.x = -Math.PI / 2;
      rim.position.y = 0.05;
      grp.add(base, rim);
      if (kind === 'mousetrap_snare') {
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, 0.12, 1.05),
          new THREE.MeshToonMaterial({ color: 0xf59e0b, emissive: 0xf97316, emissiveIntensity: 0.35, gradientMap: this.tex.toonGradient })
        );
        board.position.y = 0.08;
        const cheese = new THREE.Mesh(
          new THREE.BoxGeometry(0.26, 0.16, 0.22),
          new THREE.MeshBasicMaterial({ color: 0xfde047 })
        );
        cheese.position.set(0, 0.20, 0.25);
        grp.add(board, cheese);
      } else if (kind === 'mousetrap_spring') {
        const coil = new THREE.Mesh(
          new THREE.TorusGeometry(0.55, 0.09, 6, 14),
          new THREE.MeshBasicMaterial({ color: 0xa855f7 })
        );
        coil.rotation.x = Math.PI / 2;
        coil.position.y = 0.18;
        grp.add(coil);
      } else if (kind === 'mousetrap_bomb_box') {
        const crate = new THREE.Mesh(
          new THREE.BoxGeometry(0.72, 0.62, 0.72),
          new THREE.MeshToonMaterial({ color: 0xef4444, emissive: 0xf97316, emissiveIntensity: 0.45, gradientMap: this.tex.toonGradient })
        );
        crate.position.y = 0.34;
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(0.76, 0.14, 0.76),
          new THREE.MeshBasicMaterial({ color: 0xfacc15 })
        );
        stripe.position.y = 0.36;
        grp.add(crate, stripe);
      } else if (kind === 'mousetrap_fake_heal') {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 0.62, 0.62),
          new THREE.MeshToonMaterial({ color: 0x22c55e, emissive: 0xf97316, emissiveIntensity: 0.3, gradientMap: this.tex.toonGradient })
        );
        box.position.y = 0.42;
        grp.add(box);
      }
      return grp;
    }
    if (kind === 'mousetrap_house') {
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(z.radius, 8),
        new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(z.radius - 0.35, z.radius, 8),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      grp.add(floor, ring);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 1.8, 0.32),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf59e0b : 0xa855f7, transparent: true, opacity: 0.65 })
        );
        post.position.set(Math.cos(a) * (z.radius - 0.6), 0.9, Math.sin(a) * (z.radius - 0.6));
        grp.add(post);
      }
      return grp;
    }
    if (kind === 'switch_device') {
      const devCol = z.color || 0xef4444;
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.72, 0.22, 12),
        new THREE.MeshToonMaterial({ color: 0xcbd5e1, emissive: devCol, emissiveIntensity: 0.45, gradientMap: this.tex.toonGradient })
      );
      pad.position.y = 0.12;
      const coreGeo =
        z.switchDeviceKind === 'sensor'
          ? new THREE.ConeGeometry(0.32, 0.56, 8)
          : z.switchDeviceKind === 'timer'
            ? new THREE.CylinderGeometry(0.34, 0.34, 0.32, 12)
            : z.switchDeviceKind === 'button'
              ? new THREE.CylinderGeometry(0.45, 0.5, 0.35, 14)
              : new THREE.SphereGeometry(0.28, 10, 8);
      const core = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({ color: devCol }));
      core.position.y = 0.40;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(z.radius - 0.18, z.radius, 20),
        new THREE.MeshBasicMaterial({ color: z.switchLinked ? 0x22d3ee : devCol, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      grp.add(pad, core, ring);
      if (z.switchLinked && z.originX !== undefined && z.originZ !== undefined) {
        const dx = z.originX - z.x;
        const dz = z.originZ - z.z;
        const len = Math.max(0.2, Math.hypot(dx, dz));
        const cable = new THREE.Mesh(
          new THREE.PlaneGeometry(0.14, len),
          new THREE.MeshBasicMaterial({ color: devCol, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
        );
        cable.rotation.x = -Math.PI / 2;
        cable.rotation.z = -Math.atan2(dx, dz);
        cable.position.set(dx * 0.5, 0.08, dz * 0.5);
        grp.add(cable);
      }
      return grp;
    }
    if (kind === 'switch_big_button') {
      // SWITCH Ultimate 「絶対に押すな！」: Giant glossy red push-button on metallic silver base!
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(1.55, 1.75, 0.35, 18),
        new THREE.MeshToonMaterial({ color: 0xf8fafc, gradientMap: this.tex.toonGradient })
      );
      base.position.y = 0.18;
      const btn = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.25, 0.62, 18),
        new THREE.MeshToonMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.72, gradientMap: this.tex.toonGradient })
      );
      btn.position.y = 0.58;
      const warn = new THREE.Mesh(
        new THREE.RingGeometry(z.radius - 0.25, z.radius, 24),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
      );
      warn.rotation.x = -Math.PI / 2;
      warn.position.y = 0.06;
      grp.add(base, btn, warn);
      return grp;
    }
    if (kind === 'switch_lab') {
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(z.radius, 12),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(z.radius - 0.32, z.radius, 12),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      grp.add(floor, ring);
      return grp;
    }
    if (kind === 'slime_trap' || kind === 'slime_pool' || kind === 'slime_predation') {
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(z.radius, 24),
        new THREE.MeshBasicMaterial({
          color: kind === 'slime_predation' ? 0xf472b6 : 0x34d399,
          transparent: true,
          opacity: kind === 'slime_pool' ? 0.34 : 0.48,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.04;
      const rim = new THREE.Mesh(
        new THREE.RingGeometry(z.radius - 0.22, z.radius, 24),
        new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      rim.rotation.x = -Math.PI / 2;
      rim.position.y = 0.05;
      grp.add(floor, rim);
      if (kind === 'slime_predation') {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(z.radius * 0.58, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
          new THREE.MeshToonMaterial({ color: 0x34d399, emissive: 0xf472b6, emissiveIntensity: 0.45, transparent: true, opacity: 0.62, gradientMap: this.tex.toonGradient })
        );
        grp.add(dome);
      }
      return grp;
    }
    if (kind === 'card_trap' || kind === 'card_delay_aoe' || kind === 'card_studio' || kind === 'duel_field') {
      const col = kind === 'duel_field' ? 0xeab308 : kind === 'card_studio' ? 0x6366f1 : z.color;
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(z.radius, kind === 'duel_field' || kind === 'card_studio' ? 4 : 20),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: kind === 'duel_field' || kind === 'card_studio' ? 0.20 : 0.36, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.04;
      const rim = new THREE.Mesh(
        new THREE.RingGeometry(z.radius - 0.25, z.radius, kind === 'duel_field' || kind === 'card_studio' ? 4 : 20),
        new THREE.MeshBasicMaterial({ color: kind === 'duel_field' ? 0x38bdf8 : 0xf59e0b, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false })
      );
      rim.rotation.x = -Math.PI / 2;
      rim.position.y = 0.05;
      grp.add(floor, rim);
      return grp;
    }
    if (kind === 'strider_road') {
      // STRIDER Release 「OVERDRIVE ROAD」: glowing cyan & orange speed lane with side rail strips and forward chevrons
      const laneW = z.width ?? 3.4;
      const laneD = z.depth ?? 13.0;
      const deck = new THREE.Mesh(
        new THREE.PlaneGeometry(laneW, laneD),
        new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      deck.rotation.x = -Math.PI / 2;
      deck.position.y = 0.04;
      const railGeo = new THREE.PlaneGeometry(0.18, laneD);
      const railMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      const railL = new THREE.Mesh(railGeo, railMat);
      railL.rotation.x = -Math.PI / 2;
      railL.position.set(-laneW * 0.48, 0.055, 0);
      const railR = new THREE.Mesh(railGeo, railMat);
      railR.rotation.x = -Math.PI / 2;
      railR.position.set(laneW * 0.48, 0.055, 0);
      grp.add(deck, railL, railR);
      // Forward glowing speed bars along the lane
      const barGeo = new THREE.PlaneGeometry(laneW * 0.62, 0.22);
      const barMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      for (let bi = -2; bi <= 2; bi++) {
        const bar = new THREE.Mesh(barGeo, barMat);
        bar.rotation.x = -Math.PI / 2;
        bar.position.set(0, 0.05, bi * (laneD * 0.18));
        grp.add(bar);
      }
      return grp;
    }
    if (kind === 'drink_factory') {
      // DRINKER Release 「DRINK FACTORY」: Giant stylized Dream Vending Machine with 6 colorful flavor bottles & glowing carbonated floor ring!
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 32),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.04;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.90, radius, 32),
        new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      grp.add(floor, ring);

      // Vending machine cabinet (original futuristic pop design, zero real-world brand logos)
      const cabinet = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 3.2, 1.35),
        new THREE.MeshToonMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.25, gradientMap: this.tex.toonGradient })
      );
      cabinet.position.y = 1.6;
      cabinet.castShadow = true;
      const marquee = new THREE.Mesh(
        new THREE.BoxGeometry(1.98, 0.45, 1.42),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      marquee.position.y = 3.22;
      const glassWindow = new THREE.Mesh(
        new THREE.BoxGeometry(1.52, 1.55, 0.10),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.42 })
      );
      glassWindow.position.set(0, 2.05, 0.66);
      const dispenseSlot = new THREE.Mesh(
        new THREE.BoxGeometry(1.36, 0.48, 0.14),
        new THREE.MeshBasicMaterial({ color: 0x0f172a })
      );
      dispenseSlot.position.set(0, 0.55, 0.65);
      const dispenseGlow = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 0.30, 0.08),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
      );
      dispenseGlow.name = 'VendingDispenseGlow';
      dispenseGlow.position.set(0, 0.55, 0.70);
      grp.add(cabinet, marquee, glassWindow, dispenseSlot, dispenseGlow);

      // 6 glowing display bottles inside the vending window (2 rows x 3 cols)
      const cols = [0xdc2626, 0x38bdf8, 0xf97316, 0xf8fafc, 0xa855f7, 0x22c55e];
      for (let i = 0; i < 6; i++) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const bottle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.12, 0.42, 10),
          new THREE.MeshToonMaterial({ color: cols[i], emissive: cols[i], emissiveIntensity: 0.75, gradientMap: this.tex.toonGradient })
        );
        bottle.position.set((col - 1) * 0.44, 2.38 - row * 0.68, 0.54);
        grp.add(bottle);
      }
      return grp;
    }
    if (kind === 'chalk_blackboard_world') {
      // CHALK Release 「BLACKBOARD WORLD」: Giant deep blackboard-green floor with white chalk grid & border!
      const board = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 36),
        new THREE.MeshBasicMaterial({ color: 0x16382a, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })
      );
      board.rotation.x = -Math.PI / 2;
      board.position.y = 0.03;
      const border = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.95, radius, 36),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      border.rotation.x = -Math.PI / 2;
      border.position.y = 0.05;
      const innerRing = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.48, radius * 0.50, 28),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
      );
      innerRing.rotation.x = -Math.PI / 2;
      innerRing.position.y = 0.05;
      grp.add(board, border, innerRing);
      return grp;
    }
    if (kind === 'ren_connected_world') {
      // REN Release 「CONNECTED WORLD」: Red & lime-green communication network floor!
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 36),
        new THREE.MeshBasicMaterial({ color: 0xe11d48, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.03;
      const outer = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.94, radius, 36),
        new THREE.MeshBasicMaterial({ color: 0x84cc16, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      outer.rotation.x = -Math.PI / 2;
      outer.position.y = 0.05;
      const inner = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.56, radius * 0.60, 24),
        new THREE.MeshBasicMaterial({ color: 0xe11d48, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = 0.05;
      grp.add(floor, outer, inner);
      return grp;
    }
    if (kind === 'lb_light_aura') {
      // LIGHTBEARER Skill 1 「光を届ける」: Warm golden light aura + glowing deployed Stellar Lantern!
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 36),
        new THREE.MeshBasicMaterial({
          color: 0xffd84d,
          transparent: true,
          opacity: 0.18,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.04;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.93, radius, 36),
        new THREE.MeshBasicMaterial({ color: 0xffe87c, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.055;
      const lanternMesh = this.weaponTemplates['stellarlantern']
        ? this.weaponTemplates['stellarlantern'].clone(true)
        : this.buildProceduralWeapon('stellarlantern');
      lanternMesh.scale.setScalar(1.35);
      lanternMesh.position.y = 0.72;
      grp.add(floor, ring, lanternMesh);
      return grp;
    }
    if (kind === 'lb_guiding_trail') {
      // LIGHTBEARER Skill 2 「世界の案内人 — GUIDING LIGHT」:
      // Radiant golden light ribbon + racing comet head + 2.5m endpoint explosion ring
      const pts = z.lbTrailPoints ?? [];
      const pathW = z.lbPathWidth ?? 1.7;
      const enhanced = Boolean(z.lbEnhanced);
      const ribbonGrp = new THREE.Group();
      ribbonGrp.name = 'GuidingLightRibbon';

      const outerMat = new THREE.MeshBasicMaterial({
        color: enhanced ? 0xfff3a1 : 0xffd84d,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      outerMat.userData.baseOpacity = 0.42;

      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      coreMat.userData.baseOpacity = 0.88;

      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const segLen = Math.hypot(dx, dz);
        if (segLen < 0.05) continue;
        const mx = (a.x + b.x) * 0.5 - z.x;
        const mz = (a.z + b.z) * 0.5 - z.z;
        const yaw = Math.atan2(dx, dz);

        const outerSeg = new THREE.Mesh(new THREE.PlaneGeometry(pathW, segLen + 0.16), outerMat);
        outerSeg.rotation.x = -Math.PI / 2;
        outerSeg.rotation.z = -yaw;
        outerSeg.position.set(mx, 0.05, mz);
        ribbonGrp.add(outerSeg);

        const coreSeg = new THREE.Mesh(new THREE.PlaneGeometry(pathW * 0.32, segLen + 0.12), coreMat);
        coreSeg.rotation.x = -Math.PI / 2;
        coreSeg.rotation.z = -yaw;
        coreSeg.position.set(mx, 0.075, mz);
        ribbonGrp.add(coreSeg);
      }

      // Endpoint 2.5m explosion ring marker
      const endPt = pts[pts.length - 1];
      if (endPt) {
        const endRingMat = new THREE.MeshBasicMaterial({
          color: enhanced ? 0xfff3a1 : 0xffd84d,
          transparent: true,
          opacity: 0.65,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        endRingMat.userData.baseOpacity = 0.65;
        const endRing = new THREE.Mesh(new THREE.RingGeometry(2.25, 2.52, 28), endRingMat);
        endRing.rotation.x = -Math.PI / 2;
        endRing.position.set(endPt.x - z.x, 0.06, endPt.z - z.z);
        ribbonGrp.add(endRing);
      }

      grp.add(ribbonGrp);

      // Blazing racing light comet head (Astra's guiding light core)
      const headGrp = new THREE.Group();
      headGrp.name = 'GuidingLightHead';
      const coreOrb = new THREE.Mesh(
        new THREE.SphereGeometry(enhanced ? 0.56 : 0.42, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      const outerHalo = new THREE.Mesh(
        new THREE.SphereGeometry(enhanced ? 0.92 : 0.72, 12, 10),
        new THREE.MeshBasicMaterial({
          color: enhanced ? 0xfff3a1 : 0xffd84d,
          transparent: true,
          opacity: 0.52,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      const starFlare = new THREE.Mesh(
        new THREE.OctahedronGeometry(enhanced ? 0.82 : 0.64, 0),
        new THREE.MeshBasicMaterial({
          color: 0xffe87c,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      starFlare.scale.set(1.4, 0.45, 1.4);
      headGrp.add(coreOrb, outerHalo, starFlare);
      headGrp.position.set((z.lbHeadX ?? z.x) - z.x, 0.72, (z.lbHeadZ ?? z.z) - z.z);
      grp.add(headGrp);
      return grp;
    }
    if (kind === 'lb_guiding_star') {
      // THE LAST SUN lingering star along Guiding Light path (3s duration, 5 dmg on touch)
      const starBody = new THREE.Group();
      starBody.name = 'GuidingStarBody';
      const spikeA = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshBasicMaterial({ color: 0xfff8c5 })
      );
      spikeA.scale.set(0.45, 1.35, 0.45);
      const spikeB = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshBasicMaterial({ color: 0xffd84d })
      );
      spikeB.scale.set(1.35, 0.45, 0.45);
      const spikeC = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshBasicMaterial({ color: 0xffd84d })
      );
      spikeC.scale.set(0.45, 0.45, 1.35);
      starBody.add(spikeA, spikeB, spikeC);
      starBody.position.y = 0.72;

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.88, 18),
        new THREE.MeshBasicMaterial({
          color: 0xfff3a1,
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.06;
      grp.add(starBody, halo);
      return grp;
    }
    if (kind === 'lb_light_shard') {
      // Collectible Light Shard spawned by Astra when lantern is broken
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshBasicMaterial({ color: 0xffe87c })
      );
      shard.position.y = 0.78;
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.65, 0.95, 18),
        new THREE.MeshBasicMaterial({ color: 0xffd84d, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.05;
      grp.add(shard, halo);
      return grp;
    }
    if (kind === 'lb_save_world_telegraph') {
      // SAVE THE WORLD 0.8s expanding warm golden telegraph ring
      const fill = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 36),
        new THREE.MeshBasicMaterial({
          color: 0xffd84d,
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      fill.rotation.x = -Math.PI / 2;
      fill.position.y = 0.05;
      const outer = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.91, radius, 36),
        new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false })
      );
      outer.rotation.x = -Math.PI / 2;
      outer.position.y = 0.07;
      grp.add(fill, outer);
      return grp;
    }
    if (kind === 'lb_home_door') {
      // RETURN HOME: Glowing golden doorway frame with warm house silhouette light!
      const frameMat = new THREE.MeshBasicMaterial({ color: 0xffe87c });
      const innerMat = new THREE.MeshBasicMaterial({
        color: 0xfff8dc,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      });
      const doorPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.7), innerMat);
      doorPlane.position.y = 1.38;
      const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.85, 0.16), frameMat);
      leftPost.position.set(-0.84, 1.42, 0);
      const rightPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.85, 0.16), frameMat);
      rightPost.position.set(0.84, 1.42, 0);
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.18, 0.18), frameMat);
      topBar.position.set(0, 2.84, 0);
      const baseGlow = new THREE.Mesh(
        new THREE.CircleGeometry(2.1, 20),
        new THREE.MeshBasicMaterial({
          color: 0xffd84d,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      baseGlow.rotation.x = -Math.PI / 2;
      baseGlow.position.y = 0.04;
      grp.add(doorPlane, leftPost, rightPost, topBar, baseGlow);
      return grp;
    }
    if (kind === 'lb_last_sun') {
      // THE LAST SUN: Quiet blue-purple starry field with gentle golden stars (never blinds players!)
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 40),
        new THREE.MeshBasicMaterial({ color: 0x261f52, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.032;
      const outer = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.96, radius, 40),
        new THREE.MeshBasicMaterial({ color: 0xffd84d, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false })
      );
      outer.rotation.x = -Math.PI / 2;
      outer.position.y = 0.05;
      grp.add(floor, outer);
      const starMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const r = radius * (0.28 + (i % 4) * 0.19);
        const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), starMat);
        st.position.set(Math.cos(a) * r, 0.45 + (i % 3) * 0.55, Math.sin(a) * r);
        grp.add(st);
      }
      return grp;
    }
    if (kind === 'rei_puzzle_block') {
      // REI PUZZLE 4-color digital block (small walkable glowing cube)
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.85, 0.85),
        new THREE.MeshToonMaterial({ color, emissive: color, emissiveIntensity: 0.45, gradientMap: this.tex.toonGradient })
      );
      box.position.y = 0.44;
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.9, 0.9, 0.9)),
        new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 })
      );
      wire.position.y = 0.44;
      grp.add(box, wire);
      return grp;
    }
    if (kind === 'rei_area_magic' || kind === 'rei_block_drop' || kind === 'rei_rhythm_wave') {
      // REI telegraphed AoE ground ring (AREA MAGIC / BLOCK DROP / RHYTHM WORLD shockwave)
      const fill = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 28),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
      );
      fill.rotation.x = -Math.PI / 2;
      fill.position.y = 0.04;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.88, radius, 28),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.06;
      grp.add(fill, ring);
      if (kind === 'rei_block_drop') {
        const falling = new THREE.Mesh(
          new THREE.BoxGeometry(1.6, 1.6, 1.6),
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 })
        );
        falling.position.y = 2.8;
        grp.add(falling);
      }
      return grp;
    }
    if (kind === 'rei_rpg_heal' || kind === 'rei_speed_pad') {
      const fill = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 24),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false })
      );
      fill.rotation.x = -Math.PI / 2;
      fill.position.y = 0.04;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.82, radius, 24),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.06;
      grp.add(fill, ring);
      return grp;
    }
    if (kind === 'chalk_line') {
      // CHALK Skill 1: Hand-drawn glowing white chalk barrier line (rendered from z.chalkPoints relative to z.x, z.z!)
      const pts = z.chalkPoints ?? [];
      const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 });
      const wallMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false });
      for (let pi = 0; pi < pts.length - 1; pi++) {
        const a = pts[pi];
        const b = pts[pi + 1];
        const segLen = Math.hypot(b.x - a.x, b.z - a.z);
        if (segLen < 0.05) continue;
        const mx = (a.x + b.x) * 0.5 - z.x;
        const mz = (a.z + b.z) * 0.5 - z.z;
        const ang = Math.atan2(b.z - a.z, b.x - a.x);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.08, 0.09, 0.18), lineMat);
        strip.position.set(mx, 0.06, mz);
        strip.rotation.y = -ang;
        const barrier = new THREE.Mesh(new THREE.PlaneGeometry(segLen + 0.06, 0.95), wallMat);
        barrier.position.set(mx, 0.52, mz);
        barrier.rotation.y = -ang;
        grp.add(strip, barrier);
      }
      return grp;
    }
    if (kind === 'chalk_circle') {
      // CHALK Shape CIRCLE: White hand-drawn chalk cage ring
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.88, radius, 32),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.06;
      const cage = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, 1.35, 24, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
      );
      cage.position.y = 0.68;
      grp.add(ring, cage);
      return grp;
    }
    if (kind === 'chalk_triangle') {
      // CHALK Shape TRIANGLE: Chalk triangle outline + erupting white/yellow chalk spikes!
      const tri = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.82, radius, 3),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false })
      );
      tri.rotation.x = -Math.PI / 2;
      tri.position.y = 0.06;
      grp.add(tri);
      for (let si = 0; si < 4; si++) {
        const ang = (si / 3) * Math.PI * 2;
        const rOff = si === 3 ? 0 : radius * 0.42;
        const spike = new THREE.Mesh(
          new THREE.ConeGeometry(0.28, 1.45, 5),
          new THREE.MeshToonMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 0.5, gradientMap: this.tex.toonGradient })
        );
        spike.position.set(Math.cos(ang) * rOff, 0.65, Math.sin(ang) * rOff);
        grp.add(spike);
      }
      return grp;
    }
    if (kind === 'chalk_arrow') {
      // CHALK Shape ARROW: Glowing cyan-white directional launch arrow on ground!
      const ang = Math.atan2(z.dirZ, z.dirX);
      const arrowGrp = new THREE.Group();
      arrowGrp.rotation.y = -ang + Math.PI / 2;
      const pad = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 20),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.y = 0.05;
      const shaft = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 0.08, 1.55),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      shaft.position.set(0, 0.09, -0.25);
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.68, 1.05, 3),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
      );
      tip.rotation.x = Math.PI / 2;
      tip.position.set(0, 0.11, 0.85);
      arrowGrp.add(pad, shaft, tip);
      grp.add(arrowGrp);
      return grp;
    }
    if (kind === 'chalk_star') {
      // CHALK Shape STAR: Glowing golden-white chalk star telegraph + explosion ring!
      const outer = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.88, radius, 10),
        new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
      );
      outer.rotation.x = -Math.PI / 2;
      outer.position.y = 0.06;
      const starA = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.35, radius * 0.65, 5),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      starA.rotation.x = -Math.PI / 2;
      starA.position.y = 0.08;
      grp.add(outer, starA);
      return grp;
    }
    if (kind === 'chalk_cross') {
      // CHALK Shape CROSS: Giant red-white chalk X mark!
      const barMat = new THREE.MeshBasicMaterial({ color: 0xfca5a5, transparent: true, opacity: 0.92 });
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.6, 0.10, 0.28), barMat);
      b1.position.y = 0.08;
      b1.rotation.y = Math.PI / 4;
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.6, 0.10, 0.28), barMat);
      b2.position.y = 0.08;
      b2.rotation.y = -Math.PI / 4;
      grp.add(b1, b2);
      return grp;
    }
    if (kind === 'chalk_dust_cloud') {
      // CHALK Charge Attack 「黒板消し」 billowing chalk dust cloud!
      const base = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 28),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
      );
      base.rotation.x = -Math.PI / 2;
      base.position.y = 0.06;
      grp.add(base);
      const puffMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32, depthWrite: false });
      for (let pi = 0; pi < 6; pi++) {
        const ang = (pi / 6) * Math.PI * 2;
        const dist = pi === 0 ? 0 : radius * 0.45;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(pi === 0 ? 1.4 : 1.05, 10, 8), puffMat);
        puff.position.set(Math.cos(ang) * dist, 0.95 + (pi % 2) * 0.45, Math.sin(ang) * dist);
        grp.add(puff);
      }
      return grp;
    }
    if (kind === 'chalk_spike_prison') {
      // Composite Shape 「トゲの牢獄」 (Circle + Triangle): golden-white cage + erupting internal spikes!
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.86, radius, 32),
        new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.07;
      const cage = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, 1.5, 24, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
      );
      cage.position.y = 0.75;
      grp.add(ring, cage);
      const spikeMat = new THREE.MeshToonMaterial({ color: 0xffffff, emissive: 0xfde047, emissiveIntensity: 0.65, gradientMap: this.tex.toonGradient });
      for (let si = 0; si < 7; si++) {
        const ang = (si / 6) * Math.PI * 2;
        const rOff = si === 6 ? 0 : radius * 0.5;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.65, 5), spikeMat);
        spike.position.set(Math.cos(ang) * rOff, 0.75, Math.sin(ang) * rOff);
        grp.add(spike);
      }
      return grp;
    }
    if (kind === 'chalk_blast_guide') {
      // Composite Shape 「爆発誘導」 (Arrow + Star): launch arrow + trajectory line + destination star blast marker!
      const ang = Math.atan2(z.dirZ, z.dirX);
      const arrowGrp = new THREE.Group();
      arrowGrp.rotation.y = -ang + Math.PI / 2;
      const pad = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 20),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.y = 0.05;
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 1.6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      shaft.position.set(0, 0.09, -0.2);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.15, 3), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      tip.rotation.x = Math.PI / 2;
      tip.position.set(0, 0.11, 0.9);
      arrowGrp.add(pad, shaft, tip);
      grp.add(arrowGrp);
      // Destination explosion star marker relative to z.x, z.z
      const relX = (z.chalkTargetX ?? z.x + z.dirX * 5.5) - z.x;
      const relZ = (z.chalkTargetZ ?? z.z + z.dirZ * 5.5) - z.z;
      const blastRing = new THREE.Mesh(
        new THREE.RingGeometry(2.8, 3.6, 10),
        new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false })
      );
      blastRing.rotation.x = -Math.PI / 2;
      blastRing.position.set(relX, 0.07, relZ);
      const starCore = new THREE.Mesh(
        new THREE.RingGeometry(0.8, 1.8, 5),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
      );
      starCore.rotation.x = -Math.PI / 2;
      starCore.position.set(relX, 0.09, relZ);
      grp.add(blastRing, starCore);
      return grp;
    }
    if (kind === 'chalk_siege_blast') {
      // Composite Shape 「包囲爆発」 (Circle + Star): orange-white cage + concentric time-delay blast rings!
      const outer = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.88, radius, 32),
        new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false })
      );
      outer.rotation.x = -Math.PI / 2;
      outer.position.y = 0.07;
      const inner = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.42, radius * 0.62, 10),
        new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = 0.08;
      const cage = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, 1.35, 24, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })
      );
      cage.position.y = 0.68;
      grp.add(outer, inner, cage);
      return grp;
    }
    if (kind === 'chalk_destroy_wall_aura') {
      // Composite Shape 「破壊防壁」 (Square + Cross): pulsing red-white anti-construct aura ring + X
      const aura = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.88, radius, 24),
        new THREE.MeshBasicMaterial({ color: 0xf87171, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false })
      );
      aura.rotation.x = -Math.PI / 2;
      aura.position.y = 0.06;
      const barMat = new THREE.MeshBasicMaterial({ color: 0xf87171, transparent: true, opacity: 0.85 });
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.1, 0.08, 0.22), barMat);
      b1.position.y = 0.07;
      b1.rotation.y = Math.PI / 4;
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.1, 0.08, 0.22), barMat);
      b2.position.y = 0.07;
      b2.rotation.y = -Math.PI / 4;
      grp.add(aura, b1, b2);
      return grp;
    }
    if (kind === 'anim_world') {
      // ANIMATION Release 「アニメの世界」: yellow/black hand-drawn manga border & speedline ring
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 32),
        new THREE.MeshBasicMaterial({ color: 0xfefce8, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.9, radius, 32),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      grp.add(floor, ring);
      return grp;
    }
    if (kind === 'anim_sfx_word') {
      // Materialized comic sound-effect attack (「ドン！」「バキッ！」) burst ring
      const burst = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.4, radius, 12),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      burst.rotation.x = -Math.PI / 2;
      burst.position.y = 0.25;
      grp.add(burst);
      return grp;
    }
    if (kind === 'music_climax_ring') {
      // MUSICIAN Ult CLIMAX telegraph ring
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.82, radius, 36),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.06;
      grp.add(ring);
      return grp;
    }
    if (kind === 'music_stage') {
      // MUSICIAN Release 「LIVE STAGE」: glowing stage floor, equalizer ring, and 4 corner speakers
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 36),
        new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.9, radius, 36),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      grp.add(floor, ring);
      const spkMat = new THREE.MeshToonMaterial({ color: 0x1e1b4b, emissive: 0x22d3ee, emissiveIntensity: 0.4, gradientMap: this.tex.toonGradient });
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 0.7), spkMat);
        spk.position.set(Math.cos(a) * (radius * 0.82), 0.9, Math.sin(a) * (radius * 0.82));
        spk.lookAt(0, 0.9, 0);
        grp.add(spk);
      }
      return grp;
    }
    if (kind === 'const_shelter') {
      // CONSTRUCTION Skill 2 「防御シェルター」: orange/yellow protective block dome
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 24),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48),
        new THREE.MeshBasicMaterial({ color: 0xf97316, wireframe: true, transparent: true, opacity: 0.55, depthWrite: false })
      );
      grp.add(floor, dome);
      return grp;
    }
    if (kind === 'bowler_my_lane') {
      // BOWLER Release 「マイレーン — MY LANE」: 6m neon bowling alley with glowing bumper ring & neon lane boards
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 36),
        new THREE.MeshBasicMaterial({ color: 0x2e1012, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const bumper = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.18, 10, 40),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      bumper.rotation.x = Math.PI / 2;
      bumper.position.y = 0.25;
      const laneBoard = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, radius * 1.85),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
      );
      laneBoard.rotation.x = -Math.PI / 2;
      laneBoard.position.y = 0.03;
      const neonRim = new THREE.Mesh(
        new THREE.RingGeometry(radius - 0.25, radius, 36),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      neonRim.rotation.x = -Math.PI / 2;
      neonRim.position.y = 0.05;
      grp.add(floor, bumper, laneBoard, neonRim);
      return grp;
    }
    if (kind === 'bowler_ult_lane') {
      // BOWLER Ult 「PERFECT GAME 300」: glowing warning bowling lane telegraph
      const laneW = z.width ?? 2.2;
      const laneD = z.depth ?? 22.0;
      const lane = new THREE.Mesh(
        new THREE.PlaneGeometry(laneW, laneD),
        new THREE.MeshBasicMaterial({ color: z.color, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      lane.rotation.x = -Math.PI / 2;
      lane.position.z = laneD * 0.42;
      const edgeL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, laneD), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      edgeL.position.set(-laneW * 0.5, 0.08, laneD * 0.42);
      const edgeR = edgeL.clone();
      edgeR.position.x = laneW * 0.5;
      grp.add(lane, edgeL, edgeR);
      return grp;
    }
    if (kind === 'chronos_time_stop') {
      // CHRONOS Skill 1 「時間停止 — TIME STOP」: 3.5m glowing golden clock-face freeze zone
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 32),
        new THREE.MeshBasicMaterial({ color: 0x14532d, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius - 0.22, radius, 32),
        new THREE.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      ring.name = 'DomainBorder';
      // 12 Roman-style hour ticks around the clock face
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const tick = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.42), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        tick.position.set(Math.sin(a) * (radius - 0.45), 0.05, Math.cos(a) * (radius - 0.45));
        tick.rotation.y = a;
        grp.add(tick);
      }
      grp.add(floor, ring);
      return grp;
    }
    if (kind === 'chronos_clock_break') {
      // CHRONOS Ult 「時間崩壊 — CLOCK BREAK」: 6m giant golden clock face with 3 independently rotating 3D hands!
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 40),
        new THREE.MeshBasicMaterial({ color: 0x0f291e, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const rim = new THREE.Mesh(
        new THREE.RingGeometry(radius - 0.3, radius, 40),
        new THREE.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      rim.rotation.x = -Math.PI / 2;
      rim.position.y = 0.04;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const tick = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.65), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
        tick.position.set(Math.sin(a) * (radius - 0.65), 0.06, Math.cos(a) * (radius - 0.65));
        tick.rotation.y = a;
        grp.add(tick);
      }
      const makeHand = (name: string, len: number, width: number, col: number, yOff: number): THREE.Group => {
        const pivot = new THREE.Group();
        pivot.name = name;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(len, 0.14, width), new THREE.MeshBasicMaterial({ color: col }));
        blade.position.set(len * 0.5, yOff, 0);
        pivot.add(blade);
        return pivot;
      };
      const hourHand = makeHand('ClockHourHand', 4.5, 0.55, 0xeab308, 0.22);
      const minuteHand = makeHand('ClockMinuteHand', 5.5, 0.36, 0xfef08a, 0.34);
      const secondHand = makeHand('ClockSecondHand', 6.0, 0.18, 0x22c55e, 0.44);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.52, 16), new THREE.MeshBasicMaterial({ color: 0xeab308 }));
      hub.position.y = 0.28;
      grp.add(floor, rim, hourHand, minuteHand, secondHand, hub);
      return grp;
    }
    if (kind === 'chronos_time_dominion') {
      // CHRONOS Release 「時の支配 — TIME DOMINION」: 5m clockwork interior with counter-rotating golden gears
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 36),
        new THREE.MeshBasicMaterial({ color: 0x14532d, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false })
      );
      floor.rotation.x = -Math.PI / 2;
      const outer = new THREE.Mesh(
        new THREE.RingGeometry(radius - 0.25, radius, 36),
        new THREE.MeshBasicMaterial({ color: 0xeab308, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      outer.rotation.x = -Math.PI / 2;
      outer.position.y = 0.04;
      outer.name = 'DominionGearOuter';
      const inner = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.48, radius * 0.58, 12),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = 0.06;
      inner.name = 'DominionGearInner';
      grp.add(floor, outer, inner);
      return grp;
    }
    if (kind === 'chronos_midnight_bell') {
      // CHRONOS Passive 「12時の鐘 — MIDNIGHT BELL」: expanding golden shockwave ring
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.75, radius, 32),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.1;
      grp.add(ring);
      return grp;
    }
    if (kind === 'cattia_purr_zone') {
      // CATTIA Skill 2: 「ごろごろタイム — PURR TIME」 3.5m soft warm cream & pale-blue comfort dome
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 32),
        new THREE.MeshBasicMaterial({
          color: 0xfef3c7,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      floor.rotation.x = -Math.PI / 2;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.88, radius, 32),
        new THREE.MeshBasicMaterial({
          color: 0x93c5fd,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.03;
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
        new THREE.MeshBasicMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      grp.add(floor, ring, dome);
      return grp;
    }
    if (kind === 'cattia_second_cat') {
      // CATTIA Release: 「第二の飼いねこ — SECOND CAT」 5m cozy cat sanctuary with paw-print floor, cushions, yarn balls, golden bell & cat tower!
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 36),
        new THREE.MeshBasicMaterial({
          color: 0x93c5fd,
          transparent: true,
          opacity: 0.26,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      floor.rotation.x = -Math.PI / 2;
      const border = new THREE.Mesh(
        new THREE.PlaneGeometry(radius * 2.08, radius * 2.08),
        new THREE.MeshBasicMaterial({
          map: this.tex.vfxMagicCircle,
          color: 0xfef3c7,
          transparent: true,
          opacity: 0.82,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      border.name = 'DomainBorder';
      border.rotation.x = -Math.PI / 2;
      border.position.y = 0.04;

      // Paw-print floor motif in center
      const pawMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });
      const mainPad = new THREE.Mesh(new THREE.CircleGeometry(1.1, 18), pawMat);
      mainPad.rotation.x = -Math.PI / 2;
      mainPad.position.set(0, 0.03, 0.35);
      grp.add(mainPad);
      for (const [px, pz] of [[-1.1, -0.75], [-0.4, -1.25], [0.4, -1.25], [1.1, -0.75]]) {
        const toe = new THREE.Mesh(new THREE.CircleGeometry(0.42, 14), pawMat);
        toe.rotation.x = -Math.PI / 2;
        toe.position.set(px, 0.03, pz);
        grp.add(toe);
      }

      // Cozy cushions, yarn balls, golden bell & multi-tier cat tower along perimeter (non-blocking visual props!)
      const creamToon = new THREE.MeshToonMaterial({ color: 0xfef3c7, gradientMap: this.tex.toonGradient });
      const blueToon = new THREE.MeshToonMaterial({ color: 0x93c5fd, gradientMap: this.tex.toonGradient });
      const whiteToon = new THREE.MeshToonMaterial({ color: 0xf8fafc, gradientMap: this.tex.toonGradient });
      const goldToon = new THREE.MeshToonMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.35, gradientMap: this.tex.toonGradient });

      // Cushion 1 & 2
      const cush1 = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 0.28, 16), creamToon);
      cush1.position.set(-2.9, 0.14, 1.8);
      const cush2 = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.24, 16), blueToon);
      cush2.position.set(2.8, 0.12, 1.9);

      // Yarn balls & golden bell
      const yarn1 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), blueToon);
      yarn1.position.set(-2.2, 0.36, -2.5);
      const yarn2 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), creamToon);
      yarn2.position.set(-1.5, 0.28, -2.8);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), goldToon);
      bell.position.set(2.4, 0.32, -2.6);

      // Multi-tier Cat Tower
      const towerBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 1.4), creamToon);
      towerBase.position.set(3.2, 0.08, -1.6);
      const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.65, 10), whiteToon);
      post1.position.set(3.2, 0.9, -1.6);
      const perch1 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.14, 14), blueToon);
      perch1.position.set(3.2, 1.72, -1.6);
      const post2 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.95, 10), whiteToon);
      post2.position.set(3.45, 2.2, -1.45);
      const perch2 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 14), creamToon);
      perch2.position.set(3.45, 2.7, -1.45);

      grp.add(floor, border, cush1, cush2, yarn1, yarn2, bell, towerBase, post1, perch1, post2, perch2);
      return grp;
    }
    if (kind === 'editor_cut_zone') {
      // EDITOR Skill 1: Rectangular video-clip cut frame showing temporary cut terrain/wall passage
      const w = z.width ?? 3.4;
      const d = z.depth ?? 5.0;
      const fill = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({
          color: 0x0f172a,
          transparent: true,
          opacity: 0.48,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      fill.rotation.x = -Math.PI / 2;
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.25, d)),
        new THREE.LineBasicMaterial({ color: z.phase > 0 ? 0xf43f5e : 0xa855f7 })
      );
      edges.position.y = 0.14;
      // Corner cut markers
      const mMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
      for (const [cx, cz] of [[-w * 0.5, -d * 0.5], [w * 0.5, -d * 0.5], [-w * 0.5, d * 0.5], [w * 0.5, d * 0.5]]) {
        const mk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.45, 0.22), mMat);
        mk.position.set(cx, 0.24, cz);
        grp.add(mk);
      }
      grp.add(fill, edges);
      return grp;
    }

    if (kind === 'editor_studio') {
      // EDITOR Release: 「編集部屋 — MY STUDIO」 5m cozy purple & warm amber editing room with desk, dual monitors, chair, ring light, speakers
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 36),
        new THREE.MeshBasicMaterial({
          color: 0x2e1065,
          transparent: true,
          opacity: 0.48,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      floor.rotation.x = -Math.PI / 2;
      const warmRug = new THREE.Mesh(
        new THREE.CircleGeometry(radius * 0.65, 28),
        new THREE.MeshBasicMaterial({
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.18,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      warmRug.rotation.x = -Math.PI / 2;
      warmRug.position.y = 0.02;
      const border = new THREE.Mesh(
        new THREE.PlaneGeometry(radius * 2.08, radius * 2.08),
        new THREE.MeshBasicMaterial({
          map: this.tex.vfxMagicCircle,
          color: 0xa855f7,
          transparent: true,
          opacity: 0.85,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      border.name = 'DomainBorder';
      border.rotation.x = -Math.PI / 2;
      border.position.y = 0.04;

      // Stylized 3D editing desk + dual monitors + gaming chair + ring light + speakers (non-blocking visual props!)
      const deskMat = new THREE.MeshToonMaterial({ color: 0x1e293b, gradientMap: this.tex.toonGradient });
      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.0), deskMat);
      deskTop.position.set(0, 0.95, -3.1);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.85), deskMat);
      legL.position.set(-1.05, 0.47, -3.1);
      const legR = legL.clone();
      legR.position.x = 1.05;
      const mon1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.56, 0.06),
        new THREE.MeshBasicMaterial({ color: 0xc084fc })
      );
      mon1.position.set(-0.52, 1.38, -3.25);
      mon1.rotation.y = 0.15;
      const mon2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.56, 0.06),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      mon2.position.set(0.52, 1.38, -3.25);
      mon2.rotation.y = -0.15;
      // Speakers
      const spkMat = new THREE.MeshToonMaterial({ color: 0x0f172a, emissive: 0xa855f7, emissiveIntensity: 0.5, gradientMap: this.tex.toonGradient });
      const spkL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, 0.3), spkMat);
      spkL.position.set(-1.45, 1.25, -3.1);
      const spkR = spkL.clone();
      spkR.position.x = 1.45;
      // Gaming chair
      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.68), deskMat);
      chairSeat.position.set(0, 0.55, -2.05);
      const chairBack = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.95, 0.14),
        new THREE.MeshToonMaterial({ color: 0xf43f5e, gradientMap: this.tex.toonGradient })
      );
      chairBack.position.set(0, 1.08, -1.75);
      // Warm Ring Light on stand
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.2, 8), deskMat);
      stand.position.set(2.3, 1.1, -2.2);
      const ringLight = new THREE.Mesh(
        new THREE.TorusGeometry(0.36, 0.055, 8, 20),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      ringLight.position.set(2.3, 2.35, -2.2);
      ringLight.rotation.y = -0.5;

      grp.add(floor, warmRug, border, deskTop, legL, legR, mon1, mon2, spkL, spkR, chairSeat, chairBack, stand, ringLight);
      return grp;
    }

    if (kind === 'editor_dropped_glasses') {
      // EDITOR Passive: Dropped glasses on ground with pulsing beacon ring
      const border = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.72, radius, 24),
        new THREE.MeshBasicMaterial({
          color: 0xf43f5e,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      border.name = 'DomainBorder';
      border.rotation.x = -Math.PI / 2;
      const gMesh = (this.weaponTemplates.glasses ? this.weaponTemplates.glasses.clone(true) : this.buildProceduralWeapon('glasses'));
      gMesh.name = 'DroppedGlassesMesh';
      gMesh.scale.setScalar(1.35);
      gMesh.position.y = 0.55;
      grp.add(border, gMesh);
      return grp;
    }

    if (kind === 'road_line') {
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, radius * 2),
        new THREE.MeshBasicMaterial({
          map: this.tex.domainStop,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      road.rotation.x = -Math.PI / 2;
      grp.add(road);
      return grp;
    }

    if (kind === 'paint_puddle') {
      const puddle = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 24),
        new THREE.MeshBasicMaterial({
          map: this.tex.vfxInkSplash,
          color,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      puddle.rotation.x = -Math.PI / 2;
      grp.add(puddle);
      return grp;
    }

    if (kind === 'dream_leak') {
      // UNKNOWN Release: 4m crimson-black leaking soul zone
      const darkDisc = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 32),
        new THREE.MeshBasicMaterial({
          color: 0x1c060c,
          transparent: true,
          opacity: 0.52,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      darkDisc.rotation.x = -Math.PI / 2;
      const border = new THREE.Mesh(
        new THREE.PlaneGeometry(radius * 2.1, radius * 2.1),
        new THREE.MeshBasicMaterial({
          map: this.tex.vfxMagicCircle,
          color: 0xdc2626,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      border.name = 'DomainBorder';
      border.rotation.x = -Math.PI / 2;
      border.position.y = 0.04;
      grp.add(darkDisc, border);
      return grp;
    }

    if (kind === 'click_strike') {
      // CLICK Normal Attack: Circular telegraph + giant 3D mouse cursor slamming down
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 24),
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.34,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      disc.rotation.x = -Math.PI / 2;
      const border = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.86, radius, 28),
        new THREE.MeshBasicMaterial({
          color: 0xa3e635,
          transparent: true,
          opacity: 0.95,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      border.name = 'DomainBorder';
      border.rotation.x = -Math.PI / 2;
      border.position.y = 0.03;

      // Giant 3D cursor arrow hovering above the impact point
      const cursor = new THREE.Group();
      cursor.name = 'GiantCursor';
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 1.05, 4),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      tip.rotation.x = Math.PI;
      tip.position.y = 0.52;
      const outline = new THREE.Mesh(
        new THREE.ConeGeometry(0.48, 1.12, 4),
        new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true })
      );
      outline.rotation.x = Math.PI;
      outline.position.y = 0.52;
      cursor.add(tip, outline);
      cursor.position.y = 2.0;

      grp.add(disc, border, cursor);
      return grp;
    }

    if (kind === 'click_select') {
      // CLICK Ult: Giant rectangular drag-selection marquee with forward displacement arrow
      const w = z.width ?? 6.8;
      const d = z.depth ?? 5.6;
      const boxFill = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      boxFill.rotation.x = -Math.PI / 2;
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.06, d)),
        new THREE.LineBasicMaterial({ color: 0xa3e635 })
      );
      edges.position.y = 0.06;
      // Forward pull direction arrow
      const arrow = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 1.3, 4),
        new THREE.MeshBasicMaterial({ color: 0xa3e635 })
      );
      arrow.rotation.x = Math.PI / 2;
      arrow.position.set(0, 0.24, d * 0.5 + 0.85);
      grp.add(boxFill, edges, arrow);
      return grp;
    }

    if (kind === 'click_error_exe' || kind === 'click_task_telegraph') {
      const col = kind === 'click_error_exe' ? 0xef4444 : 0x22d3ee;
      const borderCol = kind === 'click_error_exe' ? 0xfacc15 : 0xa3e635;
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 32),
        new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.34,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      disc.rotation.x = -Math.PI / 2;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.9, radius, 36),
        new THREE.MeshBasicMaterial({
          color: borderCol,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      grp.add(disc, ring);
      return grp;
    }

    if (kind === 'desktop_world') {
      // CLICK Release: Glowing cyan/lime desktop grid circle
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 32),
        new THREE.MeshBasicMaterial({
          map: this.tex.domainGame,
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.36,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      disc.rotation.x = -Math.PI / 2;
      const border = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.96, radius, 40),
        new THREE.MeshBasicMaterial({
          color: 0xa3e635,
          transparent: true,
          opacity: 0.85,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      border.name = 'DomainBorder';
      border.rotation.x = -Math.PI / 2;
      border.position.y = 0.04;
      grp.add(disc, border);
      return grp;
    }

    if (kind === 'bug_space') {
      // NORMAL PROGRAMMER Skill 1: Abnormal game space (glitching lime/magenta circle + floating error windows!)
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 28),
        new THREE.MeshBasicMaterial({
          map: this.tex.vfxDigitalNoise,
          color: z.chaosMode === 'CHAOS' ? 0xf43f5e : 0xa3e635,
          transparent: true,
          opacity: 0.44,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      disc.rotation.x = -Math.PI / 2;
      const border = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.92, radius, 32),
        new THREE.MeshBasicMaterial({
          color: z.chaosMode === 'CHAOS' ? 0xef4444 : 0x38bdf8,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      border.name = 'DomainBorder';
      border.rotation.x = -Math.PI / 2;
      border.position.y = 0.04;

      const winGrp = new THREE.Group();
      winGrp.name = 'BugWindows';
      winGrp.position.y = 1.1;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.58, 0.04),
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xf43f5e : 0xa3e635,
            transparent: true,
            opacity: 0.72,
            wireframe: i === 1,
          })
        );
        panel.position.set(Math.cos(a) * (radius * 0.65), (i % 2) * 0.35, Math.sin(a) * (radius * 0.65));
        panel.rotation.y = -a;
        winGrp.add(panel);
      }
      grp.add(disc, border, winGrp);
      return grp;
    }

    if (kind === 'prog_fall_telegraph') {
      // GAME START Giant Falling Object: bright orange-red telegraph ring + descending pixel block!
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 24),
        new THREE.MeshBasicMaterial({
          color: 0xf97316,
          transparent: true,
          opacity: 0.34,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      disc.rotation.x = -Math.PI / 2;
      const border = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.85, radius, 28),
        new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.95,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      border.name = 'DomainBorder';
      border.rotation.x = -Math.PI / 2;
      border.position.y = 0.04;

      const block = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 2.1, 2.1),
        new THREE.MeshToonMaterial({
          map: this.tex.domainGame,
          color: 0xf97316,
          emissive: 0xef4444,
          emissiveIntensity: 0.5,
          gradientMap: this.tex.toonGradient,
        })
      );
      block.name = 'FallingBlock';
      block.position.y = 12.0;
      grp.add(disc, border, block);
      return grp;
    }

    if (kind === 'prog_minigame_aoe') {
      // GAME START Mini-Game AoE warning ring
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 24),
        new THREE.MeshBasicMaterial({
          map: this.tex.domainGame,
          color: 0xa3e635,
          transparent: true,
          opacity: 0.36,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      disc.rotation.x = -Math.PI / 2;
      const border = new THREE.Mesh(
        new THREE.RingGeometry(radius * 0.88, radius, 28),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.95,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      border.name = 'DomainBorder';
      border.rotation.x = -Math.PI / 2;
      border.position.y = 0.04;
      grp.add(disc, border);
      return grp;
    }

    // Select dedicated Imaginary Domain ground texture
    let domainTex = this.tex.domainDream;
    if (kind === 'game_world' || kind === 'prog_game_world') domainTex = this.tex.domainGame;
    else if (kind === 'paint_world') domainTex = this.tex.domainPaint;
    else if (kind === 'stop_field' || kind === 'intersection') domainTex = this.tex.domainStop;
    else if (kind === 'rain_storm') domainTex = this.tex.domainDream;

    // Ground circle transforming urban asphalt into the Imaginary Domain
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 32),
      new THREE.MeshBasicMaterial({
        map: domainTex,
        transparent: true,
        opacity: 0.76,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    disc.rotation.x = -Math.PI / 2;

    // Glowing Magic Circle Domain Boundary (visually separates normal city from Imaginary Domain)
    const border = new THREE.Mesh(
      new THREE.PlaneGeometry(radius * 2.08, radius * 2.08),
      new THREE.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    border.name = 'DomainBorder';
    border.rotation.x = -Math.PI / 2;
    border.position.y = 0.04;

    grp.add(disc, border);

    if (kind === 'rain_storm') {
      // Dream/Rain World floating storm cloud + glowing water ripple canopy
      const cloud = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.72, radius * 0.85, 0.8, 16),
        new THREE.MeshBasicMaterial({
          map: this.tex.domainDream,
          color: 0x60a5fa,
          transparent: true,
          opacity: 0.52,
          depthWrite: false,
        })
      );
      cloud.position.y = 6.2;
      grp.add(cloud);
    } else if (kind === 'intersection') {
      // Crossroad glowing lanes
      const b1 = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, radius * 2),
        new THREE.MeshBasicMaterial({
          map: this.tex.domainStop,
          transparent: true,
          opacity: 0.65,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      b1.rotation.x = -Math.PI / 2;
      b1.position.y = 0.05;
      const b2 = b1.clone();
      b2.rotation.z = Math.PI / 2;
      grp.add(b1, b2);
    }
    return grp;
  }

  private initParticlePool(): void {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.tex.vfxSpark,
        color: 0xffffff,
        transparent: true,
        opacity: 1,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      this.scene.add(sprite);
      this.particles.push({
        sprite,
        vx: 0,
        vy: 0,
        vz: 0,
        rotSpeed: 0,
        life: 0,
        maxLife: 0.3,
        scale: 0.4,
        gravity: 18,
      });
    }
  }

  public getWeaponTemplate(id: WeaponId): THREE.Object3D | null {
    return this.weaponTemplates[id] ?? null;
  }

  /** Build a full 3D DREAMER model with custom outfit, primary DREAM WEAPON, and floating Clone Soul for Character Select preview */
  public createCharacterPreviewGroup(charId: CharacterId): THREE.Group {
    const cDef = CHARACTERS[charId];
    const wid = cDef.weapons[0];
    const wDef = WEAPONS[wid];
    const app = cDef.appearance;
    const root = new THREE.Group();

    const rig: FighterRig = {
      pelvis: null,
      torso: null,
      head: null,
      armL: null,
      armR: null,
      legL: null,
      legR: null,
    };

    if (this.fighterTemplate) {
      const clone = this.fighterTemplate.clone(true);
      clone.scale.set(app.scaleX, app.scaleY, app.scaleZ);
      clone.traverse((obj) => {
        if (obj.name === 'Pelvis') rig.pelvis = obj;
        else if (obj.name === 'TorsoPivot') rig.torso = obj;
        else if (obj.name === 'HeadPivot') rig.head = obj;
        else if (obj.name === 'ArmLPivot') rig.armL = obj;
        else if (obj.name === 'ArmRPivot') rig.armR = obj;
        else if (obj.name === 'LegLPivot') rig.legL = obj;
        else if (obj.name === 'LegRPivot') rig.legR = obj;

        if ((obj as THREE.Mesh).isMesh && !obj.userData.isOutline) {
          const m = obj as THREE.Mesh;
          const orig = m.material as THREE.MeshToonMaterial;
          if (!orig) return;
          const mat = orig.clone();
          if (mat.name.includes('Coat')) {
            mat.color.setHex(app.coatColor).lerp(new THREE.Color(0xffffff), 0.18);
          } else if (mat.name.includes('Accent')) {
            mat.color.setHex(app.accentColor);
            mat.emissive.setHex(app.accentColor);
            mat.emissiveIntensity = 1.05;
          } else if (mat.name.includes('Hair')) {
            mat.color.setHex(app.hairColor);
          }
          m.material = mat;
        }
      });
      root.add(clone);
      this.attachCharacterOutfit(rig, root, charId);
    } else {
      const fallback = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.42, 0.9, 6, 10),
        new THREE.MeshToonMaterial({ color: app.coatColor, gradientMap: this.tex.toonGradient })
      );
      fallback.position.y = 0.9;
      root.add(fallback);
    }

    // Equip primary DREAM WEAPON on right hand (or floating in front for NORMAL PROGRAMMER)
    const weaponPivot = new THREE.Group();
    if (charId === 'programmer') {
      if (rig.armL) rig.armL.rotation.x = -0.82;
      if (rig.armR) rig.armR.rotation.x = -0.82;
      weaponPivot.position.set(0, 1.16, 0.72);
      root.add(weaponPivot);
    } else if (rig.armR) {
      rig.armR.rotation.x = -0.35;
      weaponPivot.position.set(0.08, -0.54, 0.14);
      rig.armR.add(weaponPivot);
    } else {
      weaponPivot.position.set(0.54, 0.95, 0.28);
      root.add(weaponPivot);
    }
    const wTmpl = this.weaponTemplates[wid];
    if (wTmpl) {
      const wClone = wTmpl.clone(true);
      const rel = wClone.getObjectByName('ReleaseGroup');
      if (rel) rel.visible = false;
      wClone.scale.setScalar(wid === 'phone' ? 1.0 : wid === 'railway' ? 1.12 : wid === 'laptop' ? 1.05 : 0.96);
      weaponPivot.add(wClone);
    } else {
      const proc = this.buildProceduralWeapon(wid);
      const rel = proc.getObjectByName('ReleaseGroup');
      if (rel) rel.visible = false;
      weaponPivot.add(proc);
    }

    // Floating Clone Soul beside shoulder (omitted for NULL, crimson-black for UNKNOWN, cyan for PROGRAMMER)
    if (charId !== 'null') {
      const soulOrb = new THREE.Group();
      soulOrb.name = 'PreviewSoulOrb';
      const soulBody = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 12, 10),
        new THREE.MeshBasicMaterial({
          color: charId === 'unknown' ? 0x1c060c : charId === 'programmer' ? 0x38bdf8 : wDef.colorHex,
          transparent: true,
          opacity: charId === 'unknown' ? 0.9 : charId === 'programmer' ? 0.68 : 0.78,
        })
      );
      const soulFace = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.tex.soulFaces[charId === 'unknown' ? 'fierce' : 'happy'],
          transparent: true,
          depthWrite: false,
        })
      );
      soulFace.scale.setScalar(0.4);
      soulFace.position.set(0, 0.02, 0.22);
      const soulAcc = this.buildSoulAccessory(wid);
      soulOrb.add(soulBody, soulFace, soulAcc);
      soulOrb.position.set(-0.78, 1.75, 0.08);
      root.add(soulOrb);
    }

    // Subtle pedestal magic circle ring
    const ring = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.75),
      new THREE.MeshBasicMaterial({
        map: this.tex.vfxMagicCircle,
        color: cDef.colorHex,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    ring.name = 'PreviewPedestal';
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    root.add(ring);

    return root;
  }

  public dispose(): void {
    window.removeEventListener('resize', this.resizeHandler);
    this.renderer.dispose();
  }
}

/**
 * Lightweight rotating 3D preview renderer for the Character Select screen (DREAMER + DREAM WEAPON + Clone Soul).
 */
export class WeaponPreview3D {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private holder = new THREE.Group();
  private currentObj: THREE.Object3D | null = null;
  private dragging = false;
  private lastX = 0;
  private rotY = 0.35;
  private elapsed = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setSize(260, 170, false);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, 260 / 170, 0.1, 30);
    this.camera.position.set(0, 1.32, 3.95);
    this.camera.lookAt(0, 1.05, 0);

    this.scene.add(new THREE.HemisphereLight(0xe0e7ff, 0x312e81, 2.05));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(3, 5, 4);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x818cf8, 1.1);
    rim.position.set(-3, 3, -3);
    this.scene.add(rim);
    this.scene.add(this.holder);

    canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.lastX = e.clientX;
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      this.rotY += (e.clientX - this.lastX) * 0.015;
      this.lastX = e.clientX;
    });
    window.addEventListener('pointerup', () => {
      this.dragging = false;
    });
  }

  public setCharacterGroup(group: THREE.Object3D): void {
    if (this.currentObj) {
      this.holder.remove(this.currentObj);
      this.currentObj = null;
    }
    this.currentObj = group;
    this.holder.add(group);
  }

  public setWeapon(template: THREE.Object3D | null, colorHex: number): void {
    if (this.currentObj) {
      this.holder.remove(this.currentObj);
      this.currentObj = null;
    }
    if (template) {
      const clone = template.clone(true);
      const rel = clone.getObjectByName('ReleaseGroup');
      if (rel) rel.visible = false;
      const box = new THREE.Box3().setFromObject(clone);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z, 0.1);
      const scale = 1.65 / maxDim;
      clone.scale.setScalar(scale);
      clone.position.set(-center.x * scale, 1.0 - center.y * scale, -center.z * scale);
      this.currentObj = clone;
    } else {
      this.currentObj = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.6, 0),
        new THREE.MeshToonMaterial({ color: colorHex })
      );
      this.currentObj.position.y = 1.0;
    }
    this.holder.add(this.currentObj);
  }

  public render(dt: number): void {
    this.elapsed += dt;
    if (!this.dragging) this.rotY += dt * 0.65;
    this.holder.rotation.y = this.rotY;
    this.holder.rotation.x = 0;
    if (this.currentObj) {
      const orb = this.currentObj.getObjectByName('PreviewSoulOrb');
      if (orb) orb.position.y = 1.75 + Math.sin(this.elapsed * 3.6) * 0.1;
      const ped = this.currentObj.getObjectByName('PreviewPedestal');
      if (ped) ped.rotation.z = this.elapsed * 0.6;
    }
    this.renderer.render(this.scene, this.camera);
  }
}
