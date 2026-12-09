#!/usr/bin/env python3
"""
PHANTOM VESSEL — MOUSETRAP & SWITCH 3D Weapon Model Generator (Blender Headless)
Generates UV-unwrapped cel-shaded .glb models:
- weapon_toymousetrap.glb (MOUSETRAP: wooden/amber toy mousetrap with coiled brass spring, snap bail bar, cheese decoy & ReleaseGroup prank gears)
- weapon_redbutton.glb (SWITCH: metallic silver console housing with oversized glowing crimson push-button, cyan circuit rails & ReleaseGroup logic rings)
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


def create_cyl(name, loc, radius, depth, mat, verts=14, rot=(0, 0, 0), parent=None, smooth=True):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    add_uv(obj, smooth=smooth)
    if parent:
        obj.parent = parent
    return obj


def create_torus(name, loc, major_r, minor_r, mat, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=16,
        minor_segments=8,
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


def build_weapon_toymousetrap():
    clear_scene()
    root = create_empty("WeaponToyMousetrap")

    m_wood = make_mat("TrapAmberWood", (0.92, 0.62, 0.12, 1.0), roughness=0.4)
    m_charcoal = make_mat("TrapCharcoal", (0.14, 0.13, 0.15, 1.0), roughness=0.45)
    m_metal = make_mat("TrapSilver", (0.82, 0.85, 0.9, 1.0), roughness=0.25, metallic=0.75)
    m_orange = make_mat("TrapNeonOrange", (0.98, 0.45, 0.09, 1.0), emission=(0.98, 0.45, 0.09, 1.0), emission_strength=1.7)
    m_purple = make_mat("TrapNeonPurple", (0.66, 0.33, 0.97, 1.0), emission=(0.66, 0.33, 0.97, 1.0), emission_strength=1.6)
    m_cheese = make_mat("TrapCheese", (0.99, 0.82, 0.18, 1.0), roughness=0.35, emission=(0.98, 0.75, 0.12, 1.0), emission_strength=0.45)

    # Toy mousetrap board (amber wood + dark charcoal hazard rim)
    create_box("TrapBoard", (0, 0, 0.06), (0.46, 0.68, 0.08), m_wood, parent=root, bevel=0.015)
    create_box("TrapRimF", (0, 0.34, 0.06), (0.48, 0.04, 0.09), m_charcoal, parent=root)
    create_box("TrapRimB", (0, -0.34, 0.06), (0.48, 0.04, 0.09), m_charcoal, parent=root)

    # Coiled metal spring across the center
    create_cyl("SpringCore", (0, 0.0, 0.14), 0.045, 0.36, m_metal, rot=(0, math.pi / 2, 0), parent=root)
    for sx in (-0.11, -0.04, 0.04, 0.11):
        create_torus(f"SpringCoil_{sx}", (sx, 0.0, 0.14), 0.062, 0.015, m_orange, rot=(0, math.pi / 2, 0), parent=root)

    # Raised U-shaped snap bail bar (ready to snap!)
    create_cyl("BailLeft", (-0.18, -0.14, 0.25), 0.018, 0.34, m_metal, rot=(math.radians(52), 0, 0), parent=root)
    create_cyl("BailRight", (0.18, -0.14, 0.25), 0.018, 0.34, m_metal, rot=(math.radians(52), 0, 0), parent=root)
    create_cyl("BailTop", (0, -0.27, 0.35), 0.022, 0.38, m_orange, rot=(0, math.pi / 2, 0), parent=root)

    # Bait pedal + glowing toy cheese wedge on the front
    create_box("BaitPedal", (0, 0.19, 0.11), (0.20, 0.16, 0.03), m_charcoal, parent=root)
    create_box("CheeseWedge", (0, 0.19, 0.17), (0.15, 0.12, 0.09), m_cheese, rot=(0, 0, math.radians(14)), parent=root, bevel=0.01)

    # ReleaseGroup: orbiting neon purple & orange prank sparks
    rel = create_empty("ReleaseGroup", parent=root)
    for i, mat in enumerate((m_orange, m_purple, m_orange, m_purple)):
        ang = i * (math.pi / 2.0)
        create_box(
            f"PrankShard_{i}",
            (math.cos(ang) * 0.42, math.sin(ang) * 0.42, 0.28),
            (0.09, 0.09, 0.09),
            mat,
            rot=(0.4, 0.4, ang),
            parent=rel,
        )

    export_glb("weapon_toymousetrap.glb")


def build_weapon_redbutton():
    clear_scene()
    root = create_empty("WeaponRedButton")

    m_white = make_mat("SwitchWhite", (0.95, 0.97, 0.99, 1.0), roughness=0.3)
    m_silver = make_mat("SwitchSilver", (0.78, 0.82, 0.88, 1.0), roughness=0.22, metallic=0.8)
    m_dark = make_mat("SwitchDark", (0.12, 0.14, 0.18, 1.0), roughness=0.45)
    m_red = make_mat("SwitchCrimson", (0.94, 0.16, 0.18, 1.0), roughness=0.22, emission=(0.95, 0.12, 0.16, 1.0), emission_strength=1.9)
    m_cyan = make_mat("SwitchCyan", (0.13, 0.83, 0.93, 1.0), emission=(0.13, 0.83, 0.93, 1.0), emission_strength=1.8)
    m_amber = make_mat("SwitchAmber", (0.96, 0.62, 0.04, 1.0), emission=(0.96, 0.62, 0.04, 1.0), emission_strength=1.6)

    # Metallic silver & white control console base
    create_box("SwitchConsoleBase", (0, 0, 0.08), (0.50, 0.50, 0.16), m_white, parent=root, bevel=0.025)
    create_box("SwitchBezel", (0, 0, 0.17), (0.44, 0.44, 0.04), m_dark, parent=root, bevel=0.01)
    create_cyl("ButtonCollar", (0, 0, 0.21), 0.19, 0.06, m_silver, verts=18, parent=root)

    # Giant tempting glossy crimson push-button dome
    create_cyl("RedButtonStem", (0, 0, 0.27), 0.155, 0.12, m_red, verts=18, parent=root)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.155, location=(0, 0, 0.33))
    dome = bpy.context.active_object
    dome.name = "RedButtonDome"
    dome.scale = (1.0, 1.0, 0.45)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    dome.data.materials.append(m_red)
    add_uv(dome, smooth=True)
    dome.parent = root

    # Side electric cyan & amber relay terminals
    create_box("RelayPortL", (-0.27, 0, 0.10), (0.06, 0.24, 0.07), m_cyan, parent=root)
    create_box("RelayPortR", (0.27, 0, 0.10), (0.06, 0.24, 0.07), m_amber, parent=root)
    create_cyl("AntennaPost", (0, -0.22, 0.26), 0.018, 0.24, m_silver, verts=10, parent=root)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.042, location=(0, -0.22, 0.39))
    tip = bpy.context.active_object
    tip.name = "AntennaTip"
    tip.data.materials.append(m_cyan)
    add_uv(tip, smooth=True)
    tip.parent = root

    # ReleaseGroup: glowing cyan & amber logic-circuit ring
    rel = create_empty("ReleaseGroup", parent=root)
    create_torus("LogicRingOuter", (0, 0, 0.24), 0.40, 0.02, m_cyan, parent=rel)
    for i in range(3):
        ang = i * (2.0 * math.pi / 3.0)
        create_box(
            f"LogicNode_{i}",
            (math.cos(ang) * 0.40, math.sin(ang) * 0.40, 0.24),
            (0.08, 0.08, 0.08),
            m_amber if i % 2 == 0 else m_red,
            parent=rel,
        )

    export_glb("weapon_redbutton.glb")


def build_weapon_slimejar():
    clear_scene()
    root = create_empty("WeaponSlimeJar")

    m_glass = make_mat("SlimeGlass", (0.88, 0.98, 1.0, 1.0), roughness=0.12, alpha=0.42)
    m_mint = make_mat("SlimeMint", (0.22, 0.88, 0.62, 1.0), roughness=0.18, emission=(0.18, 0.85, 0.58, 1.0), emission_strength=1.25, alpha=0.82)
    m_pink = make_mat("SlimePink", (0.96, 0.45, 0.71, 1.0), roughness=0.2, emission=(0.96, 0.45, 0.71, 1.0), emission_strength=1.4)
    m_cyan = make_mat("SlimeCyan", (0.40, 0.91, 0.97, 1.0), roughness=0.2, emission=(0.40, 0.91, 0.97, 1.0), emission_strength=1.4)
    m_lid = make_mat("SlimeLid", (0.98, 0.98, 1.0, 1.0), roughness=0.28)

    # Clear cylindrical jar base & body
    create_cyl("JarBase", (0, 0, 0.03), 0.21, 0.05, m_lid, verts=18, parent=root)
    create_cyl("JarGlass", (0, 0, 0.26), 0.21, 0.44, m_glass, verts=18, parent=root)
    create_cyl("JarLidRim", (0, 0, 0.50), 0.225, 0.06, m_pink, verts=18, parent=root)
    create_cyl("JarLidTop", (0, 0, 0.54), 0.19, 0.03, m_lid, verts=18, parent=root)

    # Wobbly glowing mint-green slime blob inside the clear jar
    create_cyl("SlimeBody", (0, 0, 0.20), 0.175, 0.30, m_mint, verts=16, parent=root)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=10, radius=0.17, location=(0, 0, 0.34))
    blob = bpy.context.active_object
    blob.name = "SlimeTopBlob"
    blob.scale = (1.0, 1.0, 0.65)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    blob.data.materials.append(m_mint)
    add_uv(blob, smooth=True)
    blob.parent = root

    # Cute slime droplets & sparkles inside/around jar
    for idx, (bx, by, bz, r, mat) in enumerate((
        (0.08, 0.06, 0.24, 0.038, m_pink),
        (-0.08, -0.05, 0.18, 0.032, m_cyan),
        (0.02, -0.09, 0.30, 0.028, m_pink),
    )):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=r, location=(bx, by, bz))
        sp = bpy.context.active_object
        sp.name = f"SlimeSparkle_{idx}"
        sp.data.materials.append(mat)
        add_uv(sp, smooth=True)
        sp.parent = root

    # ReleaseGroup: orbiting translucent mint & pink slime droplets
    rel = create_empty("ReleaseGroup", parent=root)
    for i, mat in enumerate((m_mint, m_pink, m_cyan, m_mint)):
        ang = i * (math.pi / 2.0)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.075, location=(math.cos(ang) * 0.40, math.sin(ang) * 0.40, 0.30))
        d = bpy.context.active_object
        d.name = f"SlimeOrb_{i}"
        d.data.materials.append(mat)
        add_uv(d, smooth=True)
        d.parent = rel

    export_glb("weapon_slimejar.glb")


def build_weapon_blankcards():
    clear_scene()
    root = create_empty("WeaponBlankCards")

    m_card = make_mat("CardCream", (0.99, 0.98, 0.92, 1.0), roughness=0.35)
    m_indigo = make_mat("CardIndigo", (0.39, 0.40, 0.95, 1.0), emission=(0.39, 0.40, 0.95, 1.0), emission_strength=1.5)
    m_gold = make_mat("CardGold", (0.96, 0.68, 0.12, 1.0), roughness=0.22, metallic=0.8, emission=(0.96, 0.68, 0.12, 1.0), emission_strength=0.6)
    m_cyan = make_mat("CardCyan", (0.13, 0.83, 0.93, 1.0), emission=(0.13, 0.83, 0.93, 1.0), emission_strength=1.8)
    m_dark = make_mat("PenDark", (0.12, 0.14, 0.24, 1.0), roughness=0.4)

    # Fan of 3 blank fantasy cards with glowing indigo borders
    for idx, (ox, oz, rot_z) in enumerate(((-0.14, 0.0, 0.28), (0.0, 0.04, 0.0), (0.14, 0.0, -0.28))):
        create_box(f"BlankCard_{idx}", (ox, 0.0, 0.22 + oz), (0.22, 0.018, 0.32), m_card, rot=(0, 0, rot_z), parent=root, bevel=0.005)
        create_box(f"CardFrame_{idx}", (ox, 0.012, 0.22 + oz), (0.18, 0.008, 0.27), m_indigo, rot=(0, 0, rot_z), parent=root)

    # Golden fantasy fountain pen floating beside cards
    create_cyl("PenBody", (0.24, 0.08, 0.26), 0.028, 0.38, m_dark, verts=12, rot=(0.25, -0.35, 0), parent=root)
    create_cyl("PenBand", (0.24, 0.08, 0.30), 0.032, 0.05, m_gold, verts=12, rot=(0.25, -0.35, 0), parent=root)
    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=0.028, radius2=0.004, depth=0.10, location=(0.17, 0.04, 0.07), rotation=(0.25, -0.35, 0))
    nib = bpy.context.active_object
    nib.name = "PenNib"
    nib.data.materials.append(m_cyan)
    add_uv(nib, smooth=True)
    nib.parent = root

    # ReleaseGroup: orbiting holographic design cards
    rel = create_empty("ReleaseGroup", parent=root)
    for i, mat in enumerate((m_indigo, m_gold, m_cyan, m_indigo)):
        ang = i * (math.pi / 2.0)
        create_box(
            f"StudioCard_{i}",
            (math.cos(ang) * 0.44, math.sin(ang) * 0.44, 0.26),
            (0.14, 0.016, 0.20),
            mat,
            rot=(0.15, 0, ang),
            parent=rel,
        )

    export_glb("weapon_blankcards.glb")


def build_weapon_deckcase():
    clear_scene()
    root = create_empty("WeaponDeckCase")

    m_navy = make_mat("DeckNavy", (0.11, 0.10, 0.28, 1.0), roughness=0.35)
    m_gold = make_mat("DeckGold", (0.94, 0.72, 0.12, 1.0), roughness=0.22, metallic=0.82, emission=(0.94, 0.72, 0.12, 1.0), emission_strength=0.7)
    m_red = make_mat("DeckCrimson", (0.88, 0.16, 0.18, 1.0), emission=(0.88, 0.16, 0.18, 1.0), emission_strength=1.5)
    m_cyan = make_mat("DeckCyan", (0.22, 0.78, 0.98, 1.0), emission=(0.22, 0.78, 0.98, 1.0), emission_strength=1.7)
    m_card = make_mat("DeckCardEdge", (0.96, 0.97, 1.0, 1.0), roughness=0.3)

    # Ornate navy & gold deck case with glowing crimson clasp
    create_box("CaseBody", (0, 0, 0.20), (0.34, 0.24, 0.40), m_navy, parent=root, bevel=0.018)
    create_box("CaseTrimTop", (0, 0, 0.36), (0.36, 0.26, 0.05), m_gold, parent=root, bevel=0.008)
    create_box("CaseTrimBot", (0, 0, 0.04), (0.36, 0.26, 0.05), m_gold, parent=root, bevel=0.008)
    create_box("CaseClasp", (0, 0.13, 0.22), (0.10, 0.04, 0.12), m_red, parent=root, bevel=0.006)
    # Drawn glowing card emerging from the top of the deck case
    create_box("DrawnCard", (0, 0.0, 0.48), (0.22, 0.02, 0.30), m_card, rot=(0.12, 0, 0.08), parent=root)
    create_box("DrawnCardAura", (0, 0.015, 0.48), (0.18, 0.01, 0.24), m_cyan, rot=(0.12, 0, 0.08), parent=root)

    # ReleaseGroup: Duel Field holographic card halo
    rel = create_empty("ReleaseGroup", parent=root)
    create_torus("DuelHalo", (0, 0, 0.28), 0.42, 0.02, m_gold, parent=rel)
    for i in range(4):
        ang = i * (math.pi / 2.0)
        create_box(
            f"HoloCard_{i}",
            (math.cos(ang) * 0.42, math.sin(ang) * 0.42, 0.30),
            (0.14, 0.015, 0.20),
            m_cyan if i % 2 == 0 else m_red,
            rot=(0, 0, ang),
            parent=rel,
        )

    export_glb("weapon_deckcase.glb")


if __name__ == "__main__":
    build_weapon_toymousetrap()
    build_weapon_redbutton()
    build_weapon_slimejar()
    build_weapon_blankcards()
    build_weapon_deckcase()
    print("All 5 new 3D weapon models built successfully.")
