import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { getEffectiveNormalHalfAngle, getEffectiveNormalRange, WEAPON_LIST, WEAPONS } from '../data/weapons.js';
import { MAPS } from '../data/maps.js';
export class SceneRenderer {
    renderer;
    scene;
    camera;
    loader = new GLTFLoader();
    texLoader = new THREE.TextureLoader();
    glbCache = new Map();
    floorTexCache = new Map();
    arenaGroup = new THREE.Group();
    tileMeshes = new Map();
    fighterVisuals = new Map();
    projMeshes = new Map();
    zoneMeshes = new Map();
    cloneMeshes = new Map();
    pickupMeshes = new Map();
    coreMeshes = new Map();
    ballMesh = null;
    vfxMeshes = new Map();
    zoneRingMesh = null;
    // Aim telegraph meshes
    aimGroup = new THREE.Group();
    aimLineMesh;
    aimConeMesh;
    aimCircleMesh;
    aimArcLine;
    aimXMark;
    aimRibbonMesh;
    lastConeHalfAngle = 0.78;
    // Lights
    hemiLight;
    sunLight;
    // Camera tracking (fixed angled top-down, no manual rotation!)
    camLookTarget = new THREE.Vector3(0, 0, 0);
    raycaster = new THREE.Raycaster();
    groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    quality = 'high';
    builtMapId = null;
    titleAngle = 0;
    // Reusable geometries
    geoSphere = new THREE.SphereGeometry(0.5, 12, 10);
    geoRing = new THREE.RingGeometry(0.75, 1.0, 28);
    geoCircle = new THREE.CircleGeometry(1.0, 28);
    geoBox = new THREE.BoxGeometry(1, 1, 1);
    constructor(canvas) {
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.12;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFShadowMap;
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x2b364d);
        this.scene.fog = new THREE.FogExp2(0x2b364d, 0.011);
        this.camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.5, 140);
        this.camera.position.set(0, 23, 15.5);
        this.camera.lookAt(0, 0, 0);
        this.hemiLight = new THREE.HemisphereLight(0xfff2dc, 0x2a3242, 1.65);
        this.scene.add(this.hemiLight);
        this.sunLight = new THREE.DirectionalLight(0xffe8c2, 2.4);
        this.sunLight.position.set(16, 32, 18);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(1024, 1024);
        this.sunLight.shadow.camera.near = 4;
        this.sunLight.shadow.camera.far = 90;
        const d = 30;
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
        this.sunLight.shadow.bias = -0.0005;
        this.scene.add(this.sunLight);
        this.scene.add(this.arenaGroup);
        // Setup predictive aim telegraph meshes (reference-grade clarity, matched 1:1 to hitboxes)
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
        // 1. Line band + crisp edge outline
        const lineGeo = new THREE.PlaneGeometry(1, 1);
        lineGeo.rotateX(-Math.PI / 2);
        lineGeo.translate(0, 0.08, 0.5);
        this.aimLineMesh = new THREE.Mesh(lineGeo, aimMat.clone());
        const lineEdges = new THREE.LineSegments(new THREE.EdgesGeometry(lineGeo), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
        lineEdges.name = 'aimEdge';
        this.aimLineMesh.add(lineEdges);
        // 2. Cone sector (built dynamically to match exact halfAngle along +Z, with bright rim)
        const coneGeo = this.buildConeSectorGeo(0.78);
        this.aimConeMesh = new THREE.Mesh(coneGeo, aimMat.clone());
        this.aimConeMesh.position.y = 0.08;
        const coneRim = new THREE.Line(this.buildConeRimGeo(0.78), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
        coneRim.name = 'aimConeRim';
        this.aimConeMesh.add(coneRim);
        // 3. Soft glowing ring circle (for self_circle, parabola AoE landing, and ring_surround)
        const circGroup = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.0, 36).rotateX(-Math.PI / 2), aimRimMat.clone());
        const circFill = new THREE.Mesh(new THREE.CircleGeometry(0.86, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.16,
            side: THREE.DoubleSide,
            depthWrite: false,
        }));
        circFill.name = 'aimCircleFill';
        circGroup.add(circFill);
        this.aimCircleMesh = circGroup;
        this.aimCircleMesh.position.y = 0.1;
        // 4. Parabolic / curved ribbon mesh (stored on aimArcLine + ribbon mesh)
        const arcGeo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 25 }, () => new THREE.Vector3()));
        this.aimArcLine = new THREE.Line(arcGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
        // 5. Landing X mark for single-point parabolic throws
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
        // 6. Arched translucent ribbon for parabola / curve trajectories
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
        });
        this.resize();
        this.preloadAssets();
    }
    preloadAssets() {
        const files = [
            'assets/models/fighter.glb',
            'assets/models/prop_crystal.glb',
            'assets/models/prop_core.glb',
            'assets/models/prop_ball.glb',
            'assets/models/prop_crate.glb',
            ...WEAPON_LIST.map((id) => WEAPONS[id].modelFile).filter((f) => Boolean(f)),
        ];
        for (const f of files) {
            this.loader.load(f, (gltf) => {
                gltf.scene.traverse((obj) => {
                    if (obj.isMesh) {
                        obj.castShadow = true;
                        obj.receiveShadow = true;
                    }
                });
                this.glbCache.set(f, gltf.scene);
            }, undefined, () => { });
        }
        for (const mapId of Object.keys(MAPS)) {
            const tex = this.texLoader.load(MAPS[mapId].floorTexture);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(9, 7);
            this.floorTexCache.set(mapId, tex);
        }
    }
    setQuality(q) {
        this.quality = q;
        const maxPr = q === 'high' ? 2 : q === 'medium' ? 1.5 : 1;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPr));
        this.renderer.shadowMap.enabled = q !== 'low';
        this.sunLight.castShadow = q !== 'low';
    }
    resize() {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);
    }
    buildArenaForMap(mapId, sim) {
        const map = MAPS[mapId];
        this.builtMapId = mapId;
        // Clear previous arena
        while (this.arenaGroup.children.length > 0) {
            this.arenaGroup.remove(this.arenaGroup.children[0]);
        }
        this.tileMeshes.clear();
        this.clearDynamicEntities();
        this.scene.background = new THREE.Color(map.skyColor);
        this.scene.fog = new THREE.FogExp2(map.fogColor, 0.0095);
        this.hemiLight.color.setHex(map.ambientColor);
        this.sunLight.color.setHex(map.sunColor);
        // Textured arena floor
        const floorTex = this.floorTexCache.get(mapId);
        const floorMat = new THREE.MeshStandardMaterial({
            map: floorTex ?? null,
            color: floorTex ? 0xffffff : 0x55606e,
            roughness: 0.78,
            metalness: 0.08,
        });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(map.halfWidth * 2, map.halfDepth * 2), floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.arenaGroup.add(floor);
        // Outer perimeter border walls
        const borderMat = new THREE.MeshStandardMaterial({
            color: map.wallColor,
            roughness: 0.55,
            metalness: 0.25,
        });
        const bw = map.halfWidth * 2 + 2;
        const bd = map.halfDepth * 2 + 2;
        const borders = [
            [0, -map.halfDepth - 0.6, bw, 1.2],
            [0, map.halfDepth + 0.6, bw, 1.2],
            [-map.halfWidth - 0.6, 0, 1.2, bd],
            [map.halfWidth + 0.6, 0, 1.2, bd],
        ];
        for (const [bx, bz, w, d] of borders) {
            const m = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, d), borderMat);
            m.position.set(bx, 1.1, bz);
            m.receiveShadow = true;
            m.castShadow = true;
            this.arenaGroup.add(m);
        }
        // Mode-specific arena markings (e.g. Legend Ball goal nets, Crystal Hunt center well)
        if (sim?.modeId === 'legend_ball') {
            const blueGoal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 10.4), new THREE.MeshStandardMaterial({ color: 0x2699ff, transparent: true, opacity: 0.32, emissive: 0x1155aa }));
            blueGoal.position.set(-map.halfWidth + 0.5, 1.2, 0);
            const redGoal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 10.4), new THREE.MeshStandardMaterial({ color: 0xff3b4d, transparent: true, opacity: 0.32, emissive: 0xaa1122 }));
            redGoal.position.set(map.halfWidth - 0.5, 1.2, 0);
            this.arenaGroup.add(blueGoal, redGoal);
        }
        else if (sim?.modeId === 'crystal_hunt') {
            const well = new THREE.Mesh(new THREE.RingGeometry(1.4, 2.3, 24), new THREE.MeshBasicMaterial({ color: 0xc266ff, side: THREE.DoubleSide, transparent: true, opacity: 0.65 }));
            well.rotation.x = -Math.PI / 2;
            well.position.y = 0.05;
            this.arenaGroup.add(well);
        }
        // Build tiles
        const tileList = sim ? sim.tiles : map.tiles.map((t, i) => ({ ...t, id: `preview_${i}`, destroyed: false }));
        for (const t of tileList) {
            let obj;
            if (t.kind === 'wall') {
                const g = new THREE.Group();
                const body = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), new THREE.MeshStandardMaterial({ color: map.wallColor, roughness: 0.5, metalness: 0.25 }));
                body.position.y = t.h / 2;
                body.castShadow = true;
                body.receiveShadow = true;
                const cap = new THREE.Mesh(new THREE.BoxGeometry(t.w + 0.16, 0.24, t.d + 0.16), new THREE.MeshStandardMaterial({ color: 0xd4b56a, roughness: 0.35, metalness: 0.65 }));
                cap.position.y = t.h + 0.12;
                g.add(body, cap);
                g.position.set(t.x, 0, t.z);
                obj = g;
            }
            else if (t.kind === 'destructible') {
                const cached = this.glbCache.get('assets/models/prop_crate.glb');
                if (cached) {
                    obj = cached.clone();
                    obj.scale.set(t.w / 1.44, t.h / 1.48, t.d / 1.44);
                }
                else {
                    obj = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), new THREE.MeshStandardMaterial({ color: 0x8c6d46, roughness: 0.6 }));
                    obj.position.y = t.h / 2;
                }
                obj.position.x = t.x;
                obj.position.z = t.z;
            }
            else if (t.kind === 'bush') {
                const g = new THREE.Group();
                const bMat = new THREE.MeshStandardMaterial({
                    color: map.bushColor,
                    roughness: 0.85,
                    transparent: true,
                    opacity: 0.92,
                });
                const cols = Math.max(2, Math.round(t.w / 1.6));
                const rows = Math.max(2, Math.round(t.d / 1.6));
                for (let ix = 0; ix < cols; ix++) {
                    for (let iz = 0; iz < rows; iz++) {
                        const clump = new THREE.Mesh(this.geoSphere, bMat);
                        const ox = ((ix + 0.5) / cols - 0.5) * (t.w * 0.82);
                        const oz = ((iz + 0.5) / rows - 0.5) * (t.d * 0.82);
                        clump.position.set(ox, 0.65, oz);
                        clump.scale.set(1.5, 1.35, 1.5);
                        g.add(clump);
                    }
                }
                g.position.set(t.x, 0, t.z);
                obj = g;
            }
            else if (t.kind === 'water') {
                obj = new THREE.Mesh(new THREE.BoxGeometry(t.w, 0.14, t.d), new THREE.MeshStandardMaterial({
                    color: map.waterColor,
                    roughness: 0.15,
                    metalness: 0.2,
                    transparent: true,
                    opacity: 0.82,
                    emissive: map.waterColor,
                    emissiveIntensity: 0.25,
                }));
                obj.position.set(t.x, 0.06, t.z);
            }
            else if (t.kind === 'damage') {
                obj = new THREE.Mesh(new THREE.BoxGeometry(t.w, 0.12, t.d), new THREE.MeshStandardMaterial({
                    color: 0xff3b14,
                    emissive: 0xff4512,
                    emissiveIntensity: 0.9,
                    roughness: 0.3,
                }));
                obj.position.set(t.x, 0.05, t.z);
            }
            else {
                // speed tile
                obj = new THREE.Mesh(new THREE.BoxGeometry(t.w, 0.1, t.d), new THREE.MeshStandardMaterial({
                    color: 0x33e0ff,
                    emissive: 0x22b8ff,
                    emissiveIntensity: 0.65,
                    roughness: 0.25,
                    transparent: true,
                    opacity: 0.85,
                }));
                obj.position.set(t.x, 0.04, t.z);
            }
            this.arenaGroup.add(obj);
            this.tileMeshes.set(t.id, obj);
        }
        // Shrinking zone ring for LAST LEGEND
        if (sim?.modeId === 'last_legend') {
            const zGeo = new THREE.RingGeometry(0.96, 1.04, 48);
            zGeo.rotateX(-Math.PI / 2);
            this.zoneRingMesh = new THREE.Mesh(zGeo, new THREE.MeshBasicMaterial({ color: 0xcc33ff, side: THREE.DoubleSide, transparent: true, opacity: 0.78 }));
            this.zoneRingMesh.position.y = 0.15;
            this.arenaGroup.add(this.zoneRingMesh);
        }
        else {
            this.zoneRingMesh = null;
        }
    }
    clearDynamicEntities() {
        for (const v of this.fighterVisuals.values())
            this.scene.remove(v.root);
        this.fighterVisuals.clear();
        for (const m of this.projMeshes.values())
            this.scene.remove(m);
        this.projMeshes.clear();
        for (const m of this.zoneMeshes.values())
            this.scene.remove(m);
        this.zoneMeshes.clear();
        for (const m of this.cloneMeshes.values())
            this.scene.remove(m);
        this.cloneMeshes.clear();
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
        for (const m of this.vfxMeshes.values())
            this.scene.remove(m);
        this.vfxMeshes.clear();
    }
    getMouseWorldAim(ndcX, ndcY, playerX, playerZ) {
        this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);
        const hit = new THREE.Vector3();
        if (this.raycaster.ray.intersectPlane(this.groundPlane, hit)) {
            const dx = hit.x - playerX;
            const dz = hit.z - playerZ;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.05) {
                return { x: dx / dist, z: dz / dist, dist };
            }
        }
        return { x: 1, z: 0, dist: 6 };
    }
    projectToScreen(wx, wy, wz) {
        const v = new THREE.Vector3(wx, wy, wz);
        v.project(this.camera);
        const visible = v.z >= -1 && v.z <= 1;
        return {
            x: (v.x * 0.5 + 0.5) * window.innerWidth,
            y: (-v.y * 0.5 + 0.5) * window.innerHeight,
            visible,
        };
    }
    renderTitleBackground(mapId, dt) {
        if (this.builtMapId !== mapId) {
            this.buildArenaForMap(mapId);
        }
        this.aimGroup.visible = false;
        this.titleAngle += dt * 0.16;
        const r = 22;
        this.camera.position.set(Math.cos(this.titleAngle) * r, 18, Math.sin(this.titleAngle) * r);
        this.camera.lookAt(0, 1.0, 0);
        this.renderer.render(this.scene, this.camera);
    }
    renderSim(sim, dt) {
        const player = sim.getPlayer();
        // Update destructible tile visibility & local bush transparency
        for (const t of sim.tiles) {
            const mesh = this.tileMeshes.get(t.id);
            if (!mesh)
                continue;
            mesh.visible = !t.destroyed;
            if (t.kind === 'bush' && !t.destroyed) {
                const inside = Math.abs(player.x - t.x) < t.w / 2 + 0.4 && Math.abs(player.z - t.z) < t.d / 2 + 0.4;
                mesh.traverse((c) => {
                    const mat = c.material;
                    if (mat && mat.transparent)
                        mat.opacity = inside ? 0.38 : 0.92;
                });
            }
        }
        // Update shrinking zone ring
        if (this.zoneRingMesh) {
            this.zoneRingMesh.scale.set(sim.zoneRadius, 1, sim.zoneRadius);
        }
        // Sync fighters
        const activeFighterIds = new Set();
        for (const f of sim.fighters) {
            activeFighterIds.add(f.id);
            let vis = this.fighterVisuals.get(f.id);
            if (!vis || vis.weaponId !== f.weaponId || vis.skin !== f.skin) {
                if (vis)
                    this.scene.remove(vis.root);
                vis = this.createFighterVisual(f, player.team, sim.mode.teamCount === 0);
                this.fighterVisuals.set(f.id, vis);
                this.scene.add(vis.root);
            }
            const canSee = sim.canSeeFighter(player, f);
            vis.root.visible = f.alive && canSee;
            if (!vis.root.visible)
                continue;
            vis.root.position.set(f.x, f.y, f.z);
            vis.bodyGroup.rotation.y = f.facing;
            // Run bob & attack swing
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
            // Mythic Release visual transformation (wings/aura/enlarged weapon)
            const released = f.releaseTimer > 0;
            vis.releaseGroup.visible = released;
            if (released) {
                vis.releaseGroup.rotation.y = sim.elapsed * 2.4;
                const pulse = 1.0 + Math.sin(sim.elapsed * 9) * 0.08;
                vis.weaponPivot.scale.setScalar(1.25 * pulse);
            }
            else {
                vis.weaponPivot.scale.setScalar(1.0);
            }
            // Bush stealth local tint / petrify / hit flash
            vis.bodyGroup.traverse((c) => {
                const m = c.material;
                if (!m || !m.color)
                    return;
                if (f.petrifyTimer > 0) {
                    m.emissive?.setHex(0x3a6648);
                    m.emissiveIntensity = 0.6;
                }
                else if (f.disguiseTimer > 0) {
                    m.emissive?.setHex(0x38bdf8);
                    m.emissiveIntensity = 0.45;
                    m.transparent = true;
                    m.opacity = 0.42;
                }
                else if (f.hitFlash > 0) {
                    m.emissive?.setHex(0xffffff);
                    m.emissiveIntensity = 0.85;
                    m.opacity = 1.0;
                }
                else if (released) {
                    m.emissive?.setHex(WEAPONS[f.weaponId].accentHex);
                    m.emissiveIntensity = 0.35;
                    m.opacity = 1.0;
                }
                else {
                    m.opacity = 1.0;
                    m.emissiveIntensity = m.name.includes('Glow') || m.name.includes('Flame') || m.name.includes('Bolt') ? 2.2 : 0.0;
                }
            });
        }
        for (const [id, v] of this.fighterVisuals) {
            if (!activeFighterIds.has(id)) {
                this.scene.remove(v.root);
                this.fighterVisuals.delete(id);
            }
        }
        // Sync clones
        const activeClones = new Set();
        for (const cl of sim.clones) {
            activeClones.add(cl.id);
            let grp = this.cloneMeshes.get(cl.id);
            if (!grp) {
                grp = new THREE.Group();
                const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.9, 6, 12), new THREE.MeshStandardMaterial({ color: cl.color, emissive: cl.color, emissiveIntensity: 1.2, transparent: true, opacity: 0.72 }));
                body.position.y = 0.9;
                grp.add(body);
                this.cloneMeshes.set(cl.id, grp);
                this.scene.add(grp);
            }
            grp.position.set(cl.x, 0, cl.z);
            grp.rotation.y = cl.facing;
        }
        for (const [id, m] of this.cloneMeshes) {
            if (!activeClones.has(id)) {
                this.scene.remove(m);
                this.cloneMeshes.delete(id);
            }
        }
        // Sync projectiles
        const activeProjs = new Set();
        for (const p of sim.projectiles) {
            activeProjs.add(p.id);
            let mesh = this.projMeshes.get(p.id);
            if (!mesh) {
                const mat = new THREE.MeshStandardMaterial({
                    color: p.color,
                    emissive: p.color,
                    emissiveIntensity: 2.2,
                    roughness: 0.2,
                });
                mesh = new THREE.Mesh(this.geoSphere, mat);
                this.projMeshes.set(p.id, mesh);
                this.scene.add(mesh);
            }
            mesh.position.set(p.x, p.y, p.z);
            if (p.kind === 'beam') {
                mesh.scale.set(p.scale * 0.9, 0.5, p.scale * 3.2);
                mesh.rotation.y = Math.atan2(p.vx, p.vz);
            }
            else {
                mesh.scale.setScalar(p.scale);
            }
        }
        for (const [id, m] of this.projMeshes) {
            if (!activeProjs.has(id)) {
                this.scene.remove(m);
                this.projMeshes.delete(id);
            }
        }
        // Sync ground zones
        const activeZones = new Set();
        for (const z of sim.zones) {
            activeZones.add(z.id);
            let mesh = this.zoneMeshes.get(z.id);
            if (!mesh) {
                const mat = new THREE.MeshBasicMaterial({
                    color: z.color,
                    transparent: true,
                    opacity: z.kind === 'lava_warning' ? 0.5 : 0.38,
                    side: THREE.DoubleSide,
                    depthWrite: false,
                });
                mesh = new THREE.Mesh(this.geoCircle, mat);
                mesh.rotation.x = -Math.PI / 2;
                this.zoneMeshes.set(z.id, mesh);
                this.scene.add(mesh);
            }
            mesh.position.set(z.x, 0.09, z.z);
            const pulse = z.kind === 'lava_warning' ? 0.85 + Math.sin(sim.elapsed * 18) * 0.15 : 1.0;
            mesh.scale.setScalar(z.radius * pulse);
        }
        for (const [id, m] of this.zoneMeshes) {
            if (!activeZones.has(id)) {
                this.scene.remove(m);
                this.zoneMeshes.delete(id);
            }
        }
        // Sync pickups
        const activePickups = new Set();
        for (const p of sim.pickups) {
            activePickups.add(p.id);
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
            obj.position.set(p.x, 0.18 + Math.sin(p.bobPhase) * 0.18, p.z);
            obj.rotation.y = p.bobPhase * 0.7;
        }
        for (const [id, m] of this.pickupMeshes) {
            if (!activePickups.has(id)) {
                this.scene.remove(m);
                this.pickupMeshes.delete(id);
            }
        }
        // Sync Team Cores (SOUL BREAK)
        for (const core of sim.cores) {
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
            obj.rotation.y = sim.elapsed * 0.8;
        }
        // Sync Legend Ball
        if (sim.ball) {
            if (!this.ballMesh) {
                const cached = this.glbCache.get('assets/models/prop_ball.glb');
                this.ballMesh = cached ? cached.clone() : new THREE.Mesh(this.geoSphere, new THREE.MeshStandardMaterial({ color: 0xffcc22 }));
                this.scene.add(this.ballMesh);
            }
            this.ballMesh.position.set(sim.ball.x, 0.08, sim.ball.z);
            this.ballMesh.rotation.y += dt * 4;
        }
        // Sync VFX bursts
        const activeVfx = new Set();
        for (const fx of sim.vfx) {
            activeVfx.add(fx.id);
            let mesh = this.vfxMeshes.get(fx.id);
            if (!mesh) {
                const mat = new THREE.MeshBasicMaterial({
                    color: fx.color,
                    transparent: true,
                    opacity: 0.75,
                    side: THREE.DoubleSide,
                    depthWrite: false,
                });
                mesh = new THREE.Mesh(this.geoRing, mat);
                mesh.rotation.x = -Math.PI / 2;
                this.vfxMeshes.set(fx.id, mesh);
                this.scene.add(mesh);
            }
            const prog = 1 - fx.life / fx.maxLife;
            mesh.position.set(fx.x, fx.y, fx.z);
            mesh.scale.setScalar(0.4 + prog * fx.radius);
            mesh.material.opacity = Math.max(0, 0.8 * (1 - prog));
        }
        for (const [id, m] of this.vfxMeshes) {
            if (!activeVfx.has(id)) {
                this.scene.remove(m);
                this.vfxMeshes.delete(id);
            }
        }
        // Update Predictive Aim Telegraph for local player
        this.updateAimTelegraph(player);
        // Smooth fixed-angle top-down camera following player with subtle aim-lead
        const leadX = player.aimDirX * 1.4;
        const leadZ = player.aimDirZ * 1.1;
        const desiredX = Math.max(-sim.map.halfWidth + 8, Math.min(sim.map.halfWidth - 8, player.x + leadX));
        const desiredZ = Math.max(-sim.map.halfDepth + 5, Math.min(sim.map.halfDepth - 5, player.z + leadZ));
        const smooth = 1 - Math.exp(-8 * dt);
        this.camLookTarget.x += (desiredX - this.camLookTarget.x) * smooth;
        this.camLookTarget.z += (desiredZ - this.camLookTarget.z) * smooth;
        // Angled top-down view (~58 deg pitch, fixed orientation, zero manual rotation!)
        this.camera.position.set(this.camLookTarget.x, 22.5, this.camLookTarget.z + 14.5);
        this.camera.lookAt(this.camLookTarget.x, 0.5, this.camLookTarget.z);
        this.renderer.render(this.scene, this.camera);
    }
    buildConeSectorGeo(halfAngle) {
        const segs = 24;
        const positions = [0, 0, 0];
        const indices = [];
        for (let i = 0; i <= segs; i++) {
            const a = -halfAngle + (i / segs) * (halfAngle * 2);
            positions.push(Math.sin(a), 0, Math.cos(a));
        }
        for (let i = 1; i <= segs; i++) {
            indices.push(0, i, i + 1);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setIndex(indices);
        return geo;
    }
    buildConeRimGeo(halfAngle) {
        const segs = 24;
        const pts = [new THREE.Vector3(0, 0.01, 0)];
        for (let i = 0; i <= segs; i++) {
            const a = -halfAngle + (i / segs) * (halfAngle * 2);
            pts.push(new THREE.Vector3(Math.sin(a), 0.01, Math.cos(a)));
        }
        pts.push(new THREE.Vector3(0, 0.01, 0));
        return new THREE.BufferGeometry().setFromPoints(pts);
    }
    updateRibbon(pts, halfWidth) {
        const pos = this.aimRibbonMesh.geometry.getAttribute('position');
        for (let i = 0; i < pts.length; i++) {
            const cur = pts[i];
            const next = pts[Math.min(pts.length - 1, i + 1)];
            const prev = pts[Math.max(0, i - 1)];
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
    updateAimTelegraph(player) {
        if (!player.alive || player.aimingKind === 'none') {
            this.aimGroup.visible = false;
            return;
        }
        const w = WEAPONS[player.weaponId];
        const isSuper = player.aimingKind === 'super';
        const isRelease = player.releaseTimer > 0;
        const shape = !isSuper && isRelease && player.weaponId === 'leviathan'
            ? 'self_circle'
            : !isSuper && player.weaponId === 'nue' && player.formState === 1
                ? 'cone'
                : isSuper
                    ? w.superAimShape
                    : w.normalAimShape;
        const range = isSuper
            ? w.superRange
            : player.weaponId === 'nue' && player.formState === 1
                ? 4.8
                : getEffectiveNormalRange(player.weaponId, isRelease);
        // Color coding: White = Normal, Yellow = Super, Weapon Signature Color = Mythic Release
        const color = isRelease ? w.accentHex : isSuper ? 0xffdd33 : 0xffffff;
        const ang = Math.atan2(player.aimDirX, player.aimDirZ);
        this.aimGroup.visible = true;
        this.aimGroup.position.set(player.x, 0, player.z);
        this.aimLineMesh.visible = false;
        this.aimConeMesh.visible = false;
        this.aimCircleMesh.visible = false;
        this.aimArcLine.visible = false;
        this.aimXMark.visible = false;
        this.aimRibbonMesh.visible = false;
        const setCircleColor = (c) => {
            this.aimCircleMesh.material.color.setHex(c);
            const fill = this.aimCircleMesh.getObjectByName('aimCircleFill');
            if (fill)
                fill.material.color.setHex(c);
        };
        if (shape === 'line') {
            this.aimLineMesh.visible = true;
            this.aimLineMesh.rotation.y = ang;
            const width = isSuper ? w.superRadius * 1.4 : Math.max(0.75, w.normalWidth);
            this.aimLineMesh.scale.set(width, 1, range);
            this.aimLineMesh.material.color.setHex(color);
            const edge = this.aimLineMesh.getObjectByName('aimEdge');
            if (edge)
                edge.material.color.setHex(color);
        }
        else if (shape === 'cone') {
            const halfAngle = isSuper ? 0.55 : getEffectiveNormalHalfAngle(player.weaponId, isRelease);
            if (Math.abs(halfAngle - this.lastConeHalfAngle) > 0.02) {
                this.lastConeHalfAngle = halfAngle;
                this.aimConeMesh.geometry.dispose();
                this.aimConeMesh.geometry = this.buildConeSectorGeo(halfAngle);
                const rim = this.aimConeMesh.getObjectByName('aimConeRim');
                if (rim) {
                    rim.geometry.dispose();
                    rim.geometry = this.buildConeRimGeo(halfAngle);
                }
            }
            this.aimConeMesh.visible = true;
            this.aimConeMesh.rotation.y = ang;
            this.aimConeMesh.scale.set(range, 1, range);
            this.aimConeMesh.material.color.setHex(color);
            const rim = this.aimConeMesh.getObjectByName('aimConeRim');
            if (rim)
                rim.material.color.setHex(color);
        }
        else if (shape === 'self_circle') {
            this.aimCircleMesh.visible = true;
            this.aimCircleMesh.position.set(0, 0.1, 0);
            this.aimCircleMesh.scale.setScalar(range);
            setCircleColor(color);
        }
        else if (shape === 'dash') {
            this.aimLineMesh.visible = true;
            this.aimLineMesh.rotation.y = ang;
            this.aimLineMesh.scale.set(1.35, 1, range);
            this.aimLineMesh.material.color.setHex(color);
            const edge = this.aimLineMesh.getObjectByName('aimEdge');
            if (edge)
                edge.material.color.setHex(color);
            this.aimCircleMesh.visible = true;
            this.aimCircleMesh.position.set(player.aimDirX * range, 0.1, player.aimDirZ * range);
            this.aimCircleMesh.scale.setScalar(w.superRadius);
            setCircleColor(color);
        }
        else if (shape === 'parabola' || shape === 'parabola_point' || shape === 'circle' || shape === 'ring_surround') {
            const dist = Math.min(range, Math.max(2.0, player.aimDist));
            const tx = player.aimDirX * dist;
            const tz = player.aimDirZ * dist;
            if (shape === 'parabola_point') {
                // Arched translucent ribbon + crisp landing X mark
                this.aimXMark.visible = true;
                this.aimXMark.position.set(tx, 0.11, tz);
                this.aimXMark.children.forEach((c) => {
                    c.material.color.setHex(color);
                });
            }
            else {
                // Softly glowing outer ring at landing / surround zone
                this.aimCircleMesh.visible = true;
                this.aimCircleMesh.position.set(tx, 0.1, tz);
                const rad = isSuper ? w.superRadius : Math.max(1.8, w.normalWidth);
                this.aimCircleMesh.scale.setScalar(rad);
                setCircleColor(color);
            }
            if (shape === 'parabola' || shape === 'parabola_point') {
                const pts = [];
                const posAttr = this.aimArcLine.geometry.getAttribute('position');
                for (let i = 0; i <= 24; i++) {
                    const t = i / 24;
                    const arcY = 0.35 + Math.sin(t * Math.PI) * 4.4;
                    const px = tx * t;
                    const pz = tz * t;
                    pts.push(new THREE.Vector3(px, arcY, pz));
                    posAttr.setXYZ(i, px, arcY, pz);
                }
                posAttr.needsUpdate = true;
                this.aimArcLine.visible = true;
                this.aimArcLine.material.color.setHex(color);
                this.aimRibbonMesh.visible = true;
                this.aimRibbonMesh.material.color.setHex(color);
                this.updateRibbon(pts, 0.32);
            }
        }
        else if (shape === 'curve') {
            // Curved arc ribbon showing lateral curve trajectory (NEKOMATA)
            const pts = [];
            const perpX = -player.aimDirZ;
            const perpZ = player.aimDirX;
            const curveAmp = range * 0.28;
            const posAttr = this.aimArcLine.geometry.getAttribute('position');
            for (let i = 0; i <= 24; i++) {
                const t = i / 24;
                const bend = Math.sin(t * Math.PI) * curveAmp;
                const px = player.aimDirX * (range * t) + perpX * bend;
                const pz = player.aimDirZ * (range * t) + perpZ * bend;
                pts.push(new THREE.Vector3(px, 0.12, pz));
                posAttr.setXYZ(i, px, 0.12, pz);
            }
            posAttr.needsUpdate = true;
            this.aimArcLine.visible = true;
            this.aimArcLine.material.color.setHex(color);
            this.aimRibbonMesh.visible = true;
            this.aimRibbonMesh.material.color.setHex(color);
            this.updateRibbon(pts, 0.38);
        }
    }
    createFighterVisual(f, localTeam = 0, solo = false) {
        const w = WEAPONS[f.weaponId];
        const root = new THREE.Group();
        const bodyGroup = new THREE.Group();
        const weaponPivot = new THREE.Group();
        const releaseGroup = new THREE.Group();
        // Ground team ring (blue for player/allies, red for enemies, gold for self)
        const ringColor = f.isPlayer ? 0x3be8ff : !solo && f.team === localTeam ? 0x2699ff : 0xff3b5c;
        const teamRing = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.86, 24), new THREE.MeshBasicMaterial({ color: ringColor, side: THREE.DoubleSide, transparent: true, opacity: 0.88 }));
        teamRing.rotation.x = -Math.PI / 2;
        teamRing.position.y = 0.04;
        root.add(teamRing);
        const shadowDisc = new THREE.Mesh(this.geoCircle, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }));
        shadowDisc.rotation.x = -Math.PI / 2;
        shadowDisc.scale.setScalar(0.68);
        shadowDisc.position.y = 0.02;
        root.add(shadowDisc);
        // Load stylized deformed fighter GLB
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
                    }
                }
            });
            bodyGroup.add(clone);
        }
        else {
            const fallback = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.9, 6, 12), new THREE.MeshStandardMaterial({ color: w.accentHex }));
            fallback.position.y = 0.95;
            bodyGroup.add(fallback);
        }
        // Attach oversized Mythic Weapon GLB or styled procedural 3D mesh
        const weaponSrc = w.modelFile ? this.glbCache.get(w.modelFile) : undefined;
        if (weaponSrc) {
            const wClone = weaponSrc.clone();
            wClone.scale.setScalar(1.18);
            weaponPivot.add(wClone);
        }
        else {
            weaponPivot.add(this.buildProceduralWeaponMesh(f.weaponId, w.accentHex, w.glowHex));
        }
        weaponPivot.position.set(0.68, 0.85, 0.22);
        bodyGroup.add(weaponPivot);
        // Mythic Release aura & spectral wings/tails
        const auraRing = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.35, 24), new THREE.MeshBasicMaterial({ color: w.glowHex, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
        auraRing.rotation.x = -Math.PI / 2;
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
            const wing = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.85, 5), wingMat);
            wing.position.set(i * 0.95, 1.45, -0.45);
            wing.rotation.z = -i * 0.75;
            wing.rotation.x = -0.35;
            releaseGroup.add(wing);
        }
        releaseGroup.visible = false;
        bodyGroup.add(releaseGroup);
        root.add(bodyGroup);
        return { root, bodyGroup, weaponPivot, releaseGroup, shadowDisc, teamRing, weaponId: f.weaponId, skin: f.skin };
    }
    buildProceduralWeaponMesh(id, accentHex, glowHex) {
        const g = new THREE.Group();
        const metalMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35, metalness: 0.65 });
        const glowMat = new THREE.MeshStandardMaterial({
            color: glowHex,
            emissive: glowHex,
            emissiveIntensity: 1.6,
            roughness: 0.25,
        });
        const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2230, roughness: 0.5, metalness: 0.4 });
        // Shaft / handle
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.85, 8), darkMat);
        handle.position.y = 0.4;
        g.add(handle);
        const wid = id;
        if (wid === 'oni' || wid === 'behemoth' || wid === 'tanuki') {
            // Heavy club / hammer head
            const head = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 1.15, 8), metalMat);
            head.position.y = 1.2;
            const band = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 12), glowMat);
            band.position.y = 1.3;
            band.rotation.x = Math.PI / 2;
            g.add(head, band);
        }
        else if (wid === 'tengu' || wid === 'yukionna') {
            // Fan / ice parasol canopy
            const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.42, 10), metalMat);
            canopy.position.y = 1.25;
            const rim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.04, 6, 16), glowMat);
            rim.position.y = 1.06;
            rim.rotation.x = Math.PI / 2;
            g.add(canopy, rim);
        }
        else if (wid === 'genbu' || wid === 'mimic') {
            // Shield / treasure chest
            const box = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.72, 0.48), metalMat);
            box.position.y = 0.9;
            const trim = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.52), glowMat);
            trim.position.y = 1.05;
            g.add(box, trim);
        }
        else if (wid === 'kappa' || wid === 'rai_ju' || wid === 'raiju' || wid === 'jormungandr') {
            // Ring / drum / world-serpent halo
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.11, 8, 18), glowMat);
            ring.position.y = 1.1;
            const core = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), metalMat);
            core.position.y = 1.1;
            g.add(ring, core);
        }
        else if (wid === 'baku' || wid === 'zashiki' || wid === 'nekomata') {
            // Lantern / fortune bell / twin bells
            const bell = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), glowMat);
            bell.position.y = 1.25;
            const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.25, 8), metalMat);
            cap.position.y = 1.56;
            g.add(bell, cap);
        }
        else if (wid === 'suzaku') {
            // Crimson bow
            const bow = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.07, 8, 16, Math.PI), metalMat);
            bow.position.y = 1.0;
            bow.rotation.z = -Math.PI / 2;
            const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 6), glowMat);
            tip.position.set(0, 1.0, 0.45);
            tip.rotation.x = Math.PI / 2;
            g.add(bow, tip);
        }
        else {
            // Twin blades / katana / claws / staff / whip
            const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.35, 0.08), metalMat);
            blade.position.y = 1.3;
            const edge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.1, 0.04), glowMat);
            edge.position.set(0, 1.32, 0.05);
            g.add(blade, edge);
        }
        return g;
    }
}
