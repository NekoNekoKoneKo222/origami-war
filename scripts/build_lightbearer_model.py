#!/usr/bin/env python3
"""
PHANTOM VESSEL — LIGHTBEARER 3D Weapon Model Generator (Blender Headless)
Generates UV-unwrapped cel-shaded .glb model:
weapon_stellarlantern.glb (LIGHTBEARER: Large glowing Stellar Lantern with warm golden orb,
star-core filament, navy-purple ornate cap & filigree base, and ReleaseGroup celestial star rings)
"""

import bpy
import math
import os

OUTPUT_DIR = "/workspace/assets/models"
os.makedirs(OUTPUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, roughness=0.35, metallic=0.1, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = 'BLEND'
    if emission is not None and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_uv(obj, smooth=True):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.02)
    bpy.ops.object.mode_set(mode='OBJECT')
    for poly in obj.data.polygons:
        poly.use_smooth = smooth
    obj.select_set(False)


def create_empty(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    e.location = loc
    e.rotation_euler = rot
    if parent:
        e.parent = parent
    return e


def create_sphere(name, loc, radius, mat, segs=18, rings=12, scale=(1, 1, 1), parent=None, smooth=True):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    add_uv(obj, smooth=smooth)
    if parent:
        obj.parent = parent
    return obj


def create_cyl(name, loc, radius, depth, mat, verts=16, rot=(0, 0, 0), parent=None, smooth=True):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    add_uv(obj, smooth=smooth)
    if parent:
        obj.parent = parent
    return obj


def create_cone(name, loc, r1, r2, depth, mat, verts=12, rot=(0, 0, 0), parent=None, smooth=False):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    add_uv(obj, smooth=smooth)
    if parent:
        obj.parent = parent
    return obj


def create_torus(name, loc, major_r, minor_r, mat, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=24,
        minor_segments=10,
        major_radius=major_r,
        minor_radius=minor_r,
        location=loc,
        rotation=rot,
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    add_uv(obj, smooth=True)
    if parent:
        obj.parent = parent
    return obj


def export_glb(filepath):
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        export_yup=True,
        export_materials='EXPORT',
        export_texcoords=True,
        export_normals=True,
        export_lights=False,
    )


def build_stellar_lantern():
    clear_scene()
    root = create_empty("StellarLanternRoot")

    mat_globe = make_mat(
        "LanternGlobeMat",
        (1.0, 0.88, 0.34, 1.0),
        roughness=0.14,
        metallic=0.0,
        emission=(1.0, 0.84, 0.28, 1.0),
        emission_strength=1.7,
        alpha=0.92,
    )
    mat_core = make_mat(
        "LanternCoreMat",
        (1.0, 0.98, 0.78, 1.0),
        roughness=0.1,
        metallic=0.0,
        emission=(1.0, 0.95, 0.65, 1.0),
        emission_strength=3.2,
    )
    mat_navy = make_mat("LanternNavyMat", (0.11, 0.15, 0.32, 1.0), roughness=0.4, metallic=0.35)
    mat_purple = make_mat("LanternPurpleMat", (0.36, 0.23, 0.58, 1.0), roughness=0.38, metallic=0.25)
    mat_gold = make_mat(
        "LanternGoldMat",
        (0.95, 0.76, 0.24, 1.0),
        roughness=0.28,
        metallic=0.65,
        emission=(0.95, 0.72, 0.18, 1.0),
        emission_strength=0.25,
    )
    mat_star = make_mat(
        "LanternStarMat",
        (1.0, 0.92, 0.45, 1.0),
        roughness=0.15,
        metallic=0.0,
        emission=(1.0, 0.88, 0.36, 1.0),
        emission_strength=2.4,
    )

    # Large warm crystal lantern globe (generously sized for the small traveler)
    create_sphere("LanternGlobe", (0, 0, 0.04), 0.34, mat_globe, segs=18, rings=12, scale=(1.0, 1.0, 1.08), parent=root)

    # Inner glowing star-core filament
    create_sphere("LanternCore", (0, 0, 0.04), 0.14, mat_core, segs=10, rings=8, parent=root)
    create_cone("CoreStarTop", (0, 0, 0.16), 0.055, 0.0, 0.14, mat_core, verts=4, parent=root)
    create_cone("CoreStarBot", (0, 0, -0.08), 0.055, 0.0, 0.14, mat_core, verts=4, rot=(math.pi, 0, 0), parent=root)

    # Ornate bottom brass-gold & navy base pedestal
    create_cyl("BaseCollar", (0, 0, -0.32), 0.18, 0.09, mat_gold, verts=12, parent=root)
    create_cone("BasePedestal", (0, 0, -0.40), 0.22, 0.15, 0.10, mat_navy, verts=12, parent=root)
    create_torus("BaseRing", (0, 0, -0.35), 0.19, 0.024, mat_gold, parent=root)

    # Ornate top navy-purple celestial cap & brass ring handle
    create_cone("TopCap", (0, 0, 0.42), 0.22, 0.08, 0.15, mat_navy, verts=12, parent=root)
    create_cyl("TopRim", (0, 0, 0.35), 0.23, 0.045, mat_purple, verts=12, parent=root)
    create_torus("TopTrim", (0, 0, 0.35), 0.235, 0.022, mat_gold, parent=root)
    create_torus("HandleRing", (0, 0, 0.56), 0.10, 0.02, mat_gold, rot=(math.pi / 2, 0, 0), parent=root)

    # 4 vertical brass-gold lantern frame ribs cradling the orb
    for i in range(4):
        ang = i * (math.pi / 2) + math.pi / 4
        rx = math.cos(ang) * 0.34
        ry = math.sin(ang) * 0.34
        create_cyl(
            f"LanternRib_{i}",
            (rx, ry, 0.03),
            0.02,
            0.66,
            mat_gold,
            verts=8,
            parent=root,
        )

    # ReleaseGroup: celestial star orbiters and halo ring for THE LAST SUN
    rel = create_empty("ReleaseGroup", (0, 0, 0.04), parent=root)
    create_torus("ReleaseHalo", (0, 0, 0), 0.54, 0.018, mat_star, rot=(math.radians(18), 0, 0), parent=rel)
    for i in range(6):
        ang = i * (math.pi / 3)
        sx = math.cos(ang) * 0.54
        sy = math.sin(ang) * 0.54
        sz = math.sin(ang * 2) * 0.12
        create_sphere(f"ReleaseStar_{i}", (sx, sy, sz), 0.055, mat_star, segs=8, rings=6, parent=rel)

    out_path = os.path.join(OUTPUT_DIR, "weapon_stellarlantern.glb")
    export_glb(out_path)
    print(f"[build_lightbearer_model] Exported {out_path}")


if __name__ == "__main__":
    build_stellar_lantern()
