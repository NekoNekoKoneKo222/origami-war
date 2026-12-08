#!/usr/bin/env python3
"""
PHANTOM VESSEL — Creative World Update Weapon Model Generator (Blender Headless)
Generates UV-unwrapped cel-shaded .glb models for the 3 new DREAM WEAPONs:
- weapon_flipbook.glb (ANIMATION: yellow & black flipbook + pencil + ReleaseGroup cel frames)
- weapon_headphones.glb (MUSICIAN: purple/cyan/black headphones + ReleaseGroup holo speakers)
- weapon_blocks.glb (CONSTRUCTION: orange/yellow giant toy-block hammer + ReleaseGroup blueprint blocks)
"""

import bpy
import math
import os

OUTPUT_DIR = "/workspace/assets/models"
os.makedirs(OUTPUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, roughness=0.45, metallic=0.05, emission=None, emission_strength=0.0, alpha=1.0):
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


def create_cone(name, loc, r1, r2, depth, mat, verts=10, rot=(0, 0, 0), parent=None):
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


def build_weapon_flipbook():
    clear_scene()
    root = create_empty("WeaponFlipbook")

    m_yellow = make_mat("FlipYellow", (0.98, 0.80, 0.08, 1.0), roughness=0.4)
    m_black = make_mat("FlipBlack", (0.09, 0.09, 0.12, 1.0), roughness=0.45)
    m_paper = make_mat("FlipPaper", (0.98, 0.97, 0.92, 1.0), roughness=0.6)
    m_wood = make_mat("PencilWood", (0.90, 0.72, 0.48, 1.0), roughness=0.5)
    m_glow = make_mat("FlipGlow", (0.99, 0.88, 0.25, 1.0), emission=(1.0, 0.85, 0.12, 1.0), emission_strength=2.0, alpha=0.85)

    # Flipbook cover & spine
    create_box("CoverBottom", (0, 0, 0), (0.34, 0.44, 0.03), m_yellow, parent=root, bevel=0.008)
    create_box("Spine", (0, -0.20, 0.045), (0.35, 0.05, 0.10), m_black, parent=root, bevel=0.008)
    create_box("PagesBase", (0, 0.01, 0.045), (0.31, 0.39, 0.065), m_paper, parent=root)
    # Fanned top pages for flipbook silhouette
    create_box("PageFan1", (0, 0.04, 0.095), (0.31, 0.37, 0.012), m_paper, rot=(0.24, 0, 0), parent=root)
    create_box("PageFan2", (0, 0.06, 0.135), (0.31, 0.36, 0.012), m_paper, rot=(0.48, 0, 0), parent=root)
    # Sketch ink marks on top page
    create_box("SketchMark", (0, 0.08, 0.15), (0.16, 0.16, 0.014), m_black, rot=(0.48, 0, 0.3), parent=root)
    # Giant yellow pencil tucked beside flipbook
    create_cyl("PencilBody", (0.24, 0.02, 0.06), 0.032, 0.56, m_yellow, verts=6, rot=(math.radians(90), 0, 0), parent=root, smooth=False)
    create_cone("PencilTipWood", (0.24, 0.34, 0.06), 0.032, 0.008, 0.09, m_wood, verts=6, rot=(math.radians(-90), 0, 0), parent=root)
    create_cone("PencilLead", (0.24, 0.39, 0.06), 0.010, 0.001, 0.035, m_black, verts=6, rot=(math.radians(-90), 0, 0), parent=root)

    # ReleaseGroup: glowing comic cel frames & action spikes
    rel = create_empty("ReleaseGroup", parent=root)
    for i in range(4):
        ang = i * math.pi * 0.5 + math.pi * 0.25
        create_box(
            f"CelFrame_{i}",
            (math.cos(ang) * 0.42, math.sin(ang) * 0.42, 0.12),
            (0.24, 0.18, 0.018),
            m_glow,
            rot=(0.3, 0.2, ang),
            parent=rel,
        )

    export_glb("weapon_flipbook.glb")


def build_weapon_headphones():
    clear_scene()
    root = create_empty("WeaponHeadphones")

    m_purple = make_mat("MusPurple", (0.55, 0.24, 0.94, 1.0), roughness=0.35, metallic=0.15)
    m_cyan = make_mat("MusCyan", (0.13, 0.83, 0.93, 1.0), emission=(0.13, 0.83, 0.93, 1.0), emission_strength=1.8)
    m_black = make_mat("MusBlack", (0.08, 0.09, 0.15, 1.0), roughness=0.4, metallic=0.2)
    m_holo = make_mat("MusHolo", (0.68, 0.35, 0.98, 1.0), emission=(0.68, 0.35, 0.98, 1.0), emission_strength=2.2, alpha=0.78)

    # Headband arch built from angled segments
    for i in range(7):
        t = (i / 6.0) * math.pi
        x = math.cos(t) * 0.26
        z = math.sin(t) * 0.26 + 0.12
        create_box(f"Band_{i}", (x, 0, z), (0.08, 0.075, 0.045), m_black, rot=(0, t - math.pi * 0.5, 0), parent=root, bevel=0.008)

    # Ear cups (Left & Right)
    for side, sx in (("L", -0.26), ("R", 0.26)):
        create_cyl(f"CupOuter_{side}", (sx, 0, 0.06), 0.14, 0.10, m_purple, verts=16, rot=(0, math.radians(90), 0), parent=root)
        create_cyl(f"CupCushion_{side}", (sx * 0.84, 0, 0.06), 0.13, 0.05, m_black, verts=16, rot=(0, math.radians(90), 0), parent=root)
        create_cyl(f"CupRing_{side}", (sx * 1.16, 0, 0.06), 0.105, 0.025, m_cyan, verts=16, rot=(0, math.radians(90), 0), parent=root)

    # ReleaseGroup: floating holographic speaker cones & soundwave bars
    rel = create_empty("ReleaseGroup", parent=root)
    for side, sx in (("L", -0.52), ("R", 0.52)):
        create_cone(f"HoloSpeaker_{side}", (sx, 0.08, 0.14), 0.08, 0.22, 0.22, m_holo, verts=14, rot=(0, math.radians(90 if sx > 0 else -90), 0), parent=rel)
    for i in range(5):
        h = 0.12 + (i % 3) * 0.09
        create_box(f"EqBar_{i}", ((i - 2) * 0.11, 0.22, 0.28 + h * 0.5), (0.05, 0.03, h), m_cyan, parent=rel)

    export_glb("weapon_headphones.glb")


def build_weapon_blocks():
    clear_scene()
    root = create_empty("WeaponBlocks")

    m_orange = make_mat("ConstOrange", (0.98, 0.45, 0.09, 1.0), roughness=0.35)
    m_yellow = make_mat("ConstYellow", (0.98, 0.80, 0.08, 1.0), roughness=0.35)
    m_dark = make_mat("ConstDark", (0.16, 0.18, 0.22, 1.0), roughness=0.5)
    m_holo = make_mat("ConstHolo", (0.98, 0.72, 0.18, 1.0), emission=(0.98, 0.65, 0.12, 1.0), emission_strength=1.9, alpha=0.72)

    # Hammer handle (blocky grip)
    create_box("Handle", (0, 0, 0.42), (0.11, 0.11, 0.92), m_dark, parent=root, bevel=0.012)
    create_box("GripYellow", (0, 0, 0.14), (0.135, 0.135, 0.28), m_yellow, parent=root, bevel=0.01)

    # Giant interlocking toy-block hammer head
    create_box("HeadCore", (0, 0, 0.96), (0.38, 0.68, 0.36), m_orange, parent=root, bevel=0.018)
    create_box("HeadStripe", (0, 0, 0.96), (0.40, 0.22, 0.38), m_yellow, parent=root, bevel=0.012)

    # Toy block studs on top and faces of hammer head
    for sx in (-0.10, 0.10):
        for sy in (-0.22, 0.0, 0.22):
            create_cyl(f"StudTop_{sx:.2f}_{sy:.2f}", (sx, sy, 1.165), 0.055, 0.055, m_yellow, verts=12, parent=root)
    for sx in (-0.09, 0.09):
        for sz in (0.87, 1.05):
            create_cyl(f"StudF_{sx:.2f}_{sz:.2f}", (sx, 0.365, sz), 0.052, 0.05, m_orange, verts=12, rot=(math.radians(90), 0, 0), parent=root)
            create_cyl(f"StudB_{sx:.2f}_{sz:.2f}", (sx, -0.365, sz), 0.052, 0.05, m_orange, verts=12, rot=(math.radians(90), 0, 0), parent=root)

    # ReleaseGroup: floating holographic blueprint blocks orbiting hammer head
    rel = create_empty("ReleaseGroup", parent=root)
    for i in range(4):
        ang = i * math.pi * 0.5
        create_box(
            f"HoloBlock_{i}",
            (math.cos(ang) * 0.45, math.sin(ang) * 0.45, 0.98),
            (0.16, 0.16, 0.16),
            m_holo,
            rot=(0.4, 0.4, ang),
            parent=rel,
        )

    export_glb("weapon_blocks.glb")


if __name__ == "__main__":
    build_weapon_flipbook()
    build_weapon_headphones()
    build_weapon_blocks()
    print("Creative World Update weapon models built successfully.")
