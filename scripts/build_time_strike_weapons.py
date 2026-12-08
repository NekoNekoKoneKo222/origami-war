#!/usr/bin/env python3
"""
PHANTOM VESSEL — Time & Strike Update Weapon Model Generator (Blender Headless)
Generates UV-unwrapped cel-shaded .glb models for the 2 new DREAM WEAPONs:
- weapon_bowling.glb (BOWLER: glossy red/black bowling ball with finger holes & orange swirl + ReleaseGroup bumpers/pins)
- weapon_pocketwatch.glb (CHRONOS: ornate gold & deep-green pocket watch with chain & dial + ReleaseGroup gears/clock-blades)
"""

import bpy
import math
import os

OUTPUT_DIR = "/workspace/assets/models"
os.makedirs(OUTPUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, roughness=0.4, metallic=0.1, emission=None, emission_strength=0.0, alpha=1.0):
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


def create_cyl(name, loc, radius, depth, mat, verts=16, rot=(0, 0, 0), parent=None, smooth=True):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    add_uv(obj, smooth=smooth)
    if parent:
        obj.parent = parent
    return obj


def create_sphere(name, loc, radius, mat, segs=18, rings=12, parent=None, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    add_uv(obj, smooth=True)
    if parent:
        obj.parent = parent
    return obj


def create_torus(name, loc, major_r, minor_r, mat, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=20,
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


def build_weapon_bowling():
    clear_scene()
    root = create_empty("WeaponBowling")

    m_red = make_mat("BowlRed", (0.88, 0.14, 0.16, 1.0), roughness=0.18, metallic=0.15)
    m_black = make_mat("BowlBlack", (0.08, 0.08, 0.10, 1.0), roughness=0.35, metallic=0.1)
    m_orange = make_mat("BowlOrangeGlow", (0.98, 0.45, 0.09, 1.0), emission=(0.98, 0.45, 0.09, 1.0), emission_strength=2.2)
    m_white = make_mat("PinWhite", (0.96, 0.96, 0.98, 1.0), roughness=0.3)
    m_holo = make_mat("BowlHolo", (0.98, 0.35, 0.12, 1.0), emission=(0.98, 0.38, 0.12, 1.0), emission_strength=1.9, alpha=0.75)

    # Main glossy crimson bowling ball
    create_sphere("BowlingBallCore", (0, 0, 0.24), 0.24, m_red, segs=20, rings=14, parent=root)
    # Equatorial energy swirl stripe
    create_torus("SpinBelt", (0, 0, 0.24), 0.242, 0.024, m_orange, rot=(math.radians(22), math.radians(15), 0), parent=root)
    # 3 classic bowling finger holes on upper-front face
    for idx, (hx, hy, hz) in enumerate([(-0.055, 0.18, 0.38), (0.055, 0.18, 0.38), (0.0, 0.22, 0.29)]):
        create_cyl(f"FingerHole_{idx}", (hx, hy, hz), 0.028, 0.03, m_black, verts=12, rot=(math.radians(65), 0, 0), parent=root)

    # ReleaseGroup: glowing neon bumper ring + orbiting mini pins
    rel = create_empty("ReleaseGroup", parent=root)
    create_torus("NeonBumperRing", (0, 0, 0.24), 0.42, 0.026, m_holo, rot=(0, 0, 0), parent=rel)
    for i in range(3):
        ang = i * (2 * math.pi / 3)
        px = math.cos(ang) * 0.44
        py = math.sin(ang) * 0.44
        create_cyl(f"MiniPinBody_{i}", (px, py, 0.24), 0.042, 0.20, m_white, verts=10, parent=rel)
        create_cyl(f"MiniPinStripe_{i}", (px, py, 0.31), 0.032, 0.03, m_red, verts=10, parent=rel)
        create_sphere(f"MiniPinHead_{i}", (px, py, 0.36), 0.034, m_white, segs=10, rings=8, parent=rel)

    export_glb("weapon_bowling.glb")


def build_weapon_pocketwatch():
    clear_scene()
    root = create_empty("WeaponPocketwatch")

    m_gold = make_mat("ChronosGold", (0.92, 0.72, 0.14, 1.0), roughness=0.22, metallic=0.82)
    m_green = make_mat("ChronosGreen", (0.08, 0.32, 0.18, 1.0), roughness=0.35, metallic=0.25)
    m_black = make_mat("ChronosBlack", (0.07, 0.08, 0.10, 1.0), roughness=0.4, metallic=0.3)
    m_face = make_mat("ChronosFace", (0.98, 0.94, 0.78, 1.0), emission=(0.98, 0.85, 0.35, 1.0), emission_strength=1.1)
    m_glow = make_mat("ChronosGlow", (0.98, 0.80, 0.16, 1.0), emission=(0.98, 0.78, 0.14, 1.0), emission_strength=2.4, alpha=0.82)

    # Ornate pocket watch body (flat disc facing forward)
    create_cyl("WatchCase", (0, 0, 0.24), 0.22, 0.08, m_gold, verts=24, rot=(math.radians(90), 0, 0), parent=root)
    create_cyl("WatchBackGreen", (0, -0.042, 0.24), 0.19, 0.015, m_green, verts=24, rot=(math.radians(90), 0, 0), parent=root)
    create_cyl("WatchFace", (0, 0.042, 0.24), 0.185, 0.012, m_face, verts=24, rot=(math.radians(90), 0, 0), parent=root)
    create_torus("WatchBezel", (0, 0.04, 0.24), 0.20, 0.024, m_gold, rot=(math.radians(90), 0, 0), parent=root)

    # Crown & chain bow at top
    create_cyl("WatchCrown", (0, 0, 0.48), 0.036, 0.07, m_gold, verts=12, parent=root)
    create_torus("WatchBow", (0, 0, 0.55), 0.065, 0.015, m_gold, rot=(math.radians(90), 0, 0), parent=root)

    # Clock hands on watch face (Hour, Minute, Second)
    create_box("HandHour", (0.03, 0.055, 0.28), (0.022, 0.01, 0.10), m_black, rot=(0, -0.5, 0), parent=root)
    create_box("HandMinute", (-0.04, 0.058, 0.29), (0.016, 0.01, 0.14), m_black, rot=(0, 0.8, 0), parent=root)
    create_box("HandSecond", (0.0, 0.061, 0.19), (0.010, 0.008, 0.15), m_green, rot=(0, 2.7, 0), parent=root)

    # ReleaseGroup: glowing golden gear ring + orbiting clock-hand dream blades
    rel = create_empty("ReleaseGroup", parent=root)
    create_torus("TimeGearRing", (0, 0, 0.24), 0.44, 0.022, m_glow, rot=(math.radians(90), 0, 0), parent=rel)
    for i in range(8):
        ang = i * (math.pi / 4)
        gx = math.cos(ang) * 0.48
        gz = 0.24 + math.sin(ang) * 0.48
        create_box(f"GearTooth_{i}", (gx, 0, gz), (0.06, 0.03, 0.06), m_gold, rot=(0, ang, 0), parent=rel)
    # Floating miniature clock-hand dream sword beside watch
    create_box("DreamClockBlade", (0.36, 0.06, 0.34), (0.045, 0.018, 0.52), m_glow, rot=(0, 0.22, 0), parent=rel)

    export_glb("weapon_pocketwatch.glb")


if __name__ == "__main__":
    build_weapon_bowling()
    build_weapon_pocketwatch()
    print("Time & Strike Update weapon models built successfully.")
