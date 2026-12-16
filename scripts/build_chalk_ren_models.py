#!/usr/bin/env python3
"""
PHANTOM VESSEL — CHALK & REN 3D Weapon Model Generator (Blender Headless)
Generates UV-unwrapped cel-shaded .glb models:
1. weapon_chalk.glb (CHALK: White Chalk stick with dark-green wrapper, dynamic ChalkStick mesh,
   chalk dust motes, and ReleaseGroup blackboard geometric orbiters)
2. weapon_flipphone.glb (REN: Heisei-retro red clamshell flip phone with hinged upper lid,
   lime-green LCD screen, keypad, extendable antenna, colorful charm strap, and ReleaseGroup signal rings)
"""

import bpy
import math
import os

OUTPUT_DIR = "/workspace/assets/models"
os.makedirs(OUTPUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, roughness=0.35, metallic=0.08, emission=None, emission_strength=0.0, alpha=1.0):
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


def create_box(name, loc, scale, mat, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    add_uv(obj, smooth=False)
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


def create_sphere(name, loc, radius, mat, parent=None, segs=10, rings=8):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    add_uv(obj, smooth=True)
    if parent:
        obj.parent = parent
    return obj


def create_torus(name, loc, major_r, minor_r, mat, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_r,
        minor_radius=minor_r,
        major_segments=20,
        minor_segments=8,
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


def build_weapon_chalk():
    clear_scene()
    root = create_empty("WeaponChalk")

    m_chalk = make_mat("ChalkWhite", (0.97, 0.98, 0.99, 1.0), roughness=0.88, metallic=0.0, emission=(0.95, 0.98, 1.0, 1.0), emission_strength=0.25)
    m_wrapper = make_mat("ChalkWrapperGreen", (0.12, 0.30, 0.23, 1.0), roughness=0.6, metallic=0.05)
    m_gold = make_mat("ChalkBandGold", (0.96, 0.78, 0.25, 1.0), roughness=0.35, metallic=0.35)
    m_wood = make_mat("BoardWood", (0.56, 0.36, 0.20, 1.0), roughness=0.65)
    m_dust = make_mat("ChalkDust", (1.0, 1.0, 1.0, 1.0), roughness=0.9, emission=(0.96, 0.99, 1.0, 1.0), emission_strength=1.4)
    m_board = make_mat("MiniBoard", (0.10, 0.27, 0.20, 1.0), roughness=0.75)

    # Dark green paper grip sleeve around base of chalk
    create_cyl("ChalkGrip", (0, 0, 0.14), 0.088, 0.28, m_wrapper, verts=16, parent=root)
    create_cyl("ChalkGripRing1", (0, 0, 0.06), 0.092, 0.022, m_gold, verts=16, parent=root)
    create_cyl("ChalkGripRing2", (0, 0, 0.24), 0.092, 0.022, m_gold, verts=16, parent=root)

    # Dynamic white chalk stick (scaled along Z at runtime based on chalkAmount!)
    stick_pivot = create_empty("ChalkStick", loc=(0, 0, 0.26), parent=root)
    create_cyl("ChalkStickBody", (0, 0, 0.26), 0.076, 0.52, m_chalk, verts=16, parent=stick_pivot)
    create_sphere("ChalkStickTip", (0, 0, 0.52), 0.074, m_chalk, parent=stick_pivot, segs=12, rings=8)

    # Floating chalk dust motes near the tip
    for i, pos in enumerate([
        (0.11, 0.04, 0.68),
        (-0.10, -0.05, 0.74),
        (0.04, -0.11, 0.80),
        (-0.06, 0.09, 0.60),
    ]):
        create_sphere(f"ChalkDust_{i}", pos, 0.022 + (i % 2) * 0.009, m_dust, parent=root)

    # ReleaseGroup: Orbiting blackboard geometric shapes + mini slate
    rel = create_empty("ReleaseGroup", parent=root)
    # Mini floating blackboard slate behind
    create_box("RelBoardFrame", (0, -0.34, 0.42), (0.48, 0.04, 0.34), m_wood, parent=rel)
    create_box("RelBoardSurface", (0, -0.315, 0.42), (0.42, 0.02, 0.28), m_board, parent=rel)
    # Orbiting chalk ring (Circle)
    create_torus("RelCircle", (0.36, 0.10, 0.48), 0.11, 0.018, m_dust, rot=(math.radians(60), 0, 0), parent=rel)
    # Orbiting chalk square
    create_box("RelSquare", (-0.36, 0.10, 0.44), (0.16, 0.03, 0.16), m_dust, rot=(0, math.radians(20), math.radians(30)), parent=rel)
    # Orbiting chalk star/diamond
    create_box("RelStarA", (0, 0.36, 0.58), (0.15, 0.03, 0.15), m_dust, rot=(0, 0, math.radians(45)), parent=rel)
    create_box("RelStarB", (0, 0.36, 0.58), (0.15, 0.03, 0.15), m_dust, rot=(0, 0, 0), parent=rel)

    export_glb("weapon_chalk.glb")


def build_weapon_flipphone():
    clear_scene()
    root = create_empty("WeaponFlipPhone")

    m_red = make_mat("FlipRed", (0.88, 0.11, 0.28, 1.0), roughness=0.22, metallic=0.28)
    m_red_dark = make_mat("FlipRedDark", (0.55, 0.06, 0.16, 1.0), roughness=0.35, metallic=0.20)
    m_silver = make_mat("FlipSilver", (0.82, 0.86, 0.90, 1.0), roughness=0.24, metallic=0.72)
    m_screen = make_mat("FlipScreenLime", (0.52, 0.80, 0.09, 1.0), roughness=0.15, emission=(0.52, 0.85, 0.12, 1.0), emission_strength=1.8)
    m_subscreen = make_mat("FlipSubScreen", (0.12, 0.18, 0.24, 1.0), roughness=0.18, emission=(0.88, 0.15, 0.32, 1.0), emission_strength=0.9)
    m_key = make_mat("FlipKey", (0.95, 0.97, 0.99, 1.0), roughness=0.40)
    m_lime = make_mat("FlipLimeGlow", (0.64, 0.90, 0.21, 1.0), roughness=0.20, emission=(0.64, 0.90, 0.21, 1.0), emission_strength=1.5)
    m_yellow = make_mat("StrapYellow", (0.98, 0.80, 0.12, 1.0), roughness=0.30, emission=(0.98, 0.80, 0.12, 1.0), emission_strength=0.6)
    m_cyan = make_mat("StrapCyan", (0.22, 0.74, 0.97, 1.0), roughness=0.30, emission=(0.22, 0.74, 0.97, 1.0), emission_strength=0.6)
    m_pink = make_mat("StrapPink", (0.96, 0.35, 0.65, 1.0), roughness=0.30, emission=(0.96, 0.35, 0.65, 1.0), emission_strength=0.6)

    # Lower body (keypad half)
    create_box("PhoneLowerBody", (0, 0, 0.16), (0.24, 0.055, 0.34), m_red, parent=root)
    create_box("PhoneLowerTrim", (0, 0.026, 0.16), (0.21, 0.012, 0.31), m_red_dark, parent=root)
    # D-pad + 3x3 numeric keys on lower half
    create_cyl("PhoneDPad", (0, 0.036, 0.25), 0.045, 0.014, m_silver, verts=14, rot=(math.radians(90), 0, 0), parent=root)
    for row in range(3):
        for col in range(3):
            kx = (col - 1) * 0.062
            kz = 0.06 + row * 0.052
            create_box(f"PhoneKey_{row}_{col}", (kx, 0.035, kz), (0.045, 0.012, 0.032), m_key, parent=root)

    # Silver Hinge cylinder at top of lower half
    create_cyl("PhoneHinge", (0, 0.005, 0.34), 0.034, 0.25, m_silver, verts=14, rot=(0, math.radians(90), 0), parent=root)

    # Hinged Upper Lid (angled open at ~145 deg so LCD faces forward/up, animated in renderer3d)
    lid_pivot = create_empty("PhoneUpperLid", loc=(0, 0.005, 0.34), rot=(math.radians(-22), 0, 0), parent=root)
    create_box("PhoneUpperBody", (0, 0, 0.18), (0.24, 0.048, 0.34), m_red, parent=lid_pivot)
    # Bright lime-green inner LCD screen (address book / crosstalk display)
    create_box("PhoneScreen", (0, 0.026, 0.18), (0.19, 0.012, 0.25), m_screen, parent=lid_pivot)
    # Outer sub-display on the back of the red lid
    create_box("PhoneSubScreen", (0, -0.026, 0.20), (0.14, 0.010, 0.10), m_subscreen, parent=lid_pivot)
    # Extendable silver antenna on top-right of upper lid
    create_cyl("PhoneAntennaStem", (0.09, -0.005, 0.42), 0.012, 0.20, m_silver, verts=10, parent=lid_pivot)
    create_sphere("PhoneAntennaTip", (0.09, -0.005, 0.53), 0.026, m_lime, parent=lid_pivot)

    # Colorful Heisei-retro phone strap dangling from side of hinge
    strap = create_empty("PhoneStrap", loc=(-0.13, 0, 0.31), parent=root)
    create_cyl("StrapCord", (-0.02, 0, -0.07), 0.008, 0.14, m_silver, verts=8, rot=(0, math.radians(15), 0), parent=strap)
    create_sphere("StrapBead1", (-0.04, 0.01, -0.15), 0.034, m_yellow, parent=strap)
    create_sphere("StrapBead2", (-0.06, -0.01, -0.22), 0.030, m_lime, parent=strap)
    create_sphere("StrapBead3", (-0.03, 0.02, -0.28), 0.032, m_cyan, parent=strap)
    create_box("StrapCharm", (-0.05, 0.0, -0.35), (0.065, 0.022, 0.065), m_pink, rot=(0, 0, math.radians(45)), parent=strap)

    # ReleaseGroup: Orbiting red & lime-green signal rings for CONNECTED WORLD
    rel = create_empty("ReleaseGroup", parent=root)
    create_torus("RelRingRed", (0, 0, 0.34), 0.42, 0.018, m_red, rot=(math.radians(65), math.radians(20), 0), parent=rel)
    create_torus("RelRingLime", (0, 0, 0.34), 0.48, 0.016, m_lime, rot=(math.radians(-55), math.radians(-25), 0), parent=rel)
    for i in range(4):
        ang = i * (math.pi * 0.5)
        mat_s = m_lime if i % 2 == 0 else m_red
        create_box(f"RelNode_{i}", (math.cos(ang) * 0.45, math.sin(ang) * 0.45, 0.36), (0.07, 0.07, 0.07), mat_s, rot=(0, 0, ang), parent=rel)

    export_glb("weapon_flipphone.glb")


if __name__ == "__main__":
    build_weapon_chalk()
    build_weapon_flipphone()
    print("CHALK & REN 3D weapon models built successfully.")
