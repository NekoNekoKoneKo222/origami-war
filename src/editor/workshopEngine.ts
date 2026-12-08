import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FoldOperation, OrigamiBlueprint, OrigamiSheet } from '../types';
import {
  BuiltOrigamiModel,
  buildOrigamiModel,
  disposeOrigamiModel,
  updateOrigamiModelTransform,
} from '../origami/meshEngine';
import { cloneTiledTexture, getTextures } from '../assets';

export type EditorToolMode = 'crease' | 'fold' | 'camera';

export interface SheetRaycastHit {
  sheetId: string;
  uv: [number, number];
  worldPoint: THREE.Vector3;
}

export interface SnapResult {
  uv: [number, number];
  snapped: boolean;
  angleDeg?: number;
}

const SNAP_MARKS = [-0.5, -0.25, 0, 0.25, 0.5];
const SNAP_POINT_TOL = 0.055;
const SNAP_ANGLE_TOL_DEG = 9;

export function snapSheetPoint(
  raw: [number, number],
  anchor?: [number, number] | null,
  enabled = true
): SnapResult {
  if (!enabled) {
    return {
      uv: [Number(raw[0].toFixed(3)), Number(raw[1].toFixed(3))],
      snapped: false,
    };
  }

  let u = raw[0];
  let v = raw[1];
  let snapped = false;
  let angleDeg: number | undefined;

  // Snap to key grid marks (edges, quarters, center)
  for (const m of SNAP_MARKS) {
    if (Math.abs(u - m) < SNAP_POINT_TOL) {
      u = m;
      snapped = true;
      break;
    }
  }
  for (const m of SNAP_MARKS) {
    if (Math.abs(v - m) < SNAP_POINT_TOL) {
      v = m;
      snapped = true;
      break;
    }
  }

  // Angle snap relative to anchor point (0°, 45°, 90°, 135°, ...)
  if (anchor) {
    const dx = u - anchor[0];
    const dy = v - anchor[1];
    const len = Math.hypot(dx, dy);
    if (len > 0.04) {
      const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      const nearest45 = Math.round(rawDeg / 45) * 45;
      if (Math.abs(rawDeg - nearest45) <= SNAP_ANGLE_TOL_DEG) {
        const rad = (nearest45 * Math.PI) / 180;
        u = THREE.MathUtils.clamp(anchor[0] + Math.cos(rad) * len, -0.5, 0.5);
        v = THREE.MathUtils.clamp(anchor[1] + Math.sin(rad) * len, -0.5, 0.5);
        snapped = true;
        angleDeg = ((nearest45 % 180) + 180) % 180;
      }
    }
  }

  return {
    uv: [Number(u.toFixed(3)), Number(v.toFixed(3))],
    snapped,
    angleDeg,
  };
}

export class WorkbenchScene {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly controls: OrbitControls;

  private workbenchGroup: THREE.Group;
  private tableMesh: THREE.Mesh;
  private matMesh: THREE.Mesh;
  private modelContainer: THREE.Group;
  private currentModel: BuiltOrigamiModel | null = null;
  private currentBlueprint: OrigamiBlueprint | null = null;

  // 3D Visual aids for intuitive editing
  private drawPreviewGroup: THREE.Group;
  private foldIndicatorGroup: THREE.Group;
  private hoverMarker: THREE.Mesh;
  private hoverRing: THREE.Mesh;
  private gridHelper: THREE.GridHelper;
  private hiddenSheetIds: Set<string> = new Set();
  private selectedSheetId: string | null = null;

  public mode: 'menu' | 'workshop' = 'menu';
  public toolMode: EditorToolMode = 'crease';
  public isFlatView = false;
  public gridVisible = true;
  public transformPreviewT = 0;
  private autoRotateAngle = 0;

  constructor(canvas: HTMLCanvasElement, aspect: number) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf5ecdc);
    this.scene.fog = new THREE.Fog(0xf5ecdc, 18, 42);

    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 80);
    this.camera.position.set(3.4, 2.9, 4.4);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 11;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.target.set(0, 0.65, 0);

    // Warm tactile lighting
    const hemi = new THREE.HemisphereLight(0xfff9ee, 0xcabaa3, 1.55);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff6e5, 2.2);
    sun.position.set(6, 11, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 28;
    sun.shadow.camera.left = -7;
    sun.shadow.camera.right = 7;
    sun.shadow.camera.top = 7;
    sun.shadow.camera.bottom = -7;
    sun.shadow.bias = -0.0008;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0xaad4ff, 0.75);
    rim.position.set(-6, 5, -6);
    this.scene.add(rim);

    // Workbench environment
    this.workbenchGroup = new THREE.Group();
    const tex = getTextures();

    const woodMat = new THREE.MeshStandardMaterial({
      map: cloneTiledTexture(tex.wood_desk, 3, 3),
      roughness: 0.72,
    });
    this.tableMesh = new THREE.Mesh(new THREE.BoxGeometry(26, 0.8, 18), woodMat);
    this.tableMesh.position.y = -0.45;
    this.tableMesh.receiveShadow = true;
    this.workbenchGroup.add(this.tableMesh);

    const cuttingMat = new THREE.MeshStandardMaterial({
      map: cloneTiledTexture(tex.cutting_mat, 2, 2),
      roughness: 0.82,
    });
    this.matMesh = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 5.4), cuttingMat);
    this.matMesh.position.y = -0.02;
    this.matMesh.receiveShadow = true;
    this.workbenchGroup.add(this.matMesh);

    this.addWorkbenchProps();
    this.scene.add(this.workbenchGroup);

    this.modelContainer = new THREE.Group();
    this.scene.add(this.modelContainer);

    // 3D overlay groups
    this.drawPreviewGroup = new THREE.Group();
    this.drawPreviewGroup.renderOrder = 25;
    this.scene.add(this.drawPreviewGroup);

    this.foldIndicatorGroup = new THREE.Group();
    this.foldIndicatorGroup.renderOrder = 22;
    this.scene.add(this.foldIndicatorGroup);

    // Hover snap cursor dot + ring
    this.hoverMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 14, 14),
      new THREE.MeshBasicMaterial({
        color: 0xe54d42,
        depthTest: false,
        transparent: true,
        opacity: 0.92,
      })
    );
    this.hoverMarker.renderOrder = 30;
    this.hoverMarker.visible = false;
    this.scene.add(this.hoverMarker);

    this.hoverRing = new THREE.Mesh(
      new THREE.RingGeometry(0.08, 0.125, 24),
      new THREE.MeshBasicMaterial({
        color: 0xf2a93b,
        side: THREE.DoubleSide,
        depthTest: false,
        transparent: true,
        opacity: 0.95,
      })
    );
    this.hoverRing.rotation.x = -Math.PI / 2;
    this.hoverRing.renderOrder = 29;
    this.hoverRing.visible = false;
    this.scene.add(this.hoverRing);

    // Crisp 3D grid overlay on the cutting mat
    this.gridHelper = new THREE.GridHelper(6.0, 24, 0x1d9a8a, 0x3a3026);
    this.gridHelper.position.y = 0.032;
    const gridMats = Array.isArray(this.gridHelper.material)
      ? this.gridHelper.material
      : [this.gridHelper.material];
    for (const m of gridMats) {
      m.transparent = true;
      m.opacity = 0.28;
    }
    this.gridHelper.visible = false;
    this.scene.add(this.gridHelper);
  }

  private addWorkbenchProps(): void {
    const pencil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 3.6, 6),
      new THREE.MeshStandardMaterial({ color: 0xf4b63f, roughness: 0.55 })
    );
    pencil.rotation.z = Math.PI / 2;
    pencil.rotation.y = 0.25;
    pencil.position.set(4.6, 0.12, -2.0);
    pencil.castShadow = true;
    this.workbenchGroup.add(pencil);

    const eraser = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.36, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x2f80ed, roughness: 0.65 })
    );
    eraser.position.set(-4.3, 0.18, -2.1);
    eraser.rotation.y = -0.35;
    eraser.castShadow = true;
    this.workbenchGroup.add(eraser);

    const colors = [0xe54d42, 0xf2a93b, 0x2fa65a, 0x2f80ed];
    colors.forEach((c, idx) => {
      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.04, 1.6),
        new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })
      );
      sheet.position.set(-4.8 + idx * 0.06, 0.04 + idx * 0.045, 1.4 - idx * 0.05);
      sheet.rotation.y = idx * 0.12;
      sheet.castShadow = true;
      this.workbenchGroup.add(sheet);
    });
  }

  public setMode(mode: 'menu' | 'workshop'): void {
    this.mode = mode;
    if (mode === 'menu') {
      this.controls.enabled = false;
      this.clearGroup(this.drawPreviewGroup);
      this.clearGroup(this.foldIndicatorGroup);
      this.hoverMarker.visible = false;
      this.hoverRing.visible = false;
      this.camera.position.set(3.2, 2.7, 4.3);
      this.controls.target.set(0, 0.55, 0);
      this.camera.lookAt(0, 0.55, 0);
    } else {
      this.controls.enabled = true;
      this.modelContainer.rotation.y = 0;
      this.gridHelper.visible = this.gridVisible;
      this.isFlatView = false;
      this.camera.position.set(2.8, 3.2, 3.7);
      this.controls.target.set(0, 0.55, 0);
      this.setEditorToolMode(this.toolMode);
      this.controls.update();
    }
  }

  public setGridVisible(visible: boolean): void {
    this.gridVisible = visible;
    if (this.mode === 'workshop') {
      this.gridHelper.visible = visible;
    }
  }

  public setFlatTopView(flat: boolean): void {
    this.isFlatView = flat;
    this.setCameraPreset(flat ? 'top' : 'iso');
  }

  public setEditorToolMode(toolMode: EditorToolMode): void {
    this.toolMode = toolMode;
    if (this.mode !== 'workshop') return;

    if (toolMode === 'camera') {
      this.controls.mouseButtons = {
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      };
      this.controls.touches = {
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      };
      this.hoverMarker.visible = false;
      this.hoverRing.visible = false;
    } else {
      // In 'crease' or 'fold' mode:
      // Left-drag / 1-finger touch is reserved for paper interaction (never fights OrbitControls!)
      // Right-drag / 2-finger pinch still rotates & zooms smoothly!
      this.controls.mouseButtons = {
        LEFT: null as unknown as THREE.MOUSE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.ROTATE,
      };
      this.controls.touches = {
        ONE: null as unknown as THREE.TOUCH,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      };
      if (toolMode !== 'crease') {
        this.hoverMarker.visible = false;
        this.hoverRing.visible = false;
      }
    }
  }

  public setCameraPreset(preset: 'iso' | 'top' | 'front' | 'side'): void {
    this.controls.target.set(0, 0.55, 0);
    if (preset === 'top') {
      this.camera.position.set(0.01, 5.2, 0.45);
    } else if (preset === 'front') {
      this.camera.position.set(0, 1.5, 4.6);
    } else if (preset === 'side') {
      this.camera.position.set(4.6, 1.6, 0.01);
    } else {
      this.camera.position.set(2.8, 3.2, 3.7);
    }
    this.controls.update();
  }

  public setBlueprint(blueprint: OrigamiBlueprint, transformT = 0): void {
    this.currentBlueprint = blueprint;
    this.transformPreviewT = transformT;
    if (this.currentModel) {
      this.modelContainer.remove(this.currentModel.group);
      disposeOrigamiModel(this.currentModel);
      this.currentModel = null;
    }
    const hidden = this.mode === 'workshop' ? this.hiddenSheetIds : undefined;
    this.currentModel = buildOrigamiModel(blueprint, transformT, hidden);
    this.modelContainer.add(this.currentModel.group);
    this.applySelectedSheetHighlight();
  }

  public setLayerVisualState(selectedSheetId: string | null, hiddenSheetIds: Set<string>): void {
    this.selectedSheetId = selectedSheetId;
    this.hiddenSheetIds = new Set(hiddenSheetIds);
    if (!this.currentModel) return;
    for (const [sid, mesh] of this.currentModel.sheetMeshes.entries()) {
      const visible = !this.hiddenSheetIds.has(sid);
      mesh.visible = visible;
      const crease = this.currentModel.sheetCreases.get(sid);
      if (crease) crease.visible = visible;
    }
    this.applySelectedSheetHighlight();
  }

  private applySelectedSheetHighlight(): void {
    if (!this.currentModel || this.mode !== 'workshop') return;
    for (const [sid, crease] of this.currentModel.sheetCreases.entries()) {
      const isSelected = sid === this.selectedSheetId;
      const mat = new THREE.LineBasicMaterial({
        color: isSelected ? 0x1d9a8a : 0x3a3026,
        transparent: true,
        opacity: isSelected ? 0.92 : 0.35,
      });
      crease.material = mat;
    }
  }

  public setTransformPreview(t: number): void {
    this.transformPreviewT = THREE.MathUtils.clamp(t, 0, 1);
    if (this.currentModel && this.currentBlueprint) {
      updateOrigamiModelTransform(this.currentModel, this.currentBlueprint, this.transformPreviewT);
    }
  }

  private sheetUvToWorld(sheet: OrigamiSheet, uv: [number, number], yLift = 0.035): THREE.Vector3 {
    const local = new THREE.Vector3(uv[0] * sheet.width, yLift, uv[1] * sheet.height);
    const mat4 = new THREE.Matrix4().compose(
      new THREE.Vector3(
        sheet.offset[0],
        sheet.offset[1] + (this.currentModel?.group.position.y ?? 0),
        sheet.offset[2]
      ),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...sheet.rotation)),
      new THREE.Vector3(1, 1, 1)
    );
    return local.applyMatrix4(mat4);
  }

  private clearGroup(group: THREE.Group): void {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      if (child instanceof THREE.Mesh || child instanceof THREE.Line) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    }
  }

  private addCylinderSegment(
    group: THREE.Group,
    a: THREE.Vector3,
    b: THREE.Vector3,
    radius: number,
    color: number,
    opacity = 0.95
  ): void {
    const dir = b.clone().sub(a);
    const len = dir.length();
    if (len < 0.005) return;
    const geo = new THREE.CylinderGeometry(radius, radius, len, 10);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: opacity < 0.99,
      opacity,
      depthTest: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.renderOrder = 26;
    group.add(mesh);
  }

  public updateHoverMarker(
    visible: boolean,
    sheet?: OrigamiSheet,
    uv?: [number, number],
    snapped = false
  ): void {
    if (!visible || !sheet || !uv || this.mode !== 'workshop' || this.toolMode !== 'crease') {
      this.hoverMarker.visible = false;
      this.hoverRing.visible = false;
      return;
    }
    const worldPt = this.sheetUvToWorld(sheet, uv, 0.04);
    this.hoverMarker.position.copy(worldPt);
    (this.hoverMarker.material as THREE.MeshBasicMaterial).color.setHex(
      snapped ? 0x1d9a8a : 0xe54d42
    );
    this.hoverMarker.scale.setScalar(snapped ? 1.25 : 0.95);
    this.hoverMarker.visible = true;

    this.hoverRing.position.copy(worldPt);
    this.hoverRing.position.y += 0.005;
    this.hoverRing.visible = snapped;
  }

  public showFoldLinePreview(
    visible: boolean,
    sheet?: OrigamiSheet,
    p1?: [number, number],
    p2?: [number, number],
    options?: { symmetric?: boolean; snapped?: boolean }
  ): void {
    this.clearGroup(this.drawPreviewGroup);
    if (!visible || !sheet || !p1) return;

    const a = this.sheetUvToWorld(sheet, p1, 0.045);

    // Start point marker
    const dotA = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xe54d42, depthTest: false })
    );
    dotA.position.copy(a);
    dotA.renderOrder = 28;
    this.drawPreviewGroup.add(dotA);

    if (!p2) return;

    const b = this.sheetUvToWorld(sheet, p2, 0.045);
    const lineColor = options?.snapped ? 0x1d9a8a : 0xe54d42;

    // Main crease preview bar
    this.addCylinderSegment(this.drawPreviewGroup, a, b, 0.026, lineColor, 0.96);

    // End point marker
    const dotB = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 14, 14),
      new THREE.MeshBasicMaterial({ color: lineColor, depthTest: false })
    );
    dotB.position.copy(b);
    dotB.renderOrder = 28;
    this.drawPreviewGroup.add(dotB);

    // Symmetric mirror preview line
    if (options?.symmetric && (Math.abs(p1[0]) > 0.02 || Math.abs(p2[0]) > 0.02)) {
      const ma = this.sheetUvToWorld(sheet, [-p1[0], p1[1]], 0.045);
      const mb = this.sheetUvToWorld(sheet, [-p2[0], p2[1]], 0.045);
      this.addCylinderSegment(this.drawPreviewGroup, ma, mb, 0.018, 0xf2a93b, 0.72);
    }
  }

  /**
   * Draws a clear 3D hinge axis bar + curved folding arc + arrowhead on the moving side
   * so the user immediately sees WHICH crease is selected and WHICH side will move.
   */
  public showSelectedFoldIndicator(
    sheet: OrigamiSheet | null,
    fold: FoldOperation | null
  ): void {
    this.clearGroup(this.foldIndicatorGroup);
    if (!sheet || !fold || this.mode !== 'workshop') return;

    const isMountain = fold.foldType === 'mountain' || fold.foldType === 'outside_reverse';
    const isCut = fold.foldType === 'cut';
    const hingeColor = isCut ? 0xe54d42 : isMountain ? 0xf27d3b : 0x2f80ed;

    const drawForLine = (p1: [number, number], p2: [number, number], side: 1 | -1, primary: boolean) => {
      const a = this.sheetUvToWorld(sheet, p1, 0.04);
      const b = this.sheetUvToWorld(sheet, p2, 0.04);

      // Hinge bar along the crease
      this.addCylinderSegment(
        this.foldIndicatorGroup,
        a,
        b,
        primary ? 0.028 : 0.018,
        hingeColor,
        primary ? 0.95 : 0.65
      );

      // Endpoints
      if (primary) {
        for (const pt of [a, b]) {
          const cap = new THREE.Mesh(
            new THREE.SphereGeometry(0.052, 12, 12),
            new THREE.MeshBasicMaterial({ color: hingeColor, depthTest: false })
          );
          cap.position.copy(pt);
          cap.renderOrder = 25;
          this.foldIndicatorGroup.add(cap);
        }
      }

      // Compute perpendicular direction in sheet XZ plane pointing toward the MOVING side
      const dx = p2[0] - p1[0];
      const dy = p2[1] - p1[1];
      const len = Math.hypot(dx, dy);
      if (len < 0.01) return;

      // signedDist2D(p, a, b) = ((p.x - a.x)*dy - (p.y - a.y)*dx)/len
      // Positive side has normal (+dy/len, -dx/len)
      const nx = (dy / len) * side;
      const ny = (-dx / len) * side;

      const midUv: [number, number] = [(p1[0] + p2[0]) * 0.5, (p1[1] + p2[1]) * 0.5];
      const sideTipUv: [number, number] = [
        THREE.MathUtils.clamp(midUv[0] + nx * 0.22, -0.5, 0.5),
        THREE.MathUtils.clamp(midUv[1] + ny * 0.22, -0.5, 0.5),
      ];

      const midW = this.sheetUvToWorld(sheet, midUv, 0.06);
      const tipW = this.sheetUvToWorld(sheet, sideTipUv, 0.06);
      const radial = tipW.clone().sub(midW);
      const radius = Math.max(0.24, Math.min(0.42, radial.length()));
      if (radial.lengthSq() < 1e-6) return;
      radial.normalize();

      // Sheet up vector in world space
      const up = new THREE.Vector3(0, 1, 0).applyEuler(new THREE.Euler(...sheet.rotation)).normalize();

      if (isCut) {
        // Draw X / arrow on the side being cut away
        const target = midW.clone().addScaledVector(radial, radius);
        this.addCylinderSegment(this.foldIndicatorGroup, midW, target, 0.018, 0xe54d42, 0.85);
        return;
      }

      // Draw a curved 3D arc showing fold direction & current angle
      const arcAngleRad = THREE.MathUtils.degToRad(Math.max(22, Math.min(165, fold.angle)));
      const dirSign = isMountain ? -1 : 1; // mountain folds downward, valley folds upward
      const segments = 14;
      const arcPts: THREE.Vector3[] = [];
      for (let i = 0; i <= segments; i++) {
        const t = (i / segments) * arcAngleRad;
        const pt = midW
          .clone()
          .addScaledVector(radial, Math.cos(t) * radius)
          .addScaledVector(up, Math.sin(t) * radius * dirSign * 0.85);
        arcPts.push(pt);
      }

      for (let i = 0; i < arcPts.length - 1; i++) {
        this.addCylinderSegment(
          this.foldIndicatorGroup,
          arcPts[i],
          arcPts[i + 1],
          primary ? 0.017 : 0.012,
          0x2fa65a,
          primary ? 0.92 : 0.55
        );
      }

      // Arrowhead cone at the tip of the arc
      const last = arcPts[arcPts.length - 1];
      const prev = arcPts[arcPts.length - 2];
      const tangent = last.clone().sub(prev).normalize();
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(primary ? 0.055 : 0.04, primary ? 0.14 : 0.1, 10),
        new THREE.MeshBasicMaterial({ color: 0x2fa65a, depthTest: false })
      );
      cone.position.copy(last);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
      cone.renderOrder = 27;
      this.foldIndicatorGroup.add(cone);
    };

    drawForLine(fold.p1, fold.p2, fold.side, true);
    if (fold.symmetric && (Math.abs(fold.p1[0]) > 0.02 || Math.abs(fold.p2[0]) > 0.02)) {
      drawForLine([-fold.p2[0], fold.p2[1]], [-fold.p1[0], fold.p1[1]], fold.side, false);
    }
  }

  public raycastSheetPoint(
    ndcX: number,
    ndcY: number,
    sheet: OrigamiSheet
  ): [number, number] | null {
    if (!this.currentModel) return null;
    const mesh = this.currentModel.sheetMeshes.get(sheet.id);
    if (!mesh) return null;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);
    const hits = raycaster.intersectObject(mesh, false);
    if (hits.length === 0) return null;

    // Prefer exact mesh UV (works even on already-folded 3D flaps!)
    if (hits[0].uv) {
      const u = THREE.MathUtils.clamp(hits[0].uv.x - 0.5, -0.5, 0.5);
      const v = THREE.MathUtils.clamp(hits[0].uv.y - 0.5, -0.5, 0.5);
      return [Number(u.toFixed(3)), Number(v.toFixed(3))];
    }

    const localPt = mesh.worldToLocal(hits[0].point.clone());
    const u = THREE.MathUtils.clamp(localPt.x / Math.max(0.2, sheet.width), -0.5, 0.5);
    const v = THREE.MathUtils.clamp(localPt.z / Math.max(0.2, sheet.height), -0.5, 0.5);
    return [Number(u.toFixed(3)), Number(v.toFixed(3))];
  }

  public raycastAnySheet(ndcX: number, ndcY: number): SheetRaycastHit | null {
    if (!this.currentModel || !this.currentBlueprint) return null;
    const meshes = Array.from(this.currentModel.sheetMeshes.values()).filter((m) => m.visible);
    if (meshes.length === 0) return null;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);
    const hits = raycaster.intersectObjects(meshes, false);
    if (hits.length === 0) return null;

    const hit = hits[0];
    const sheetId = hit.object.userData.sheetId as string | undefined;
    if (!sheetId) return null;

    let uv: [number, number] = [0, 0];
    if (hit.uv) {
      uv = [
        Number(THREE.MathUtils.clamp(hit.uv.x - 0.5, -0.5, 0.5).toFixed(3)),
        Number(THREE.MathUtils.clamp(hit.uv.y - 0.5, -0.5, 0.5).toFixed(3)),
      ];
    }

    return {
      sheetId,
      uv,
      worldPoint: hit.point.clone(),
    };
  }

  public update(dt: number): void {
    if (this.mode === 'menu') {
      this.autoRotateAngle += dt * 0.42;
      this.modelContainer.rotation.y = this.autoRotateAngle;
      this.camera.lookAt(0, 0.55, 0);
    } else {
      this.controls.update();
    }
  }

  public resize(aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }
}
