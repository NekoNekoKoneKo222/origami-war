import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { getEffectiveNormalHalfAngle, getEffectiveNormalRange, TILE_UNIT, WEAPONS } from '../data/weapons.js';
import { MAPS } from '../data/maps.js';
const MAX_PROJ_ORBS = 256;
const MAX_PROJ_BEAMS = 64;
const MAX_VFX_RINGS = 96;
const MAX_ZONES = 96;
const MAX_CLONES = 32;
function lerpAngle(a, b, t) {
    let diff = b - a;
    while (diff > Math.PI)
        diff -= Math.PI * 2;
    while (diff < -Math.PI)
        diff += Math.PI * 2;
    return a + diff * t;
}
export class SceneRenderer {
    renderer;
    scene;
    camera;
    lastRenderMs = 0;
    loader = new GLTFLoader();
    texLoader = new THREE.TextureLoader();
    glbCache = new Map();
    glbFailed = new Set();
    floorTexCache = new Map();
    arenaGroup = new THREE.Group();
    disposableArenaObjects = [];
    destructibleIndices = new Map();
    destructibleInst = null;
    tempWallMeshes = new Map();
    bushTileMeshes = new Map();
    fighterVisuals = new Map();
    pickupMeshes = new Map();
    coreMeshes = new Map();
    ballMesh = null;
    zoneRingMesh = null;
    // High-throughput InstancedMesh pools (1 draw call per category)
    projOrbInst;
    projBeamInst;
    vfxRingInst;
    zoneInst;
    cloneInst;
    // Aim telegraph meshes (geometries cached & reused — never recreated on aim move)
    aimGroup = new THREE.Group();
    aimLineMesh;
    aimLineEdge;
    aimConeMesh;
    aimConeRim;
    aimCircleMesh;
    aimCircleFill;
    aimArcLine;
    aimXMark;
    aimRibbonMesh;
    coneGeoCache = new Map();
    lastConeKey = -1;
    ribbonPts = Array.from({ length: 25 }, () => new THREE.Vector3());
    // Lights (strictly 2 lights total, 0 PointLights for attacks)
    hemiLight;
    sunLight;
    // Camera & raycasting scratch objects (zero per-frame allocations)
    camLookTarget = new THREE.Vector3(0, 0, 0);
    raycaster = new THREE.Raycaster();
    groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    scratchVec2 = new THREE.Vector2();
    scratchVec3 = new THREE.Vector3();
    scratchPos = new THREE.Vector3();
    scratchScale = new THREE.Vector3();
    scratchQuat = new THREE.Quaternion();
    scratchEuler = new THREE.Euler();
    scratchMat4 = new THREE.Matrix4();
    scratchColor = new THREE.Color();
    scratchZeroMat4 = new THREE.Matrix4().makeScale(0, 0, 0);
    scratchActiveSet = new Set();
    // 3-tier Graphics (LOW / MEDIUM / HIGH)
    qualityPreset = 'medium';
    activeQuality = 'medium';
    contextLost = false;
    builtMapId = null;
    titleAngle = 0;
    // Shared immutable geometries (never disposed during match resets)
    geoSphere = new THREE.SphereGeometry(0.5, 10, 8);
    geoBeam = new THREE.BoxGeometry(0.9, 0.5, 3.0);
    geoRing = new THREE.RingGeometry(0.72, 1.0, 24).rotateX(-Math.PI / 2);
    geoCircle = new THREE.CircleGeometry(1.0, 24).rotateX(-Math.PI / 2);
    geoBox = new THREE.BoxGeometry(1, 1, 1);
    geoCapsule = new THREE.CapsuleGeometry(0.45, 0.9, 5, 10);
    geoTeamRing = new THREE.RingGeometry(0.68, 0.86, 20).rotateX(-Math.PI / 2);
    geoAuraRing = new THREE.RingGeometry(1.05, 1.35, 20).rotateX(-Math.PI / 2);
    geoWingCone = new THREE.ConeGeometry(0.42, 1.85, 5);
    // Shared materials
    matShadow = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.36, depthWrite: false });
    matTempRock = new THREE.MeshStandardMaterial({ color: 0x7c5b3e, roughness: 0.85, metalness: 0.1 });
    matTempBlack = new THREE.MeshStandardMaterial({
        color: 0x111520,
        emissive: 0x334155,
        emissiveIntensity: 0.35,
        roughness: 0.4,
        metalness: 0.65,
    });
    matTempYellow = new THREE.MeshStandardMaterial({
        color: 0xe6c84a,
        emissive: 0x856d10,
        emissiveIntensity: 0.32,
        roughness: 0.62,
        metalness: 0.12,
    });
    matTempMoai = new THREE.MeshStandardMaterial({
        color: 0x7a828e,
        roughness: 0.86,
        metalness: 0.08,
    });
    matTeamSelf = new THREE.MeshBasicMaterial({ color: 0x3be8ff, side: THREE.DoubleSide, transparent: true, opacity: 0.88, depthWrite: false });
    matTeamAlly = new THREE.MeshBasicMaterial({ color: 0x2699ff, side: THREE.DoubleSide, transparent: true, opacity: 0.88, depthWrite: false });
    matTeamEnemy = new THREE.MeshBasicMaterial({ color: 0xff3b5c, side: THREE.DoubleSide, transparent: true, opacity: 0.88, depthWrite: false });
    constructor(canvas) {
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            powerPreference: 'high-performance',
        });
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.12;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFShadowMap;
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x2b364d);
        this.scene.fog = new THREE.FogExp2(0x2b364d, 0.011);
        this.camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.5, 130);
        this.camera.position.set(0, 23, 15.5);
        this.camera.lookAt(0, 0, 0);
        this.hemiLight = new THREE.HemisphereLight(0xfff2dc, 0x2a3242, 1.65);
        this.scene.add(this.hemiLight);
        this.sunLight = new THREE.DirectionalLight(0xffe8c2, 2.4);
        this.sunLight.position.set(16, 32, 18);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(1024, 1024);
        this.sunLight.shadow.camera.near = 4;
        this.sunLight.shadow.camera.far = 85;
        const d = 26;
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
        this.sunLight.shadow.bias = -0.0005;
        this.scene.add(this.sunLight);
        this.scene.add(this.sunLight.target);
        this.scene.add(this.arenaGroup);
        // Initialize InstancedMesh pools
        const projOrbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        this.projOrbInst = new THREE.InstancedMesh(this.geoSphere, projOrbMat, MAX_PROJ_ORBS);
        this.projOrbInst.count = 0;
        this.projOrbInst.frustumCulled = false;
        const projBeamMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        this.projBeamInst = new THREE.InstancedMesh(this.geoBeam, projBeamMat, MAX_PROJ_BEAMS);
        this.projBeamInst.count = 0;
        this.projBeamInst.frustumCulled = false;
        const vfxMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.72,
            side: THREE.DoubleSide,
            depthWrite: false,
        });
        this.vfxRingInst = new THREE.InstancedMesh(this.geoRing, vfxMat, MAX_VFX_RINGS);
        this.vfxRingInst.count = 0;
        this.vfxRingInst.frustumCulled = false;
        const zoneMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.42,
            side: THREE.DoubleSide,
            depthWrite: false,
        });
        this.zoneInst = new THREE.InstancedMesh(this.geoCircle, zoneMat, MAX_ZONES);
        this.zoneInst.count = 0;
        this.zoneInst.frustumCulled = false;
        const cloneMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.35,
            metalness: 0.15,
            transparent: true,
            opacity: 0.76,
        });
        this.cloneInst = new THREE.InstancedMesh(this.geoCapsule, cloneMat, MAX_CLONES);
        this.cloneInst.count = 0;
        this.cloneInst.frustumCulled = false;
        this.scene.add(this.projOrbInst, this.projBeamInst, this.vfxRingInst, this.zoneInst, this.cloneInst);
        // Predictive aim telegraph meshes (reused forever)
        const aimMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.32,
            side: THREE.DoubleSide,
            depthWrite: false,
        });
        const aimRimMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.78,
            side: THREE.DoubleSide,
            depthWrite: false,
        });
        const lineGeo = new THREE.PlaneGeometry(1, 1);
        lineGeo.rotateX(-Math.PI / 2);
        lineGeo.translate(0, 0.08, 0.5);
        this.aimLineMesh = new THREE.Mesh(lineGeo, aimMat.clone());
        this.aimLineEdge = new THREE.LineSegments(new THREE.EdgesGeometry(lineGeo), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
        this.aimLineMesh.add(this.aimLineEdge);
        const initCone = this.getCachedConeGeo(0.78);
        this.aimConeMesh = new THREE.Mesh(initCone.sector, aimMat.clone());
        this.aimConeMesh.position.y = 0.08;
        this.aimConeRim = new THREE.Line(initCone.rim, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
        this.aimConeMesh.add(this.aimConeRim);
        this.aimCircleMesh = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.0, 32).rotateX(-Math.PI / 2), aimRimMat.clone());
        this.aimCircleFill = new THREE.Mesh(new THREE.CircleGeometry(0.86, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.16,
            side: THREE.DoubleSide,
            depthWrite: false,
        }));
        this.aimCircleMesh.add(this.aimCircleFill);
        this.aimCircleMesh.position.y = 0.1;
        const arcGeo = new THREE.BufferGeometry().setFromPoints(this.ribbonPts);
        this.aimArcLine = new THREE.Line(arcGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
        this.aimXMark = new THREE.Group();
        const xBarGeo = new THREE.PlaneGeometry(0.24, 1.45).rotateX(-Math.PI / 2);
        const xMat = aimRimMat.clone();
        const x1 = new THREE.Mesh(xBarGeo, xMat);
        x1.rotation.y = Math.PI / 4;
        const x2 = new THREE.Mesh(xBarGeo, xMat);
        x2.rotation.y = -Math.PI / 4;
        this.aimXMark.add(x1, x2);
        this.aimXMark.position.y = 0.11;
        this.aimXMark.visible = false;
        const ribbonGeo = new THREE.BufferGeometry();
        const segs = 24;
        const positions = new Float32Array((segs + 1) * 2 * 3);
        const indices = [];
        for (let i = 0; i < segs; i++) {
            const a = i * 2;
            indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
        ribbonGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        ribbonGeo.setIndex(indices);
        this.aimRibbonMesh = new THREE.Mesh(ribbonGeo, aimMat.clone());
        this.aimRibbonMesh.visible = false;
        this.aimGroup.add(this.aimLineMesh, this.aimConeMesh, this.aimCircleMesh, this.aimArcLine, this.aimXMark, this.aimRibbonMesh);
        this.aimGroup.visible = false;
        this.scene.add(this.aimGroup);
        canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            this.contextLost = true;
        });
        canvas.addEventListener('webglcontextrestored', () => {
            this.contextLost = false;
            this.applyConcreteQuality(this.activeQuality);
        });
        const isCoarse = (typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches)) ||
            (typeof navigator !== 'undefined' && (navigator.maxTouchPoints ?? 0) > 1);
        this.activeQuality = isCoarse ? 'medium' : 'high';
        this.applyConcreteQuality(this.activeQuality);
        this.resize();
    }
    getActiveQuality() {
        return this.activeQuality;
    }
    getQualityPreset() {
        return this.qualityPreset;
    }
    isUltraLow() {
        return false;
    }
    setQuality(q) {
        this.qualityPreset = q;
        this.applyConcreteQuality(q);
    }
    applyConcreteQuality(q) {
        this.activeQuality = q;
        const dpr = window.devicePixelRatio || 1;
        let targetPr = dpr;
        if (q === 'low') {
            targetPr = Math.min(dpr, 0.78);
            this.renderer.shadowMap.enabled = false;
            this.sunLight.castShadow = false;
        }
        else if (q === 'medium') {
            targetPr = Math.min(dpr, 1.0);
            this.renderer.shadowMap.enabled = true;
            this.sunLight.castShadow = true;
            if (this.sunLight.shadow.mapSize.x !== 512) {
                this.sunLight.shadow.mapSize.set(512, 512);
                this.sunLight.shadow.map?.dispose();
                this.sunLight.shadow.map = null;
            }
        }
        else {
            targetPr = Math.min(dpr, 2.0);
            this.renderer.shadowMap.enabled = true;
            this.sunLight.castShadow = true;
            if (this.sunLight.shadow.mapSize.x !== 1024) {
                this.sunLight.shadow.mapSize.set(1024, 1024);
                this.sunLight.shadow.map?.dispose();
                this.sunLight.shadow.map = null;
            }
        }
        this.renderer.setPixelRatio(Math.max(0.5, targetPr));
    }
    feedFrameTime(_frameMs, _dt) {
        // 3-tier manual quality mode (LOW / MEDIUM / HIGH)
    }
    resize() {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);
    }
    /**
     * Selectively preloads ONLY the selected map's texture, core props, and match participants' weapon GLBs.
     * Cached assets resolve immediately; failed loads never hang and fall back cleanly.
     */
    async preloadMatchAssets(mapId, weaponIds, onProgress) {
        const glbTargets = new Set([
            'assets/models/fighter.glb',
            'assets/models/prop_crystal.glb',
            'assets/models/prop_core.glb',
            'assets/models/prop_ball.glb',
            'assets/models/prop_crate.glb',
        ]);
        for (const wid of weaponIds) {
            const f = WEAPONS[wid]?.modelFile;
            if (f)
                glbTargets.add(f);
        }
        const total = glbTargets.size + 2; // +1 floor texture, +1 shader warmup
        let done = 0;
        const report = (label) => {
            onProgress?.(Math.min(100, Math.round((done / total) * 100)), label);
        };
        report('マップテクスチャ読込中...');
        await this.loadFloorTexture(mapId);
        done++;
        report('神獣モデル読込中...');
        const promises = [];
        for (const file of glbTargets) {
            promises.push(this.loadGlbCached(file).then(() => {
                done++;
                report(`モデル読込 (${done - 1}/${glbTargets.size})`);
            }));
        }
        await Promise.all(promises);
    }
    warmupShaders() {
        if (this.contextLost)
            return;
        try {
            this.renderer.compile(this.scene, this.camera);
        }
        catch {
            // ignore shader compile edge cases on software WebGL
        }
    }
    loadFloorTexture(mapId) {
        const existing = this.floorTexCache.get(mapId);
        if (existing)
            return Promise.resolve(existing);
        return new Promise((resolve) => {
            const timer = window.setTimeout(() => resolve(null), 4000);
            this.texLoader.load(MAPS[mapId].floorTexture, (tex) => {
                window.clearTimeout(timer);
                tex.colorSpace = THREE.SRGBColorSpace;
                tex.wrapS = THREE.RepeatWrapping;
                tex.wrapT = THREE.RepeatWrapping;
                tex.repeat.set(9, 7);
                this.floorTexCache.set(mapId, tex);
                resolve(tex);
            }, undefined, () => {
                window.clearTimeout(timer);
                resolve(null);
            });
        });
    }
    loadGlbCached(file) {
        const cached = this.glbCache.get(file);
        if (cached)
            return Promise.resolve(cached);
        if (this.glbFailed.has(file))
            return Promise.resolve(null);
        return new Promise((resolve) => {
            const timer = window.setTimeout(() => {
                this.glbFailed.add(file);
                resolve(null);
            }, 4500);
            this.loader.load(file, (gltf) => {
                window.clearTimeout(timer);
                gltf.scene.traverse((obj) => {
                    if (obj.isMesh) {
                        obj.castShadow = true;
                        obj.receiveShadow = true;
                    }
                });
                this.glbCache.set(file, gltf.scene);
                resolve(gltf.scene);
            }, undefined, () => {
                window.clearTimeout(timer);
                this.glbFailed.add(file);
                resolve(null);
            });
        });
    }
    ensureWeaponModelLoaded(weaponId) {
        const f = WEAPONS[weaponId]?.modelFile;
        if (f && !this.glbCache.has(f) && !this.glbFailed.has(f)) {
            this.loadGlbCached(f).then((grp) => {
                if (!grp)
                    return;
                // Force visual refresh for any fighter using this weapon
                for (const vis of this.fighterVisuals.values()) {
                    if (vis.weaponId === weaponId) {
                        vis.weaponId = '';
                    }
                }
            });
        }
    }
    /**
     * Properly disposes per-match arena & dynamic materials/geometries without touching shared caches.
     */
    disposeMatchResources() {
        this.clearDynamicEntities();
        this.clearArenaGroup();
        this.builtMapId = null;
    }
    clearArenaGroup() {
        for (const obj of this.disposableArenaObjects) {
            obj.traverse((c) => {
                const m = c;
                if (m.geometry && !this.isSharedGeometry(m.geometry)) {
                    m.geometry.dispose();
                }
                if (m.material) {
                    const mats = Array.isArray(m.material) ? m.material : [m.material];
                    for (const mat of mats) {
                        if (!this.isSharedMaterial(mat))
                            mat.dispose();
                    }
                }
            });
        }
        this.disposableArenaObjects.length = 0;
        while (this.arenaGroup.children.length > 0) {
            this.arenaGroup.remove(this.arenaGroup.children[0]);
        }
        this.destructibleIndices.clear();
        this.destructibleInst = null;
        for (const m of this.tempWallMeshes.values())
            this.scene.remove(m);
        this.tempWallMeshes.clear();
        this.bushTileMeshes.clear();
        this.zoneRingMesh = null;
    }
    isSharedGeometry(g) {
        return (g === this.geoSphere ||
            g === this.geoBeam ||
            g === this.geoRing ||
            g === this.geoCircle ||
            g === this.geoBox ||
            g === this.geoCapsule ||
            g === this.geoTeamRing ||
            g === this.geoAuraRing ||
            g === this.geoWingCone);
    }
    isSharedMaterial(m) {
        return (m === this.matShadow ||
            m === this.matTempRock ||
            m === this.matTempBlack ||
            m === this.matTempYellow ||
            m === this.matTempMoai ||
            m === this.matTeamSelf ||
            m === this.matTeamAlly ||
            m === this.matTeamEnemy);
    }
    disposeFighterVisual(v) {
        this.scene.remove(v.root);
        for (const mat of v.bodyMaterials) {
            if (!this.isSharedMaterial(mat))
                mat.dispose();
        }
        v.releaseGroup.traverse((c) => {
            const mesh = c;
            if (mesh.material) {
                const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
                for (const mat of mats) {
                    if (!this.isSharedMaterial(mat))
                        mat.dispose();
                }
            }
        });
    }
    clearDynamicEntities() {
        for (const v of this.fighterVisuals.values()) {
            this.disposeFighterVisual(v);
        }
        this.fighterVisuals.clear();
        for (const m of this.pickupMeshes.values())
            this.scene.remove(m);
        this.pickupMeshes.clear();
        for (const m of this.coreMeshes.values())
            this.scene.remove(m);
        this.coreMeshes.clear();
        if (this.ballMesh) {
            this.scene.remove(this.ballMesh);
            this.ballMesh = null;
        }
        for (const m of this.tempWallMeshes.values())
            this.scene.remove(m);
        this.tempWallMeshes.clear();
        this.projOrbInst.count = 0;
        this.projBeamInst.count = 0;
        this.vfxRingInst.count = 0;
        this.zoneInst.count = 0;
        this.cloneInst.count = 0;
        this.aimGroup.visible = false;
    }
    buildArenaForMap(mapId, sim) {
        const map = MAPS[mapId];
        this.builtMapId = mapId;
        this.clearArenaGroup();
        this.clearDynamicEntities();
        this.scene.background = new THREE.Color(map.skyColor);
        this.scene.fog = new THREE.FogExp2(map.fogColor, 0.0095);
        this.hemiLight.color.setHex(map.ambientColor);
        this.sunLight.color.setHex(map.sunColor);
        // Trigger texture load if not yet cached
        if (!this.floorTexCache.has(mapId)) {
            this.loadFloorTexture(mapId).then((tex) => {
                if (tex && this.builtMapId === mapId) {
                    const fl = this.arenaGroup.getObjectByName('arenaFloor');
                    if (fl) {
                        const mat = fl.material;
                        mat.map = tex;
                        mat.color.setHex(0xffffff);
                        mat.needsUpdate = true;
                    }
                }
            });
        }
        // 1. Textured arena floor (1 draw call)
        const floorTex = this.floorTexCache.get(mapId);
        const floorMat = new THREE.MeshStandardMaterial({
            map: floorTex ?? null,
            color: floorTex ? 0xffffff : 0x55606e,
            roughness: 0.78,
            metalness: 0.08,
        });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(map.halfWidth * 2, map.halfDepth * 2), floorMat);
        floor.name = 'arenaFloor';
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.arenaGroup.add(floor);
        this.disposableArenaObjects.push(floor);
        // 2. Collect tiles by kind for InstancedMesh batching
        const tileList = sim ? sim.tiles : map.tiles.map((t, i) => ({ ...t, id: `preview_${i}`, destroyed: false }));
        const wallTiles = tileList.filter((t) => t.kind === 'wall');
        const destrTiles = tileList.filter((t) => t.kind === 'destructible' && !t.isTempWall);
        const bushTiles = tileList.filter((t) => t.kind === 'bush');
        const waterTiles = tileList.filter((t) => t.kind === 'water');
        const damageTiles = tileList.filter((t) => t.kind === 'damage');
        const speedTiles = tileList.filter((t) => t.kind === 'speed');
        // Perimeter border walls + interior walls batched into 1 InstancedMesh (body) + 1 InstancedMesh (gold cap)
        const bw = map.halfWidth * 2 + 2;
        const bd = map.halfDepth * 2 + 2;
        const borders = [
            [0, -map.halfDepth - 0.6, bw, 2.2, 1.2],
            [0, map.halfDepth + 0.6, bw, 2.2, 1.2],
            [-map.halfWidth - 0.6, 0, 1.2, 2.2, bd],
            [map.halfWidth + 0.6, 0, 1.2, 2.2, bd],
        ];
        const wallBodyMat = new THREE.MeshStandardMaterial({ color: map.wallColor, roughness: 0.52, metalness: 0.25 });
        const wallBodyInst = new THREE.InstancedMesh(this.geoBox, wallBodyMat, borders.length + wallTiles.length);
        wallBodyInst.castShadow = true;
        wallBodyInst.receiveShadow = true;
        let wi = 0;
        for (const [bx, bz, w, h, d] of borders) {
            this.scratchPos.set(bx, h * 0.5, bz);
            this.scratchQuat.identity();
            this.scratchScale.set(w, h, d);
            this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
            wallBodyInst.setMatrixAt(wi++, this.scratchMat4);
        }
        for (const t of wallTiles) {
            this.scratchPos.set(t.x, t.h * 0.5, t.z);
            this.scratchQuat.identity();
            this.scratchScale.set(t.w, t.h, t.d);
            this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
            wallBodyInst.setMatrixAt(wi++, this.scratchMat4);
        }
        wallBodyInst.instanceMatrix.needsUpdate = true;
        this.arenaGroup.add(wallBodyInst);
        this.disposableArenaObjects.push(wallBodyInst);
        if (wallTiles.length > 0) {
            const capMat = new THREE.MeshStandardMaterial({ color: 0xd4b56a, roughness: 0.35, metalness: 0.65 });
            const wallCapInst = new THREE.InstancedMesh(this.geoBox, capMat, wallTiles.length);
            for (let i = 0; i < wallTiles.length; i++) {
                const t = wallTiles[i];
                this.scratchPos.set(t.x, t.h + 0.12, t.z);
                this.scratchQuat.identity();
                this.scratchScale.set(t.w + 0.16, 0.24, t.d + 0.16);
                this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
                wallCapInst.setMatrixAt(i, this.scratchMat4);
            }
            wallCapInst.instanceMatrix.needsUpdate = true;
            this.arenaGroup.add(wallCapInst);
            this.disposableArenaObjects.push(wallCapInst);
        }
        // Destructible crates: single InstancedMesh with per-instance hide on destruction (zero map rebuild!)
        if (destrTiles.length > 0) {
            const crateMat = new THREE.MeshStandardMaterial({ color: 0x9c7848, roughness: 0.55, metalness: 0.2 });
            const inst = new THREE.InstancedMesh(this.geoBox, crateMat, destrTiles.length);
            inst.castShadow = true;
            inst.receiveShadow = true;
            for (let i = 0; i < destrTiles.length; i++) {
                const t = destrTiles[i];
                this.scratchPos.set(t.x, t.h * 0.5, t.z);
                this.scratchQuat.identity();
                this.scratchScale.set(t.w, t.h, t.d);
                this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
                inst.setMatrixAt(i, t.destroyed ? this.scratchZeroMat4 : this.scratchMat4);
                this.destructibleIndices.set(t.id, {
                    index: i,
                    visible: !t.destroyed,
                    x: t.x,
                    z: t.z,
                    w: t.w,
                    h: t.h,
                    d: t.d,
                });
            }
            inst.instanceMatrix.needsUpdate = true;
            this.destructibleInst = inst;
            this.arenaGroup.add(inst);
            this.disposableArenaObjects.push(inst);
        }
        // Bushes: 1 InstancedMesh per bush patch so local player stealth fade works cleanly in 1 draw call per patch
        for (const t of bushTiles) {
            const cols = Math.max(2, Math.round(t.w / 1.7));
            const rows = Math.max(2, Math.round(t.d / 1.7));
            const bMat = new THREE.MeshStandardMaterial({
                color: map.bushColor,
                roughness: 0.85,
                transparent: true,
                opacity: 0.92,
            });
            const bInst = new THREE.InstancedMesh(this.geoSphere, bMat, cols * rows);
            let bi = 0;
            for (let ix = 0; ix < cols; ix++) {
                for (let iz = 0; iz < rows; iz++) {
                    const ox = t.x + ((ix + 0.5) / cols - 0.5) * (t.w * 0.82);
                    const oz = t.z + ((iz + 0.5) / rows - 0.5) * (t.d * 0.82);
                    this.scratchPos.set(ox, 0.65, oz);
                    this.scratchQuat.identity();
                    this.scratchScale.set(1.5, 1.35, 1.5);
                    this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
                    bInst.setMatrixAt(bi++, this.scratchMat4);
                }
            }
            bInst.instanceMatrix.needsUpdate = true;
            this.arenaGroup.add(bInst);
            this.disposableArenaObjects.push(bInst);
            this.bushTileMeshes.set(t.id, { mesh: bInst, mat: bMat, wasInside: false });
        }
        // Water tiles batched into 1 InstancedMesh
        if (waterTiles.length > 0) {
            const wMat = new THREE.MeshStandardMaterial({
                color: map.waterColor,
                roughness: 0.15,
                metalness: 0.2,
                transparent: true,
                opacity: 0.82,
                emissive: map.waterColor,
                emissiveIntensity: 0.25,
            });
            const wInst = new THREE.InstancedMesh(this.geoBox, wMat, waterTiles.length);
            for (let i = 0; i < waterTiles.length; i++) {
                const t = waterTiles[i];
                this.scratchPos.set(t.x, 0.06, t.z);
                this.scratchQuat.identity();
                this.scratchScale.set(t.w, 0.14, t.d);
                this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
                wInst.setMatrixAt(i, this.scratchMat4);
            }
            wInst.instanceMatrix.needsUpdate = true;
            this.arenaGroup.add(wInst);
            this.disposableArenaObjects.push(wInst);
        }
        // Damage tiles batched into 1 InstancedMesh
        if (damageTiles.length > 0) {
            const dMat = new THREE.MeshStandardMaterial({
                color: 0xff3b14,
                emissive: 0xff4512,
                emissiveIntensity: 0.9,
                roughness: 0.3,
            });
            const dInst = new THREE.InstancedMesh(this.geoBox, dMat, damageTiles.length);
            for (let i = 0; i < damageTiles.length; i++) {
                const t = damageTiles[i];
                this.scratchPos.set(t.x, 0.05, t.z);
                this.scratchQuat.identity();
                this.scratchScale.set(t.w, 0.12, t.d);
                this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
                dInst.setMatrixAt(i, this.scratchMat4);
            }
            dInst.instanceMatrix.needsUpdate = true;
            this.arenaGroup.add(dInst);
            this.disposableArenaObjects.push(dInst);
        }
        // Speed tiles batched into 1 InstancedMesh
        if (speedTiles.length > 0) {
            const sMat = new THREE.MeshStandardMaterial({
                color: 0x33e0ff,
                emissive: 0x22b8ff,
                emissiveIntensity: 0.65,
                roughness: 0.25,
                transparent: true,
                opacity: 0.85,
            });
            const sInst = new THREE.InstancedMesh(this.geoBox, sMat, speedTiles.length);
            for (let i = 0; i < speedTiles.length; i++) {
                const t = speedTiles[i];
                this.scratchPos.set(t.x, 0.04, t.z);
                this.scratchQuat.identity();
                this.scratchScale.set(t.w, 0.1, t.d);
                this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
                sInst.setMatrixAt(i, this.scratchMat4);
            }
            sInst.instanceMatrix.needsUpdate = true;
            this.arenaGroup.add(sInst);
            this.disposableArenaObjects.push(sInst);
        }
        // Mode-specific arena markings
        if (sim?.modeId === 'legend_ball') {
            const blueGoal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 10.4), new THREE.MeshStandardMaterial({ color: 0x2699ff, transparent: true, opacity: 0.32, emissive: 0x1155aa }));
            blueGoal.position.set(-map.halfWidth + 0.5, 1.2, 0);
            const redGoal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 10.4), new THREE.MeshStandardMaterial({ color: 0xff3b4d, transparent: true, opacity: 0.32, emissive: 0xaa1122 }));
            redGoal.position.set(map.halfWidth - 0.5, 1.2, 0);
            this.arenaGroup.add(blueGoal, redGoal);
            this.disposableArenaObjects.push(blueGoal, redGoal);
        }
        else if (sim?.modeId === 'crystal_hunt') {
            const well = new THREE.Mesh(new THREE.RingGeometry(1.4, 2.3, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xc266ff, side: THREE.DoubleSide, transparent: true, opacity: 0.65 }));
            well.position.y = 0.05;
            this.arenaGroup.add(well);
            this.disposableArenaObjects.push(well);
        }
        if (sim?.modeId === 'last_legend') {
            const zGeo = new THREE.RingGeometry(0.96, 1.04, 48).rotateX(-Math.PI / 2);
            this.zoneRingMesh = new THREE.Mesh(zGeo, new THREE.MeshBasicMaterial({ color: 0xcc33ff, side: THREE.DoubleSide, transparent: true, opacity: 0.78 }));
            this.zoneRingMesh.position.y = 0.15;
            this.arenaGroup.add(this.zoneRingMesh);
            this.disposableArenaObjects.push(this.zoneRingMesh);
        }
    }
    getMouseWorldAim(ndcX, ndcY, playerX, playerZ) {
        this.scratchVec2.set(ndcX, ndcY);
        this.raycaster.setFromCamera(this.scratchVec2, this.camera);
        if (this.raycaster.ray.intersectPlane(this.groundPlane, this.scratchVec3)) {
            const dx = this.scratchVec3.x - playerX;
            const dz = this.scratchVec3.z - playerZ;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.05) {
                return { x: dx / dist, z: dz / dist, dist };
            }
        }
        return { x: 1, z: 0, dist: 6 };
    }
    projectToScreen(wx, wy, wz, out) {
        this.scratchVec3.set(wx, wy, wz);
        this.scratchVec3.project(this.camera);
        const visible = this.scratchVec3.z >= -1 && this.scratchVec3.z <= 1;
        const x = (this.scratchVec3.x * 0.5 + 0.5) * window.innerWidth;
        const y = (-this.scratchVec3.y * 0.5 + 0.5) * window.innerHeight;
        if (out) {
            out.x = x;
            out.y = y;
            out.visible = visible;
            return out;
        }
        return { x, y, visible };
    }
    renderTitleBackground(mapId, dt) {
        if (this.contextLost)
            return;
        if (this.builtMapId !== mapId) {
            this.buildArenaForMap(mapId);
        }
        this.aimGroup.visible = false;
        this.titleAngle += dt * 0.16;
        const r = 22;
        this.camera.position.set(Math.cos(this.titleAngle) * r, 18, Math.sin(this.titleAngle) * r);
        this.camera.lookAt(0, 1.0, 0);
        const t0 = performance.now();
        this.renderer.render(this.scene, this.camera);
        this.lastRenderMs = performance.now() - t0;
    }
    /**
     * Renders the simulation with smooth state interpolation `alpha` in [0, 1].
     */
    renderSim(sim, dt, alpha = 1) {
        if (this.contextLost)
            return;
        const t0 = performance.now();
        const a = Math.max(0, Math.min(1, alpha));
        const player = sim.getPlayer();
        const px = player.prevX + (player.x - player.prevX) * a;
        const pz = player.prevZ + (player.z - player.prevZ) * a;
        const ultraLow = false;
        // 1. Incremental destructible wall visibility & Behemoth temp rock walls (no map rebuild!)
        let destrDirty = false;
        this.scratchActiveSet.clear();
        for (let i = 0; i < sim.tiles.length; i++) {
            const t = sim.tiles[i];
            if (t.isTempWall) {
                if (!t.destroyed) {
                    this.scratchActiveSet.add(t.id);
                    let mesh = this.tempWallMeshes.get(t.id);
                    if (!mesh) {
                        const wallMat = t.tempWallKind === 'black'
                            ? this.matTempBlack
                            : t.tempWallKind === 'yellow'
                                ? this.matTempYellow
                                : t.tempWallKind === 'moai'
                                    ? this.matTempMoai
                                    : this.matTempRock;
                        mesh = new THREE.Mesh(this.geoBox, wallMat);
                        mesh.scale.set(t.w, t.h, t.d);
                        mesh.position.set(t.x, t.h * 0.5, t.z);
                        this.tempWallMeshes.set(t.id, mesh);
                        this.scene.add(mesh);
                    }
                }
                continue;
            }
            if (t.kind === 'destructible' && this.destructibleInst) {
                const entry = this.destructibleIndices.get(t.id);
                if (entry && entry.visible === Boolean(t.destroyed)) {
                    entry.visible = !t.destroyed;
                    if (entry.visible) {
                        this.scratchPos.set(entry.x, entry.h * 0.5, entry.z);
                        this.scratchQuat.identity();
                        this.scratchScale.set(entry.w, entry.h, entry.d);
                        this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
                        this.destructibleInst.setMatrixAt(entry.index, this.scratchMat4);
                    }
                    else {
                        this.destructibleInst.setMatrixAt(entry.index, this.scratchZeroMat4);
                    }
                    destrDirty = true;
                }
            }
            else if (t.kind === 'bush' && !t.destroyed) {
                const entry = this.bushTileMeshes.get(t.id);
                if (entry) {
                    const inside = Math.abs(px - t.x) < t.w * 0.5 + 0.4 && Math.abs(pz - t.z) < t.d * 0.5 + 0.4;
                    if (inside !== entry.wasInside) {
                        entry.wasInside = inside;
                        entry.mat.opacity = inside ? 0.36 : 0.92;
                    }
                }
            }
        }
        if (destrDirty && this.destructibleInst) {
            this.destructibleInst.instanceMatrix.needsUpdate = true;
        }
        for (const [id, mesh] of this.tempWallMeshes) {
            if (!this.scratchActiveSet.has(id)) {
                this.scene.remove(mesh);
                this.tempWallMeshes.delete(id);
            }
        }
        // 2. Shrinking zone ring
        if (this.zoneRingMesh) {
            this.zoneRingMesh.scale.set(sim.zoneRadius, 1, sim.zoneRadius);
        }
        // 3. Smooth fixed-angle top-down camera following interpolated player
        const leadX = player.aimDirX * 1.25;
        const leadZ = player.aimDirZ * 0.95;
        const desiredX = Math.max(-sim.map.halfWidth + 8, Math.min(sim.map.halfWidth - 8, px + leadX));
        const desiredZ = Math.max(-sim.map.halfDepth + 5, Math.min(sim.map.halfDepth - 5, pz + leadZ));
        const smooth = 1 - Math.exp(-7.2 * dt);
        this.camLookTarget.x += (desiredX - this.camLookTarget.x) * smooth;
        this.camLookTarget.z += (desiredZ - this.camLookTarget.z) * smooth;
        let shakeX = 0;
        let shakeZ = 0;
        if (player.damageFlashTimer > 0) {
            const mag = Math.min(0.28, player.damageFlashTimer * 0.65);
            shakeX = Math.sin(sim.elapsed * 58) * mag;
            shakeZ = Math.cos(sim.elapsed * 51) * mag;
        }
        this.camera.position.set(this.camLookTarget.x + shakeX, 22.5, this.camLookTarget.z + 14.5 + shakeZ);
        this.camera.lookAt(this.camLookTarget.x + shakeX * 0.4, 0.5, this.camLookTarget.z + shakeZ * 0.4);
        // Move directional shadow frustum with camera target for crisp shadows
        if (this.sunLight.castShadow) {
            this.sunLight.position.set(this.camLookTarget.x + 14, 30, this.camLookTarget.z + 16);
            this.sunLight.target.position.set(this.camLookTarget.x, 0, this.camLookTarget.z);
            this.sunLight.target.updateMatrixWorld();
        }
        const cullDistSq = 28 * 28; // Cull offscreen animation updates beyond camera view
        // 4. Sync fighters (with interpolation & offscreen animation culling)
        this.scratchActiveSet.clear();
        for (let i = 0; i < sim.fighters.length; i++) {
            const f = sim.fighters[i];
            this.scratchActiveSet.add(f.id);
            let vis = this.fighterVisuals.get(f.id);
            if (!vis || vis.weaponId !== f.weaponId || vis.skin !== f.skin) {
                if (vis)
                    this.disposeFighterVisual(vis);
                vis = this.createFighterVisual(f, player.team, sim.mode.teamCount === 0);
                this.fighterVisuals.set(f.id, vis);
                this.scene.add(vis.root);
            }
            const canSee = sim.canSeeFighter(player, f);
            vis.root.visible = f.alive && canSee;
            if (!vis.root.visible)
                continue;
            const ix = f.prevX + (f.x - f.prevX) * a;
            const iy = f.prevY + (f.y - f.prevY) * a;
            const iz = f.prevZ + (f.z - f.prevZ) * a;
            vis.root.position.set(ix, iy, iz);
            // Skip detailed animation updates if fighter is offscreen
            const dxCam = ix - this.camLookTarget.x;
            const dzCam = iz - this.camLookTarget.z;
            if (dxCam * dxCam + dzCam * dzCam > cullDistSq) {
                vis.root.visible = false;
                continue;
            }
            vis.bodyGroup.rotation.y = lerpAngle(f.prevFacing, f.facing, a);
            if (!ultraLow) {
                const runBob = f.animState === 'run' ? Math.abs(Math.sin(sim.elapsed * 12)) * 0.16 : 0;
                vis.bodyGroup.position.y = runBob;
                if (f.animState === 'attack' || f.animState === 'super') {
                    const t = Math.max(0, f.animTimer / 0.25);
                    vis.weaponPivot.rotation.y = -0.9 + (1 - t) * 2.1;
                    vis.weaponPivot.rotation.x = 0.55;
                }
                else {
                    vis.weaponPivot.rotation.y = Math.sin(sim.elapsed * 3) * 0.12;
                    vis.weaponPivot.rotation.x = 0.35;
                }
            }
            else {
                vis.bodyGroup.position.y = 0;
            }
            const released = f.releaseTimer > 0;
            vis.releaseGroup.visible = released;
            if (released) {
                if (!ultraLow)
                    vis.releaseGroup.rotation.y = sim.elapsed * 2.4;
                const pulse = ultraLow ? 1.2 : 1.25 * (1.0 + Math.sin(sim.elapsed * 9) * 0.08);
                vis.weaponPivot.scale.setScalar(pulse);
            }
            else {
                vis.weaponPivot.scale.setScalar(1.0);
            }
            // Hide team ring while MOAI is disguised as a stone statue from enemy view
            vis.teamRing.visible = !(f.moaiStatueTimer > 0 && !sim.isSameTeam(player, f));
            // Only touch material uniforms when status visual mode actually changes (0..6)
            const fxMode = f.petrifyTimer > 0
                ? 1
                : f.moaiStatueTimer > 0
                    ? 6
                    : f.fearTimer > 0
                        ? 5
                        : f.disguiseTimer > 0
                            ? 2
                            : f.hitFlash > 0
                                ? 3
                                : released
                                    ? 4
                                    : 0;
            if (fxMode !== vis.lastFxMode) {
                vis.lastFxMode = fxMode;
                const accent = WEAPONS[f.weaponId].accentHex;
                for (let mi = 0; mi < vis.bodyMaterials.length; mi++) {
                    const m = vis.bodyMaterials[mi];
                    if (fxMode === 1) {
                        m.emissive.setHex(0x3a6648);
                        m.emissiveIntensity = 0.6;
                        m.opacity = 1.0;
                    }
                    else if (fxMode === 6) {
                        m.emissive.setHex(0x64748b);
                        m.emissiveIntensity = 0.35;
                        m.opacity = 1.0;
                    }
                    else if (fxMode === 5) {
                        m.emissive.setHex(0x9333ea);
                        m.emissiveIntensity = 0.72;
                        m.opacity = 1.0;
                    }
                    else if (fxMode === 2) {
                        m.emissive.setHex(0x38bdf8);
                        m.emissiveIntensity = 0.45;
                        m.transparent = true;
                        m.opacity = 0.42;
                    }
                    else if (fxMode === 3) {
                        m.emissive.setHex(0xffffff);
                        m.emissiveIntensity = 0.85;
                        m.opacity = 1.0;
                    }
                    else if (fxMode === 4) {
                        m.emissive.setHex(accent);
                        m.emissiveIntensity = 0.35;
                        m.opacity = 1.0;
                    }
                    else {
                        m.opacity = 1.0;
                        m.emissiveIntensity =
                            m.name.includes('Glow') || m.name.includes('Flame') || m.name.includes('Bolt') ? 2.2 : 0.0;
                    }
                }
            }
        }
        for (const [id, v] of this.fighterVisuals) {
            if (!this.scratchActiveSet.has(id)) {
                this.disposeFighterVisual(v);
                this.fighterVisuals.delete(id);
            }
        }
        // 5. Instanced Clones (1 draw call!)
        let cloneCount = 0;
        for (let i = 0; i < sim.clones.length && cloneCount < MAX_CLONES; i++) {
            const cl = sim.clones[i];
            const cx = cl.prevX + (cl.x - cl.prevX) * a;
            const cz = cl.prevZ + (cl.z - cl.prevZ) * a;
            this.scratchPos.set(cx, cl.kind === 'broadcast_tower' ? 1.85 : cl.kind === 'maze_door' ? 1.15 : 0.9, cz);
            this.scratchEuler.set(0, cl.facing, 0);
            this.scratchQuat.setFromEuler(this.scratchEuler);
            if (cl.kind === 'broadcast_tower') {
                this.scratchScale.set(0.95, 2.35, 0.95);
            }
            else if (cl.kind === 'false_speaker') {
                this.scratchScale.set(0.8, 1.15, 0.8);
            }
            else if (cl.kind === 'maze_door') {
                this.scratchScale.set(1.15, 1.45, 0.35);
            }
            else if (cl.kind === 'maze_entity') {
                this.scratchScale.set(0.75, 1.25, 0.75);
            }
            else if (cl.kind === 'white_phantom') {
                this.scratchScale.set(0.95, 1.15, 0.95);
            }
            else {
                const sc = cl.kind === 'spider' ? 0.65 : cl.kind === 'hydra_head' ? 0.85 : 1.0;
                this.scratchScale.set(sc, sc, sc);
            }
            this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
            this.cloneInst.setMatrixAt(cloneCount, this.scratchMat4);
            this.scratchColor.setHex(cl.color);
            this.cloneInst.setColorAt(cloneCount, this.scratchColor);
            cloneCount++;
        }
        this.cloneInst.count = cloneCount;
        if (cloneCount > 0) {
            this.cloneInst.instanceMatrix.needsUpdate = true;
            if (this.cloneInst.instanceColor)
                this.cloneInst.instanceColor.needsUpdate = true;
        }
        // 6. Instanced Projectiles (2 draw calls max: orbs + beams!)
        let orbCount = 0;
        let beamCount = 0;
        for (let i = 0; i < sim.projectiles.length; i++) {
            const p = sim.projectiles[i];
            const ix = p.prevX + (p.x - p.prevX) * a;
            const iy = p.prevY + (p.y - p.prevY) * a;
            const iz = p.prevZ + (p.z - p.prevZ) * a;
            this.scratchPos.set(ix, iy, iz);
            // DEAD FREQUENCY fake decoy shots flicker visually so players can spot them by noise!
            const fakeFlicker = p.isFake ? (Math.sin(sim.elapsed * 45 + i * 3) > 0 ? 0.65 : 1.15) : 1.0;
            this.scratchColor.setHex(p.isFake && fakeFlicker < 1 ? 0x64748b : p.color);
            if (p.kind === 'beam') {
                if (beamCount >= MAX_PROJ_BEAMS)
                    continue;
                this.scratchEuler.set(0, Math.atan2(p.vx, p.vz), 0);
                this.scratchQuat.setFromEuler(this.scratchEuler);
                this.scratchScale.set(p.scale, 1.0, p.scale);
                this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
                this.projBeamInst.setMatrixAt(beamCount, this.scratchMat4);
                this.projBeamInst.setColorAt(beamCount, this.scratchColor);
                beamCount++;
            }
            else {
                if (orbCount >= MAX_PROJ_ORBS)
                    continue;
                this.scratchQuat.identity();
                this.scratchScale.setScalar(p.scale * fakeFlicker);
                this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
                this.projOrbInst.setMatrixAt(orbCount, this.scratchMat4);
                this.projOrbInst.setColorAt(orbCount, this.scratchColor);
                orbCount++;
            }
        }
        this.projOrbInst.count = orbCount;
        if (orbCount > 0) {
            this.projOrbInst.instanceMatrix.needsUpdate = true;
            if (this.projOrbInst.instanceColor)
                this.projOrbInst.instanceColor.needsUpdate = true;
        }
        this.projBeamInst.count = beamCount;
        if (beamCount > 0) {
            this.projBeamInst.instanceMatrix.needsUpdate = true;
            if (this.projBeamInst.instanceColor)
                this.projBeamInst.instanceColor.needsUpdate = true;
        }
        // 7. Instanced Ground Zones (1 draw call — ALWAYS visible even on ULTRA LOW for enemy attack warnings!)
        let zoneCount = 0;
        for (let i = 0; i < sim.zones.length && zoneCount < MAX_ZONES; i++) {
            const z = sim.zones[i];
            const isWarn = z.kind === 'lava_warning' ||
                z.kind === 'prophecy_warn' ||
                z.kind === 'terror_warn' ||
                z.kind === 'meteor_warn';
            const pulse = isWarn ? 0.86 + Math.sin(sim.elapsed * 20) * 0.14 : 1.0;
            const rad = z.radius * pulse;
            this.scratchPos.set(z.x, 0.09, z.z);
            this.scratchQuat.identity();
            this.scratchScale.set(rad, 1, rad);
            this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
            this.zoneInst.setMatrixAt(zoneCount, this.scratchMat4);
            this.scratchColor.setHex(z.color);
            this.zoneInst.setColorAt(zoneCount, this.scratchColor);
            zoneCount++;
        }
        this.zoneInst.count = zoneCount;
        if (zoneCount > 0) {
            this.zoneInst.instanceMatrix.needsUpdate = true;
            if (this.zoneInst.instanceColor)
                this.zoneInst.instanceColor.needsUpdate = true;
        }
        // 8. Instanced VFX Bursts (1 draw call — reduced count cap on ULTRA LOW)
        let vfxCount = 0;
        const vfxCap = ultraLow ? 24 : this.activeQuality === 'low' ? 48 : MAX_VFX_RINGS;
        for (let i = 0; i < sim.vfx.length && vfxCount < vfxCap; i++) {
            const fx = sim.vfx[i];
            const prog = 1 - fx.life / fx.maxLife;
            const sc = 0.4 + prog * fx.radius;
            this.scratchPos.set(fx.x, fx.y, fx.z);
            this.scratchQuat.identity();
            this.scratchScale.set(sc, 1, sc);
            this.scratchMat4.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
            this.vfxRingInst.setMatrixAt(vfxCount, this.scratchMat4);
            this.scratchColor.setHex(fx.color);
            this.vfxRingInst.setColorAt(vfxCount, this.scratchColor);
            vfxCount++;
        }
        this.vfxRingInst.count = vfxCount;
        if (vfxCount > 0) {
            this.vfxRingInst.instanceMatrix.needsUpdate = true;
            if (this.vfxRingInst.instanceColor)
                this.vfxRingInst.instanceColor.needsUpdate = true;
        }
        // 9. Pickups
        this.scratchActiveSet.clear();
        for (let i = 0; i < sim.pickups.length; i++) {
            const p = sim.pickups[i];
            this.scratchActiveSet.add(p.id);
            let obj = this.pickupMeshes.get(p.id);
            if (!obj) {
                const cached = this.glbCache.get('assets/models/prop_crystal.glb');
                if (cached) {
                    obj = cached.clone();
                    if (p.kind === 'power_shard') {
                        obj.traverse((c) => {
                            const m = c.material;
                            if (m) {
                                const cl = m.clone();
                                cl.color.setHex(0x4dff88);
                                cl.emissive.setHex(0x22ee66);
                                c.material = cl;
                            }
                        });
                    }
                }
                else {
                    obj = new THREE.Mesh(this.geoBox, new THREE.MeshStandardMaterial({ color: p.kind === 'crystal' ? 0xc266ff : 0x4dff88 }));
                }
                this.pickupMeshes.set(p.id, obj);
                this.scene.add(obj);
            }
            obj.position.set(p.x, ultraLow ? 0.25 : 0.18 + Math.sin(p.bobPhase) * 0.18, p.z);
            if (!ultraLow)
                obj.rotation.y = p.bobPhase * 0.7;
        }
        for (const [id, m] of this.pickupMeshes) {
            if (!this.scratchActiveSet.has(id)) {
                this.scene.remove(m);
                this.pickupMeshes.delete(id);
            }
        }
        // 10. Team Cores (SOUL BREAK)
        for (let i = 0; i < sim.cores.length; i++) {
            const core = sim.cores[i];
            let obj = this.coreMeshes.get(core.team);
            if (!obj) {
                const cached = this.glbCache.get('assets/models/prop_core.glb');
                obj = cached ? cached.clone() : new THREE.Mesh(this.geoBox, new THREE.MeshStandardMaterial({ color: 0x33ccff }));
                const tint = core.team === player.team ? 0x2699ff : 0xff3b4d;
                obj.traverse((c) => {
                    const m = c.material;
                    if (m && m.name === 'CoreCrystal') {
                        const cl = m.clone();
                        cl.color.setHex(tint);
                        cl.emissive.setHex(tint);
                        c.material = cl;
                    }
                });
                this.coreMeshes.set(core.team, obj);
                this.scene.add(obj);
            }
            obj.visible = core.hp > 0;
            obj.position.set(core.x, 0, core.z);
            if (!ultraLow)
                obj.rotation.y = sim.elapsed * 0.8;
        }
        // 11. Legend Ball (interpolated)
        if (sim.ball) {
            if (!this.ballMesh) {
                const cached = this.glbCache.get('assets/models/prop_ball.glb');
                this.ballMesh = cached ? cached.clone() : new THREE.Mesh(this.geoSphere, new THREE.MeshStandardMaterial({ color: 0xffcc22 }));
                this.scene.add(this.ballMesh);
            }
            const bx = sim.ball.prevX + (sim.ball.x - sim.ball.prevX) * a;
            const bz = sim.ball.prevZ + (sim.ball.z - sim.ball.prevZ) * a;
            this.ballMesh.position.set(bx, 0.08, bz);
            if (!ultraLow)
                this.ballMesh.rotation.y += dt * 4;
        }
        // 12. Predictive Aim Telegraph (reusing cached geometries + wall occlusion clipping)
        this.updateAimTelegraph(sim, player, px, pz);
        this.renderer.render(this.scene, this.camera);
        this.lastRenderMs = performance.now() - t0;
    }
    getCachedConeGeo(halfAngle) {
        const key = Math.round(halfAngle * 100);
        let entry = this.coneGeoCache.get(key);
        if (!entry) {
            const segs = 24;
            const positions = [0, 0, 0];
            const indices = [];
            for (let i = 0; i <= segs; i++) {
                const ang = -halfAngle + (i / segs) * (halfAngle * 2);
                positions.push(Math.sin(ang), 0, Math.cos(ang));
            }
            for (let i = 1; i <= segs; i++) {
                indices.push(0, i, i + 1);
            }
            const sector = new THREE.BufferGeometry();
            sector.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            sector.setIndex(indices);
            const pts = [new THREE.Vector3(0, 0.01, 0)];
            for (let i = 0; i <= segs; i++) {
                const ang = -halfAngle + (i / segs) * (halfAngle * 2);
                pts.push(new THREE.Vector3(Math.sin(ang), 0.01, Math.cos(ang)));
            }
            pts.push(new THREE.Vector3(0, 0.01, 0));
            const rim = new THREE.BufferGeometry().setFromPoints(pts);
            entry = { sector, rim };
            this.coneGeoCache.set(key, entry);
        }
        return entry;
    }
    updateRibbon(halfWidth) {
        const pos = this.aimRibbonMesh.geometry.getAttribute('position');
        const n = this.ribbonPts.length;
        for (let i = 0; i < n; i++) {
            const cur = this.ribbonPts[i];
            const next = this.ribbonPts[Math.min(n - 1, i + 1)];
            const prev = this.ribbonPts[Math.max(0, i - 1)];
            const tx = next.x - prev.x;
            const tz = next.z - prev.z;
            const len = Math.max(0.001, Math.hypot(tx, tz));
            const px = (-tz / len) * halfWidth;
            const pz = (tx / len) * halfWidth;
            pos.setXYZ(i * 2, cur.x + px, cur.y, cur.z + pz);
            pos.setXYZ(i * 2 + 1, cur.x - px, cur.y, cur.z - pz);
        }
        pos.needsUpdate = true;
    }
    updateAimTelegraph(sim, player, px, pz) {
        if (!player.alive || player.aimingKind === 'none') {
            this.aimGroup.visible = false;
            return;
        }
        const isSuper = player.aimingKind === 'super';
        const isRelease = player.releaseTimer > 0;
        const effWeaponId = !isSuper && player.weaponId === 'tanuki' && player.copiedWeaponId && player.copiedWeaponId !== 'tanuki'
            ? player.copiedWeaponId
            : player.weaponId;
        const w = WEAPONS[effWeaponId];
        const ownW = WEAPONS[player.weaponId];
        const shape = !isSuper && isRelease && effWeaponId === 'leviathan'
            ? 'self_circle'
            : !isSuper && effWeaponId === 'nue' && player.formState === 1
                ? 'cone'
                : isSuper
                    ? ownW.superAimShape
                    : w.normalAimShape;
        const rawRange = isSuper
            ? ownW.superRange
            : effWeaponId === 'nue' && player.formState === 1
                ? 4.8 + (isRelease ? 0.8 : 0)
                : getEffectiveNormalRange(effWeaponId, isRelease);
        const color = isRelease ? ownW.accentHex : isSuper ? 0xffdd33 : 0xffffff;
        const ang = Math.atan2(player.aimDirX, player.aimDirZ);
        this.aimGroup.visible = true;
        this.aimGroup.position.set(px, 0, pz);
        this.aimLineMesh.visible = false;
        this.aimConeMesh.visible = false;
        this.aimCircleMesh.visible = false;
        this.aimArcLine.visible = false;
        this.aimXMark.visible = false;
        this.aimRibbonMesh.visible = false;
        const setCircleColor = (c) => {
            this.aimCircleMesh.material.color.setHex(c);
            this.aimCircleFill.material.color.setHex(c);
        };
        if (shape === 'line') {
            const breaksWalls = isSuper && ownW.superBreaksWalls;
            const clippedRange = breaksWalls ? rawRange : sim.raycastWallDist(px, pz, player.aimDirX, player.aimDirZ, rawRange);
            this.aimLineMesh.visible = true;
            this.aimLineMesh.rotation.y = ang;
            const width = isSuper ? ownW.superRadius * 1.4 : Math.max(0.75, w.normalWidth);
            this.aimLineMesh.scale.set(width, 1, clippedRange);
            this.aimLineMesh.material.color.setHex(color);
            this.aimLineEdge.material.color.setHex(color);
        }
        else if (shape === 'cone') {
            const halfAngle = isSuper
                ? 0.55
                : effWeaponId === 'nue' && player.formState === 1
                    ? 0.8
                    : effWeaponId === 'dead_frequency' && player.dangerSignalReady
                        ? 1.047
                        : getEffectiveNormalHalfAngle(effWeaponId, isRelease);
            const coneKey = Math.round(halfAngle * 100);
            if (coneKey !== this.lastConeKey) {
                this.lastConeKey = coneKey;
                const cached = this.getCachedConeGeo(halfAngle);
                this.aimConeMesh.geometry = cached.sector;
                this.aimConeRim.geometry = cached.rim;
            }
            this.aimConeMesh.visible = true;
            this.aimConeMesh.rotation.y = ang;
            this.aimConeMesh.scale.set(rawRange, 1, rawRange);
            this.aimConeMesh.material.color.setHex(color);
            this.aimConeRim.material.color.setHex(color);
        }
        else if (shape === 'self_circle') {
            this.aimCircleMesh.visible = true;
            this.aimCircleMesh.position.set(0, 0.1, 0);
            this.aimCircleMesh.scale.setScalar(rawRange);
            setCircleColor(color);
        }
        else if (shape === 'dash') {
            const breaksWalls = isSuper && ownW.superBreaksWalls;
            const clippedRange = breaksWalls ? rawRange : sim.raycastWallDist(px, pz, player.aimDirX, player.aimDirZ, rawRange);
            this.aimLineMesh.visible = true;
            this.aimLineMesh.rotation.y = ang;
            this.aimLineMesh.scale.set(1.35, 1, clippedRange);
            this.aimLineMesh.material.color.setHex(color);
            this.aimLineEdge.material.color.setHex(color);
            this.aimCircleMesh.visible = true;
            this.aimCircleMesh.position.set(player.aimDirX * clippedRange, 0.1, player.aimDirZ * clippedRange);
            this.aimCircleMesh.scale.setScalar(ownW.superRadius);
            setCircleColor(color);
        }
        else if (shape === 'parabola' || shape === 'parabola_point' || shape === 'circle' || shape === 'ring_surround') {
            const dist = Math.min(rawRange, Math.max(2.0, player.aimDist));
            const tx = player.aimDirX * dist;
            const tz = player.aimDirZ * dist;
            if (shape === 'parabola_point') {
                this.aimXMark.visible = true;
                this.aimXMark.position.set(tx, 0.11, tz);
                const firstMat = this.aimXMark.children[0].material;
                firstMat.color.setHex(color);
            }
            else {
                this.aimCircleMesh.visible = true;
                this.aimCircleMesh.position.set(tx, 0.1, tz);
                let rad = isSuper ? ownW.superRadius : Math.max(1.8, w.normalWidth);
                if (effWeaponId === 'clock_1999') {
                    const effMonth = isRelease ? 7 : player.prophecyMonth;
                    rad = isSuper
                        ? (effMonth >= 7 ? 4.5 : 3.0) * TILE_UNIT
                        : (1.8 + Math.max(0, effMonth - 1) * 0.15) * TILE_UNIT;
                }
                else if (effWeaponId === 'dead_frequency' && isSuper && isRelease) {
                    rad = 6.5 * TILE_UNIT;
                }
                this.aimCircleMesh.scale.setScalar(rad);
                setCircleColor(color);
            }
            if (shape === 'parabola' || shape === 'parabola_point') {
                const posAttr = this.aimArcLine.geometry.getAttribute('position');
                for (let i = 0; i <= 24; i++) {
                    const t = i / 24;
                    const arcY = 0.35 + Math.sin(t * Math.PI) * 4.4;
                    const x = tx * t;
                    const z = tz * t;
                    this.ribbonPts[i].set(x, arcY, z);
                    posAttr.setXYZ(i, x, arcY, z);
                }
                posAttr.needsUpdate = true;
                this.aimArcLine.visible = true;
                this.aimArcLine.material.color.setHex(color);
                this.aimRibbonMesh.visible = true;
                this.aimRibbonMesh.material.color.setHex(color);
                this.updateRibbon(0.32);
            }
        }
        else if (shape === 'curve') {
            const perpX = -player.aimDirZ;
            const perpZ = player.aimDirX;
            const curveAmp = rawRange * 0.28;
            const posAttr = this.aimArcLine.geometry.getAttribute('position');
            for (let i = 0; i <= 24; i++) {
                const t = i / 24;
                const bend = Math.sin(t * Math.PI) * curveAmp;
                const x = player.aimDirX * (rawRange * t) + perpX * bend;
                const z = player.aimDirZ * (rawRange * t) + perpZ * bend;
                this.ribbonPts[i].set(x, 0.12, z);
                posAttr.setXYZ(i, x, 0.12, z);
            }
            posAttr.needsUpdate = true;
            this.aimArcLine.visible = true;
            this.aimArcLine.material.color.setHex(color);
            this.aimRibbonMesh.visible = true;
            this.aimRibbonMesh.material.color.setHex(color);
            this.updateRibbon(0.38);
        }
    }
    createFighterVisual(f, localTeam = 0, solo = false) {
        const w = WEAPONS[f.weaponId];
        const root = new THREE.Group();
        const bodyGroup = new THREE.Group();
        const weaponPivot = new THREE.Group();
        const releaseGroup = new THREE.Group();
        const bodyMaterials = [];
        // Shared ground team ring & lightweight blob shadow disc
        const ringMat = f.isPlayer ? this.matTeamSelf : !solo && f.team === localTeam ? this.matTeamAlly : this.matTeamEnemy;
        const teamRing = new THREE.Mesh(this.geoTeamRing, ringMat);
        teamRing.position.y = 0.04;
        root.add(teamRing);
        const shadowDisc = new THREE.Mesh(this.geoCircle, this.matShadow);
        shadowDisc.scale.setScalar(0.68);
        shadowDisc.position.y = 0.02;
        root.add(shadowDisc);
        // Stylized deformed fighter GLB
        const fighterSrc = this.glbCache.get('assets/models/fighter.glb');
        if (fighterSrc) {
            const clone = fighterSrc.clone();
            clone.traverse((c) => {
                if (c.isMesh) {
                    const m = c.material;
                    if (m) {
                        const mat = m.clone();
                        if (mat.name === 'CapeAccent')
                            mat.color.setHex(w.accentHex);
                        if (mat.name === 'GlowEyes') {
                            mat.color.setHex(w.glowHex);
                            mat.emissive.setHex(w.glowHex);
                        }
                        if (f.skin === 'silver' && mat.name === 'ArmorBase')
                            mat.color.setHex(0xd6e2f0);
                        if (f.skin === 'gold' && mat.name === 'ArmorBase')
                            mat.color.setHex(0xf2c64b);
                        if (f.skin === 'awakened' && mat.name === 'ArmorBase') {
                            mat.color.setHex(0x1f1930);
                            mat.emissive.setHex(w.accentHex);
                            mat.emissiveIntensity = 0.45;
                        }
                        c.material = mat;
                        bodyMaterials.push(mat);
                    }
                }
            });
            bodyGroup.add(clone);
        }
        else {
            const mat = new THREE.MeshStandardMaterial({ color: w.accentHex });
            bodyMaterials.push(mat);
            const fallback = new THREE.Mesh(this.geoCapsule, mat);
            fallback.position.y = 0.95;
            bodyGroup.add(fallback);
        }
        // Attach dedicated Mythic Weapon GLB (or instant fallback while loading)
        const weaponSrc = w.modelFile ? this.glbCache.get(w.modelFile) : undefined;
        if (weaponSrc) {
            const wClone = weaponSrc.clone();
            wClone.scale.setScalar(1.18);
            weaponPivot.add(wClone);
        }
        else {
            weaponPivot.add(this.buildProceduralWeaponMesh(f.weaponId, w.accentHex, w.glowHex));
            this.ensureWeaponModelLoaded(f.weaponId);
        }
        weaponPivot.position.set(0.68, 0.85, 0.22);
        bodyGroup.add(weaponPivot);
        // Mythic Release aura & spectral wings
        const auraRing = new THREE.Mesh(this.geoAuraRing, new THREE.MeshBasicMaterial({ color: w.glowHex, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false }));
        auraRing.position.y = 0.14;
        releaseGroup.add(auraRing);
        const wingMat = new THREE.MeshStandardMaterial({
            color: w.glowHex,
            emissive: w.accentHex,
            emissiveIntensity: 2.2,
            transparent: true,
            opacity: 0.78,
        });
        for (let i = -1; i <= 1; i += 2) {
            const wing = new THREE.Mesh(this.geoWingCone, wingMat);
            wing.position.set(i * 0.95, 1.45, -0.45);
            wing.rotation.z = -i * 0.75;
            wing.rotation.x = -0.35;
            releaseGroup.add(wing);
        }
        releaseGroup.visible = false;
        bodyGroup.add(releaseGroup);
        root.add(bodyGroup);
        return {
            root,
            bodyGroup,
            weaponPivot,
            releaseGroup,
            shadowDisc,
            teamRing,
            bodyMaterials,
            weaponId: f.weaponId,
            skin: f.skin,
            lastFxMode: -1,
        };
    }
    buildProceduralWeaponMesh(_id, accentHex, glowHex) {
        const g = new THREE.Group();
        const metalMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35, metalness: 0.65 });
        const glowMat = new THREE.MeshStandardMaterial({
            color: glowHex,
            emissive: glowHex,
            emissiveIntensity: 1.6,
            roughness: 0.25,
        });
        const blade = new THREE.Mesh(this.geoBox, metalMat);
        blade.scale.set(0.22, 1.35, 0.12);
        blade.position.y = 1.0;
        const core = new THREE.Mesh(this.geoSphere, glowMat);
        core.scale.setScalar(0.32);
        core.position.y = 1.2;
        g.add(blade, core);
        return g;
    }
}
