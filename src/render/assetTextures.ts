import * as THREE from 'three';
import { WeaponId } from '../types';

export type SoulMood = 'idle' | 'happy' | 'fierce' | 'dizzy';

/**
 * Centralized texture, cel-shading gradient, and shared material manager.
 * Enforces SRGBColorSpace for color maps, linear space for PBR normal/roughness maps,
 * mipmapping, material reuse, and iPad lightweight mode toggles.
 */
export class AssetTextureBank {
  private loader = new THREE.TextureLoader();

  // Crisp 3-step anime cel-shading gradient map
  public readonly toonGradient: THREE.DataTexture;

  // Urban environment textures
  public readonly asphalt: THREE.Texture;
  public readonly asphaltNormal: THREE.Texture;
  public readonly asphaltRoughness: THREE.Texture;
  public readonly sidewalk: THREE.Texture;
  public readonly sidewalkNormal: THREE.Texture;
  public readonly sidewalkRoughness: THREE.Texture;
  public readonly buildingFacade: THREE.Texture;
  public readonly buildingNormal: THREE.Texture;
  public readonly buildingRoughness: THREE.Texture;
  public readonly concreteWall: THREE.Texture;
  public readonly bushFoliage: THREE.Texture;
  public readonly vendingMachine: THREE.Texture;
  public readonly vendingEmissive: THREE.Texture;
  public readonly shopSigns: THREE.Texture;
  public readonly manholeCover: THREE.Texture;
  public readonly metalFence: THREE.Texture;

  // Character & Weapon textures
  public readonly fighterDiffuse: THREE.Texture;
  public readonly weaponPhone: THREE.Texture;
  public readonly weaponUmbrella: THREE.Texture;
  public readonly weaponStopsign: THREE.Texture;
  public readonly weaponPaintbrush: THREE.Texture;
  public readonly weaponRailway: THREE.Texture;

  // Imaginary Domain (空想領域) ground textures
  public readonly domainGame: THREE.Texture;
  public readonly domainRailway: THREE.Texture;
  public readonly domainPaint: THREE.Texture;
  public readonly domainDream: THREE.Texture;
  public readonly domainStop: THREE.Texture;

  // Dedicated transparent Combat VFX textures
  public readonly vfxSlash: THREE.Texture;
  public readonly vfxShockwave: THREE.Texture;
  public readonly vfxMagicCircle: THREE.Texture;
  public readonly vfxParryShield: THREE.Texture;
  public readonly vfxInkSplash: THREE.Texture;
  public readonly vfxDigitalNoise: THREE.Texture;
  public readonly vfxWaterDrop: THREE.Texture;
  public readonly vfxSpark: THREE.Texture;
  public readonly vfxSpatialCrack: THREE.Texture;

  // Weapon-themed Fantasy Shards (空想の破片)
  public readonly shardByWeapon: Record<WeaponId, THREE.Texture>;

  // Clone Soul emotional face textures
  public readonly soulFaces: Record<SoulMood, THREE.Texture>;

  // Shared anime outline material (inverted hull)
  public readonly outlineMat: THREE.MeshBasicMaterial;

  constructor() {
    // 4-texel cel-shading ramp for crisp, bright anime shadow bands
    const ramp = new Uint8Array([148, 148, 148, 255, 198, 198, 198, 255, 234, 234, 234, 255, 255, 255, 255, 255]);
    this.toonGradient = new THREE.DataTexture(ramp, 4, 1, THREE.RGBAFormat);
    this.toonGradient.minFilter = THREE.NearestFilter;
    this.toonGradient.magFilter = THREE.NearestFilter;
    this.toonGradient.generateMipmaps = false;
    this.toonGradient.needsUpdate = true;

    this.outlineMat = new THREE.MeshBasicMaterial({
      color: 0x0b0f1e,
      side: THREE.BackSide,
    });

    // Urban seamless textures
    this.asphalt = this.loadColor('assets/textures/asphalt_road.png', true, 7, 7);
    this.asphaltNormal = this.loadLinear('assets/textures/asphalt_road_normal.png', true, 7, 7);
    this.asphaltRoughness = this.loadLinear('assets/textures/asphalt_road_roughness.png', true, 7, 7);

    this.sidewalk = this.loadColor('assets/textures/sidewalk_tile.png', true, 5, 5);
    this.sidewalkNormal = this.loadLinear('assets/textures/sidewalk_tile_normal.png', true, 5, 5);
    this.sidewalkRoughness = this.loadLinear('assets/textures/sidewalk_tile_roughness.png', true, 5, 5);

    this.buildingFacade = this.loadColor('assets/textures/building_facade.png', true, 2, 2);
    this.buildingNormal = this.loadLinear('assets/textures/building_facade_normal.png', true, 2, 2);
    this.buildingRoughness = this.loadLinear('assets/textures/building_facade_roughness.png', true, 2, 2);

    this.concreteWall = this.loadColor('assets/textures/concrete_wall.png', true, 2, 2);
    this.bushFoliage = this.loadColor('assets/textures/bush_foliage.png', true, 2, 2);
    this.vendingMachine = this.loadColor('assets/textures/vending_machine.png', false);
    this.vendingEmissive = this.loadColor('assets/textures/vending_machine_emissive.png', false);
    this.shopSigns = this.loadColor('assets/textures/shop_signs_atlas.png', false);
    this.manholeCover = this.loadColor('assets/textures/manhole_cover.png', false);
    this.metalFence = this.loadColor('assets/textures/metal_fence.png', true, 3, 1);

    // Character & Weapon textures (flipY=false for glTF UV space!)
    this.fighterDiffuse = this.loadGltfColor('assets/textures/fighter_diffuse.png');
    this.weaponPhone = this.loadGltfColor('assets/textures/weapon_phone.png');
    this.weaponUmbrella = this.loadGltfColor('assets/textures/weapon_umbrella.png');
    this.weaponStopsign = this.loadGltfColor('assets/textures/weapon_stopsign.png');
    this.weaponPaintbrush = this.loadGltfColor('assets/textures/weapon_paintbrush.png');
    this.weaponRailway = this.loadGltfColor('assets/textures/weapon_railway.png');

    // Imaginary Domain textures
    this.domainGame = this.loadColor('assets/textures/domain_game.png', true, 3, 3);
    this.domainRailway = this.loadColor('assets/textures/domain_railway.png', true, 2, 4);
    this.domainPaint = this.loadColor('assets/textures/domain_paint.png', true, 2, 2);
    this.domainDream = this.loadColor('assets/textures/domain_dream.png', true, 2, 2);
    this.domainStop = this.loadColor('assets/textures/domain_stop.png', true, 2, 2);

    // Combat VFX transparent textures
    this.vfxSlash = this.loadVfx('assets/vfx/vfx_slash.png');
    this.vfxShockwave = this.loadVfx('assets/vfx/vfx_shockwave.png');
    this.vfxMagicCircle = this.loadVfx('assets/vfx/vfx_magic_circle.png');
    this.vfxParryShield = this.loadVfx('assets/vfx/vfx_parry_shield.png');
    this.vfxInkSplash = this.loadVfx('assets/vfx/vfx_ink_splash.png');
    this.vfxDigitalNoise = this.loadVfx('assets/vfx/vfx_digital_noise.png');
    this.vfxWaterDrop = this.loadVfx('assets/vfx/vfx_water_drop.png');
    this.vfxSpark = this.loadVfx('assets/vfx/vfx_spark.png');
    this.vfxSpatialCrack = this.loadVfx('assets/vfx/vfx_spatial_crack.png');

    // Fantasy Shards per weapon
    this.shardByWeapon = {
      phone: this.loadVfx('assets/vfx/vfx_shard_phone.png'),
      umbrella: this.loadVfx('assets/vfx/vfx_shard_umbrella.png'),
      stopsign: this.loadVfx('assets/vfx/vfx_shard_stopsign.png'),
      paintbrush: this.loadVfx('assets/vfx/vfx_shard_paintbrush.png'),
      railway: this.loadVfx('assets/vfx/vfx_shard_railway.png'),
      enigma: this.vfxDigitalNoise,
      eraser: this.vfxSpark,
      handmirror: this.vfxSpark,
      mouse: this.vfxDigitalNoise,
      laptop: this.vfxDigitalNoise,
      glasses: this.vfxSpark,
      catheadband: this.vfxSpark,
      flipbook: this.vfxSpark,
      headphones: this.vfxDigitalNoise,
      blocks: this.vfxSpark,
      bowling: this.vfxSpark,
      pocketwatch: this.vfxSpark,
      fishbowl: this.loadVfx('assets/vfx/vfx_shard_umbrella.png'),
      toolbox: this.vfxSpark,
      chemkit: this.vfxInkSplash,
      toymousetrap: this.vfxSpark,
      redbutton: this.vfxDigitalNoise,
      slimejar: this.vfxWaterDrop,
      blankcards: this.vfxSpark,
      deckcase: this.vfxSpark,
      kineticsneaker: this.vfxSpark,
      drinkbottle: this.vfxWaterDrop,
      chalk: this.vfxSpark,
      flipphone: this.vfxDigitalNoise,
      stellarlantern: this.vfxSpark,
      powerbank: this.vfxSpark,
      glitchcart: this.vfxDigitalNoise,
      usbdrive: this.vfxDigitalNoise, broomstick: this.vfxSpark, capcase: this.vfxSpark, starchart: this.vfxSpark,
    };

    // Clone Soul emotion faces
    this.soulFaces = {
      idle: this.loadVfx('assets/vfx/vfx_soul_face_idle.png'),
      happy: this.loadVfx('assets/vfx/vfx_soul_face_happy.png'),
      fierce: this.loadVfx('assets/vfx/vfx_soul_face_fierce.png'),
      dizzy: this.loadVfx('assets/vfx/vfx_soul_face_dizzy.png'),
    };
  }

  private loadColor(path: string, repeat: boolean, rx = 1, ry = 1): THREE.Texture {
    const tex = this.loader.load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    if (repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx, ry);
    }
    return tex;
  }

  private loadGltfColor(path: string): THREE.Texture {
    const tex = this.loader.load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  private loadLinear(path: string, repeat: boolean, rx = 1, ry = 1): THREE.Texture {
    const tex = this.loader.load(path);
    tex.colorSpace = THREE.NoColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    if (repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx, ry);
    }
    return tex;
  }

  private loadVfx(path: string): THREE.Texture {
    const tex = this.loader.load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  private resolveSharedTexture(matName: string): { map: THREE.Texture | null; emissiveMap?: THREE.Texture | null } {
    if (matName.includes('VendFront')) return { map: this.vendingMachine, emissiveMap: this.vendingEmissive };
    if (matName.includes('Foliage')) return { map: this.bushFoliage };
    if (matName.includes('PlanterConcrete') || matName.includes('PoleConc')) return { map: this.concreteWall };
    if (matName.includes('Coat') || matName.includes('Face') || matName.includes('Hair')) return { map: this.fighterDiffuse };
    if (matName.includes('PhoneScreen')) return { map: this.weaponPhone };
    if (matName.includes('Canopy')) return { map: this.weaponUmbrella };
    if (matName.includes('StopFace')) return { map: this.weaponStopsign };
    if (matName.includes('BrushTex')) return { map: this.weaponPaintbrush };
    if (matName.includes('TrainLivery') || matName.includes('GiantTrainBody')) return { map: this.weaponRailway };
    return { map: null };
  }

  /**
   * Convert imported GLB MeshStandardMaterials into anime cel-shaded MeshToonMaterials
   * while binding shared high-craft textures and preserving emissive/transparency.
   */
  public applyAnimeCelStyle(root: THREE.Object3D, addOutline = false, outlineScale = 1.045): void {
    const meshes: THREE.Mesh[] = [];
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh && !obj.userData.isOutline) {
        meshes.push(obj as THREE.Mesh);
      }
    });

    for (const mesh of meshes) {
      const orig = mesh.material as THREE.MeshStandardMaterial;
      if (!orig) continue;
      const isTransparent = orig.transparent || orig.opacity < 0.98;
      const resolved = this.resolveSharedTexture(orig.name || '');
      const boundMap = resolved.map ?? orig.map ?? null;

      // Ensure textured surfaces use neutral white base tint so artwork colors stay vibrant
      const baseColor = resolved.map
        ? new THREE.Color(orig.name.includes('Foliage') ? 0xd8f5e0 : orig.name.includes('PlanterConcrete') ? 0xb8c4d4 : 0xffffff)
        : orig.color
          ? orig.color.clone()
          : new THREE.Color(0xffffff);

      const toon = new THREE.MeshToonMaterial({
        name: orig.name,
        color: baseColor,
        map: boundMap,
        emissive: orig.emissive ? orig.emissive.clone() : new THREE.Color(0x000000),
        emissiveMap: resolved.emissiveMap ?? null,
        emissiveIntensity: resolved.emissiveMap ? 0.85 : (orig.emissiveIntensity ?? 0),
        transparent: isTransparent,
        opacity: orig.opacity ?? 1,
        gradientMap: this.toonGradient,
        depthWrite: !isTransparent,
      });
      mesh.material = toon;
      mesh.castShadow = !isTransparent;
      mesh.receiveShadow = !isTransparent;

      if (addOutline && !isTransparent && !mesh.name.includes('FacePlate')) {
        const outline = new THREE.Mesh(mesh.geometry, this.outlineMat);
        outline.scale.setScalar(outlineScale);
        outline.userData.isOutline = true;
        outline.castShadow = false;
        outline.receiveShadow = false;
        mesh.add(outline);
      }
    }
  }
}
