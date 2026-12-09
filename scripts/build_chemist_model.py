#!/usr/bin/env python3
"""
PHANTOM VESSEL — CHEMIST 3D Model Generator (Blender Headless)
Generates UV-unwrapped cel-shaded .glb model for CHEMIST:
- weapon_chemkit.glb (CHEMIST: kids science kit tray with glowing red/blue/green flasks, test tubes & ReleaseGroup molecular rings)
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


def add_uv(obj, smooth=False):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.02)
    bpy.ops.object.mode_set(mode='OBJECT')
    for poly in obj.data.polygons:
        poly.use_smooth = smooth
    obj.select_set(False)


def create_empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    e.location = loc
    if parent:
        e.parent = parent
    return e


def create_box(name, loc, scale, mat, rot=(0, 0, 0), parent=None, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        mod = obj.modifiers.new("Bevel", 'BEVEL')
        mod.width = bevel
        mod.segments = 2
        bpy.ops.object.modifier_apply(modifier="Bevel")
    obj.data.materials.append(mat)
    add_uv(obj, smooth=False)
    if parent:
        obj.parent = parent
    return obj


def create_cyl(name, loc, radius, depth, mat, verts=12, rot=(0, 0, 0), parent=None, smooth=True):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    add_uv(obj, smooth=smooth)
    if parent:
        obj.parent = parent
    return obj


def create_cone(name, loc, r1, r2, depth, mat, verts=14, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    add_uv(obj, smooth=True)
    if parent:
        obj.parent = parent
    return obj


def export_glb(filename):
    path = os.path.join(OUTPUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        export_lights=False,
        export_cameras=False,
        export_apply=True,
        export_image_format='AUTO',
    )
    print(f"Exported {path}")


def build_weapon_chemkit():
    clear_scene()
    root = create_empty("WeaponChemKit")

    m_white = make_mat("ChemWhite", (0.95, 0.97, 0.99, 1.0), roughness=0.35)
    m_dark = make_mat("ChemDark", (0.12, 0.16, 0.22, 1.0), roughness=0.45)
    m_glass = make_mat("ChemGlass", (0.85, 0.96, 1.0, 1.0), roughness=0.15, alpha=0.48)
    m_red = make_mat("ChemRed", (0.95, 0.22, 0.45, 1.0), emission=(0.95, 0.18, 0.42, 1.0), emission_strength=1.8)
    m_blue = make_mat("ChemBlue", (0.13, 0.83, 0.93, 1.0), emission=(0.13, 0.83, 0.93, 1.0), emission_strength=1.8)
    m_green = make_mat("ChemGreen", (0.52, 0.88, 0.12, 1.0), emission=(0.52, 0.88, 0.12, 1.0), emission_strength=1.8)

    # White & dark-slate kids science kit tray / portable rack
    create_box("KitBase", (0, 0, 0.08), (0.48, 0.34, 0.10), m_white, parent=root, bevel=0.015)
    create_box("KitRim", (0, 0, 0.14), (0.50, 0.36, 0.03), m_dark, parent=root, bevel=0.008)
    # Test-tube rack bridge
    create_box("RackPostL", (-0.18, -0.06, 0.28), (0.04, 0.04, 0.28), m_dark, parent=root)
    create_box("RackPostR", (0.18, -0.06, 0.28), (0.04, 0.04, 0.28), m_dark, parent=root)
    create_box("RackBar", (0, -0.06, 0.34), (0.40, 0.08, 0.03), m_white, parent=root)

    # 3 colorful glowing test tubes in back rack (Red, Blue, Green)
    for idx, (tx, mat) in enumerate(((-0.11, m_red), (0.0, m_blue), (0.11, m_green))):
        create_cyl(f"TubeLiquid_{idx}", (tx, -0.06, 0.27), 0.032, 0.22, mat, verts=10, parent=root)
        create_cyl(f"TubeGlass_{idx}", (tx, -0.06, 0.32), 0.038, 0.34, m_glass, verts=10, parent=root)
        create_cyl(f"TubeCork_{idx}", (tx, -0.06, 0.50), 0.042, 0.04, m_dark, verts=10, parent=root)

    # Front conical Erlenmeyer flask filled with bright lime-green reagent
    create_cone("FlaskLiquid", (0.0, 0.09, 0.22), 0.12, 0.055, 0.16, m_green, verts=14, parent=root)
    create_cone("FlaskGlass", (0.0, 0.09, 0.26), 0.135, 0.048, 0.26, m_glass, verts=14, parent=root)
    create_cyl("FlaskNeck", (0.0, 0.09, 0.43), 0.048, 0.12, m_glass, verts=12, parent=root)
    create_cyl("FlaskRim", (0.0, 0.09, 0.49), 0.06, 0.025, m_white, verts=12, parent=root)

    # ReleaseGroup: 3 orbiting glowing reagent spheres (molecular orbitals!)
    rel = create_empty("ReleaseGroup", parent=root)
    for i, mat in enumerate((m_red, m_blue, m_green)):
        ang = i * (2.0 * math.pi / 3.0)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.085, location=(math.cos(ang) * 0.42, math.sin(ang) * 0.42, 0.36))
        orb = bpy.context.active_object
        orb.name = f"ReagentOrb_{i}"
        orb.data.materials.append(mat)
        add_uv(orb, smooth=True)
        orb.parent = rel

    export_glb("weapon_chemkit.glb")


if __name__ == "__main__":
    build_weapon_chemkit()
    print("CHEMIST 3D model built successfully.")
