#!/usr/bin/env python3
"""
PHANTOM VESSEL — CRUSHER 3D Model Generator (Blender Headless)
Generates UV-unwrapped cel-shaded .glb models for CRUSHER:
- weapon_toolbox.glb (CRUSHER: yellow/black/red toy toolbox + giant wrench & drill + ReleaseGroup factory gears)
- prop_demo_arm.glb (CRUSHER Ult: low-poly giant demolition claw arm for 「完全解体」)
"""

import bpy
import math
import os

OUTPUT_DIR = "/workspace/assets/models"
os.makedirs(OUTPUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, roughness=0.40, metallic=0.12, emission=None, emission_strength=0.0, alpha=1.0):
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


def build_weapon_toolbox():
    clear_scene()
    root = create_empty("WeaponToolbox")

    m_yellow = make_mat("ToolYellow", (0.98, 0.78, 0.06, 1.0), roughness=0.34)
    m_black = make_mat("ToolBlack", (0.09, 0.10, 0.14, 1.0), roughness=0.45, metallic=0.22)
    m_red = make_mat("ToolRed", (0.92, 0.18, 0.18, 1.0), roughness=0.34)
    m_steel = make_mat("ToolSteel", (0.72, 0.77, 0.84, 1.0), roughness=0.28, metallic=0.65)
    m_glow = make_mat("ToolGlow", (1.0, 0.76, 0.10, 1.0), emission=(1.0, 0.62, 0.08, 1.0), emission_strength=2.2, alpha=0.88)

    # Oversized fantasy giant wrench emerging from toy toolbox base!
    # Main Wrench Shaft
    create_box("WrenchShaft", (0, 0, 0.44), (0.14, 0.08, 0.88), m_steel, parent=root, bevel=0.012)
    create_box("WrenchGrip", (0, 0, 0.16), (0.17, 0.11, 0.28), m_red, parent=root, bevel=0.012)
    create_box("WrenchBand", (0, 0, 0.52), (0.16, 0.10, 0.14), m_yellow, parent=root, bevel=0.008)
    create_box("WrenchStripe", (0, 0, 0.52), (0.165, 0.105, 0.045), m_black, parent=root)

    # Giant C-shaped Wrench Head (two thick jaws + base collar)
    create_box("JawBase", (0, 0, 0.88), (0.44, 0.12, 0.16), m_steel, parent=root, bevel=0.014)
    create_box("JawLeft", (-0.17, 0, 1.08), (0.13, 0.12, 0.30), m_steel, rot=(0, math.radians(-10), 0), parent=root, bevel=0.012)
    create_box("JawRight", (0.17, 0, 1.08), (0.13, 0.12, 0.30), m_steel, rot=(0, math.radians(10), 0), parent=root, bevel=0.012)
    create_cyl("JawBolt", (0, 0, 0.88), 0.05, 0.15, m_yellow, verts=8, rot=(math.radians(90), 0, 0), parent=root)

    # Compact Red & Yellow Toy Toolbox clipped at lower shaft/side
    create_box("ToolboxBody", (0.20, 0.0, 0.34), (0.28, 0.20, 0.20), m_red, parent=root, bevel=0.014)
    create_box("ToolboxLid", (0.20, 0.0, 0.45), (0.29, 0.21, 0.05), m_yellow, parent=root, bevel=0.008)
    create_box("ToolboxLatch", (0.20, 0.105, 0.43), (0.07, 0.02, 0.05), m_black, parent=root)
    create_box("ToolboxHandle", (0.20, 0.0, 0.50), (0.14, 0.04, 0.04), m_black, parent=root)

    # ReleaseGroup: orbiting glowing gears & factory hazard beacons
    rel = create_empty("ReleaseGroup", parent=root)
    for i in range(4):
        ang = i * math.pi * 0.5 + math.pi * 0.25
        create_cyl(
            f"HoloGear_{i}",
            (math.cos(ang) * 0.46, math.sin(ang) * 0.46, 0.94),
            0.12,
            0.035,
            m_glow if i % 2 == 0 else m_red,
            verts=8,
            rot=(math.radians(90), 0, ang),
            parent=rel,
            smooth=False,
        )

    export_glb("weapon_toolbox.glb")


def build_prop_demo_arm():
    clear_scene()
    root = create_empty("GiantDemoArm")

    m_yellow = make_mat("ArmYellow", (0.98, 0.78, 0.05, 1.0), roughness=0.35)
    m_black = make_mat("ArmBlack", (0.10, 0.11, 0.14, 1.0), roughness=0.48, metallic=0.25)
    m_red = make_mat("ArmRed", (0.92, 0.16, 0.16, 1.0), roughness=0.35)
    m_steel = make_mat("ArmSteel", (0.68, 0.73, 0.80, 1.0), roughness=0.30, metallic=0.65)
    m_beacon = make_mat("ArmBeacon", (1.0, 0.28, 0.08, 1.0), emission=(1.0, 0.28, 0.08, 1.0), emission_strength=2.6)

    # Faces -Y in Blender -> +Z in Three.js
    # Heavy Hydraulic Base Turret
    create_box("ArmBase", (0, 1.2, 0.75), (1.8, 1.4, 1.1), m_black, parent=root, bevel=0.06)
    create_box("ArmTurret", (0, 1.0, 1.55), (1.5, 1.3, 0.75), m_yellow, parent=root, bevel=0.05)
    create_cyl("ArmBeacon", (0, 1.1, 2.15), 0.18, 0.32, m_beacon, verts=10, parent=root)

    # Giant Articulated Demolition Boom
    create_box("BoomMain", (0, -0.1, 2.05), (0.68, 2.5, 0.65), m_yellow, rot=(math.radians(16), 0, 0), parent=root, bevel=0.04)
    create_box("BoomStripe", (0, -0.1, 2.08), (0.72, 0.55, 0.68), m_black, rot=(math.radians(16), 0, 0), parent=root)
    create_cyl("JointPin", (0, -1.25, 1.72), 0.34, 0.92, m_red, verts=12, rot=(0, math.radians(90), 0), parent=root)

    # Giant Hydraulic Dismantling Claw / Shears (Left & Right pincer blades)
    create_box("ClawWrist", (0, -1.65, 1.45), (1.15, 0.95, 0.85), m_red, parent=root, bevel=0.05)
    create_box("PincerL", (-0.68, -2.65, 1.35), (0.36, 1.85, 0.58), m_steel, rot=(0, 0, math.radians(-18)), parent=root, bevel=0.03)
    create_box("PincerR", (0.68, -2.65, 1.35), (0.36, 1.85, 0.58), m_steel, rot=(0, 0, math.radians(18)), parent=root, bevel=0.03)
    create_box("PincerTipL", (-0.42, -3.55, 1.25), (0.28, 0.75, 0.45), m_yellow, rot=(0, 0, math.radians(24)), parent=root, bevel=0.02)
    create_box("PincerTipR", (0.42, -3.55, 1.25), (0.28, 0.75, 0.45), m_yellow, rot=(0, 0, math.radians(-24)), parent=root, bevel=0.02)

    export_glb("prop_demo_arm.glb")


if __name__ == "__main__":
    build_weapon_toolbox()
    build_prop_demo_arm()
    print("CRUSHER toolbox & demo arm models built successfully.")
