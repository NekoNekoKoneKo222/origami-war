#!/usr/bin/env python3
"""
PHANTOM VESSEL — Stylized Anime 3D Model Generator (Blender Headless)
Generates UV-unwrapped, low-poly yet high-craft cel-shaded .glb models:
- fighter.glb: 5.5-head anime streetwear humanoid with articulated limbs, hands/fingers, hoodie, sneakers
- weapon_phone.glb, weapon_umbrella.glb, weapon_stopsign.glb, weapon_paintbrush.glb, weapon_railway.glb
  (each with Normal everyday-item geometry + ReleaseGroup for Fantasy Release / 空想解放)
- prop_vending.glb, prop_traffic_light.glb, prop_planter.glb, prop_utility_pole.glb,
  prop_guardrail.glb, prop_car.glb, prop_train_giant.glb
"""

import bpy
import bmesh
import math
import os

OUTPUT_DIR = "/workspace/assets/models"
TEX_DIR = "/workspace/assets/textures"
os.makedirs(OUTPUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, roughness=0.55, metallic=0.05, emission=None, emission_strength=0.0, tex_file=None, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = 'BLEND'
    if emission is not None and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    if tex_file:
        full_path = os.path.join(TEX_DIR, tex_file)
        if os.path.exists(full_path):
            tex = nodes.new("ShaderNodeTexImage")
            tex.image = bpy.data.images.load(full_path, check_existing=True)
            links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


def add_uv_and_smooth(obj, smooth=False, uv_rect=None):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.02)
    if uv_rect is not None:
        # Remap UVs into a sub-rectangle (u0, v0, u1, v1) of an atlas
        bm = bmesh.from_edit_mesh(obj.data)
        uv_layer = bm.loops.layers.uv.verify()
        u0, v0, u1, v1 = uv_rect
        for face in bm.faces:
            for loop in face.loops:
                uv = loop[uv_layer].uv
                uv.x = u0 + uv.x * (u1 - u0)
                uv.y = v0 + uv.y * (v1 - v0)
        bmesh.update_edit_mesh(obj.data)
    bpy.ops.object.mode_set(mode='OBJECT')
    for poly in obj.data.polygons:
        poly.use_smooth = smooth
    obj.select_set(False)


def set_front_face_uv(obj, uv_rect=(0.0, 0.0, 1.0, 1.0)):
    """Project clean planar UVs onto -Y/+Y faces for flat graphics (screens, signs, vending front)."""
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bm = bmesh.from_edit_mesh(obj.data)
    uv_layer = bm.loops.layers.uv.verify()
    xs = [v.co.x for v in bm.verts]
    zs = [v.co.z for v in bm.verts]
    min_x, max_x = min(xs), max(xs)
    min_z, max_z = min(zs), max(zs)
    dx = max(1e-5, max_x - min_x)
    dz = max(1e-5, max_z - min_z)
    u0, v0, u1, v1 = uv_rect
    for face in bm.faces:
        for loop in face.loops:
            co = loop.vert.co
            u = (co.x - min_x) / dx
            v = (co.z - min_z) / dz
            loop[uv_layer].uv = (u0 + u * (u1 - u0), v0 + v * (v1 - v0))
    bmesh.update_edit_mesh(obj.data)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.select_set(False)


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


def create_empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    e.location = loc
    if parent:
        e.parent = parent
    return e


def create_box(name, loc, scale, mat, rot=(0, 0, 0), parent=None, bevel=0.0, uv_rect=None, smooth=False):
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
    add_uv_and_smooth(obj, smooth=smooth, uv_rect=uv_rect)
    if parent:
        obj.parent = parent
    return obj


def create_cyl(name, loc, radius, depth, mat, verts=12, rot=(0, 0, 0), parent=None, uv_rect=None, smooth=True):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    add_uv_and_smooth(obj, smooth=smooth, uv_rect=uv_rect)
    if parent:
        obj.parent = parent
    return obj


def create_cone(name, loc, r1, r2, depth, mat, verts=10, rot=(0, 0, 0), parent=None, uv_rect=None, smooth=True):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    add_uv_and_smooth(obj, smooth=smooth, uv_rect=uv_rect)
    if parent:
        obj.parent = parent
    return obj


def create_sphere(name, loc, radius, mat, segs=14, rings=10, scale=(1, 1, 1), parent=None, uv_rect=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    add_uv_and_smooth(obj, smooth=True, uv_rect=uv_rect)
    if parent:
        obj.parent = parent
    return obj


# ==============================================================================
# 1. ANIME HUMANOID FIGHTER (5.5-head stylized streetwear with articulated limbs)
# ==============================================================================
def build_fighter():
    clear_scene()
    m_coat = make_mat("Coat", (0.20, 0.24, 0.36, 1.0), roughness=0.52, tex_file="fighter_diffuse.png")
    m_accent = make_mat("Accent", (0.48, 0.28, 0.98, 1.0), roughness=0.3, emission=(0.48, 0.28, 0.98, 1.0), emission_strength=0.95)
    m_shirt = make_mat("Shirt", (0.94, 0.96, 0.99, 1.0), roughness=0.58)
    m_pants = make_mat("Pants", (0.14, 0.16, 0.22, 1.0), roughness=0.65)
    m_sneaker = make_mat("Sneaker", (0.95, 0.97, 1.0, 1.0), roughness=0.45)
    m_skin = make_mat("Skin", (0.98, 0.85, 0.76, 1.0), roughness=0.6)
    m_face = make_mat("Face", (1.0, 1.0, 1.0, 1.0), roughness=0.55, tex_file="fighter_diffuse.png")
    m_hair = make_mat("Hair", (0.14, 0.16, 0.26, 1.0), roughness=0.45, tex_file="fighter_diffuse.png")

    # Articulated pivots (Blender Z-up -> glTF Y-up)
    pelvis = create_empty("Pelvis", (0, 0, 0.78))
    torso_piv = create_empty("TorsoPivot", (0, 0, 0.04), parent=pelvis)
    head_piv = create_empty("HeadPivot", (0, 0, 0.62), parent=torso_piv)
    arm_l_piv = create_empty("ArmLPivot", (-0.31, 0, 0.48), parent=torso_piv)
    arm_r_piv = create_empty("ArmRPivot", (0.31, 0, 0.48), parent=torso_piv)
    leg_l_piv = create_empty("LegLPivot", (-0.14, 0, 0.0), parent=pelvis)
    leg_r_piv = create_empty("LegRPivot", (0.14, 0, 0.0), parent=pelvis)

    # --- Torso: Layered urban streetwear hoodie/jacket ---
    create_box("TorsoCore", (0, 0.02, 0.28), (0.46, 0.26, 0.56), m_coat, parent=torso_piv, bevel=0.05, uv_rect=(0.02, 0.52, 0.48, 0.98), smooth=True)
    create_box("InnerTee", (0, -0.10, 0.28), (0.22, 0.08, 0.50), m_shirt, parent=torso_piv, bevel=0.02)
    # Jacket lapels & zipper trim
    create_box("LapelL", (-0.14, -0.11, 0.30), (0.10, 0.08, 0.48), m_coat, rot=(0, 0, 0.12), parent=torso_piv, bevel=0.02, uv_rect=(0.05, 0.55, 0.45, 0.95))
    create_box("LapelR", (0.14, -0.11, 0.30), (0.10, 0.08, 0.48), m_coat, rot=(0, 0, -0.12), parent=torso_piv, bevel=0.02, uv_rect=(0.05, 0.55, 0.45, 0.95))
    # Popped hoodie collar & hood resting behind neck
    create_cyl("CollarGlow", (0, 0.01, 0.56), 0.17, 0.10, m_accent, verts=12, parent=torso_piv)
    create_box("HoodBack", (0, 0.15, 0.48), (0.34, 0.16, 0.20), m_coat, rot=(0.25, 0, 0), parent=torso_piv, bevel=0.04, uv_rect=(0.05, 0.55, 0.45, 0.95), smooth=True)
    # Waist belt & glowing team buckle
    create_box("Belt", (0, 0, 0.02), (0.47, 0.27, 0.08), m_pants, parent=torso_piv, bevel=0.02)
    create_box("BeltGlow", (0, -0.13, 0.02), (0.12, 0.04, 0.06), m_accent, parent=torso_piv)
    # Stylish split coat-tails
    create_box("CoatTailL", (-0.16, 0.10, -0.16), (0.18, 0.10, 0.36), m_coat, rot=(0.22, 0, -0.06), parent=torso_piv, bevel=0.02, uv_rect=(0.05, 0.55, 0.45, 0.95))
    create_box("CoatTailR", (0.16, 0.10, -0.16), (0.18, 0.10, 0.36), m_coat, rot=(0.22, 0, 0.06), parent=torso_piv, bevel=0.02, uv_rect=(0.05, 0.55, 0.45, 0.95))

    # --- Arms with jacket sleeves, glowing cuffs & sculpted hands with thumb/fingers ---
    for side, piv in ((-1, arm_l_piv), (1, arm_r_piv)):
        prefix = "L" if side == -1 else "R"
        create_sphere(f"Shoulder{prefix}", (0, 0, 0), 0.105, m_coat, segs=10, rings=8, parent=piv, uv_rect=(0.05, 0.55, 0.45, 0.95))
        create_cone(f"UpperArm{prefix}", (side * 0.03, 0, -0.15), 0.085, 0.095, 0.26, m_coat, verts=10, rot=(0, -side * 0.12, 0), parent=piv, uv_rect=(0.05, 0.55, 0.45, 0.95))
        create_cone(f"ForeArm{prefix}", (side * 0.05, -0.04, -0.36), 0.072, 0.084, 0.24, m_coat, verts=10, rot=(0.18, -side * 0.08, 0), parent=piv, uv_rect=(0.05, 0.55, 0.45, 0.95))
        create_cyl(f"Cuff{prefix}", (side * 0.06, -0.07, -0.47), 0.080, 0.055, m_accent, verts=10, rot=(0.18, 0, 0), parent=piv)
        # Hand palm + thumb + curled grip fingers
        create_box(f"Hand{prefix}", (side * 0.06, -0.09, -0.54), (0.085, 0.095, 0.10), m_skin, parent=piv, bevel=0.02, smooth=True)
        create_box(f"Fingers{prefix}", (side * 0.06, -0.13, -0.57), (0.075, 0.05, 0.075), m_skin, rot=(0.4, 0, 0), parent=piv, bevel=0.015, smooth=True)
        create_box(f"Thumb{prefix}", (side * 0.02, -0.12, -0.53), (0.035, 0.05, 0.045), m_skin, parent=piv, bevel=0.01, smooth=True)

    # --- Legs: Tapered urban cargo pants + detailed sneakers ---
    for side, piv in ((-1, leg_l_piv), (1, leg_r_piv)):
        prefix = "L" if side == -1 else "R"
        create_cone(f"Thigh{prefix}", (0, 0, -0.19), 0.095, 0.115, 0.36, m_pants, verts=10, parent=piv)
        create_cone(f"Shin{prefix}", (0, 0.01, -0.50), 0.075, 0.092, 0.34, m_pants, verts=10, parent=piv)
        # Streetwear sneaker (sole + upper + glowing accent tab)
        create_box(f"SneakerUpper{prefix}", (0, -0.04, -0.69), (0.14, 0.25, 0.11), m_coat, parent=piv, bevel=0.03, uv_rect=(0.55, 0.05, 0.95, 0.35), smooth=True)
        create_box(f"SneakerSole{prefix}", (0, -0.04, -0.755), (0.15, 0.27, 0.05), m_sneaker, parent=piv, bevel=0.015)
        create_box(f"SneakerTrim{prefix}", (0, -0.04, -0.72), (0.152, 0.26, 0.024), m_accent, parent=piv)

    # --- Head: Stylized anime proportions (5.5 heads tall) with textured face & layered hair ---
    create_cyl("Neck", (0, 0, 0.02), 0.075, 0.12, m_skin, verts=10, parent=head_piv)
    create_sphere("HeadBase", (0, 0, 0.21), 0.23, m_skin, segs=16, rings=12, scale=(0.96, 0.98, 1.04), parent=head_piv)
    # Curved anime face plane mapped to top-right face region of fighter_diffuse.png
    face_plate = create_box("FacePlate", (0, -0.195, 0.195), (0.29, 0.06, 0.26), m_face, parent=head_piv, bevel=0.02, smooth=True)
    set_front_face_uv(face_plate, uv_rect=(0.52, 0.52, 0.98, 0.98))

    # Layered spiky/swept anime hair cap + bangs + side locks + back spikes
    create_sphere("HairCap", (0, 0.02, 0.26), 0.255, m_hair, segs=14, rings=10, scale=(1.04, 1.06, 0.96), parent=head_piv, uv_rect=(0.02, 0.02, 0.48, 0.48))
    bangs = [
        ("BangL", (-0.11, -0.21, 0.31), (0.09, 0.08, 0.19), (0.35, 0.15, 0.18)),
        ("BangC", (0.00, -0.23, 0.33), (0.10, 0.08, 0.20), (0.42, 0.0, 0.0)),
        ("BangR", (0.11, -0.21, 0.31), (0.09, 0.08, 0.19), (0.35, -0.15, -0.18)),
        ("SideLockL", (-0.22, -0.08, 0.17), (0.08, 0.12, 0.24), (0.12, 0.22, 0.1)),
        ("SideLockR", (0.22, -0.08, 0.17), (0.08, 0.12, 0.24), (0.12, -0.22, -0.1)),
        ("BackSpike1", (-0.10, 0.23, 0.22), (0.11, 0.14, 0.22), (-0.45, 0.15, 0)),
        ("BackSpike2", (0.10, 0.23, 0.22), (0.11, 0.14, 0.22), (-0.45, -0.15, 0)),
        ("Ahoge", (0.02, 0.0, 0.50), (0.06, 0.08, 0.15), (-0.3, 0.25, 0)),
    ]
    for bname, bloc, bscale, brot in bangs:
        create_cone(bname, bloc, bscale[0], 0.012, bscale[2], m_hair, verts=6, rot=brot, parent=head_piv, uv_rect=(0.02, 0.02, 0.48, 0.48))

    # Subtle glowing soul-headband / earpiece accent
    create_box("EarGlowL", (-0.235, -0.02, 0.20), (0.04, 0.07, 0.09), m_accent, parent=head_piv, bevel=0.01)
    create_box("EarGlowR", (0.235, -0.02, 0.20), (0.04, 0.07, 0.09), m_accent, parent=head_piv, bevel=0.01)

    export_glb("fighter.glb")


# ==============================================================================
# 2. WEAPONS (Normal Everyday Item + Fantasy Release / 空想解放 Group)
# ==============================================================================
def build_phone():
    clear_scene()
    m_frame = make_mat("PhoneFrame", (0.16, 0.18, 0.24, 1.0), roughness=0.25, metallic=0.82)
    m_screen = make_mat("PhoneScreen", (1.0, 1.0, 1.0, 1.0), roughness=0.12, emission=(0.22, 0.72, 0.95, 1.0), emission_strength=0.45, tex_file="weapon_phone.png")
    m_lens = make_mat("CameraLens", (0.05, 0.06, 0.10, 1.0), roughness=0.08, metallic=0.92)
    m_cyber_cyan = make_mat("ReleaseCyan", (0.22, 0.85, 1.0, 1.0), roughness=0.15, emission=(0.22, 0.85, 1.0, 1.0), emission_strength=2.2, alpha=0.82)
    m_cyber_lime = make_mat("ReleaseLime", (0.64, 0.95, 0.25, 1.0), roughness=0.15, emission=(0.64, 0.95, 0.25, 1.0), emission_strength=2.0, alpha=0.85)

    # Normal smartphone body
    create_box("Body", (0, 0, 0), (0.38, 0.065, 0.74), m_frame, bevel=0.02, smooth=True)
    scr = create_box("Screen", (0, -0.035, 0), (0.34, 0.012, 0.68), m_screen)
    set_front_face_uv(scr)
    # Rear camera bump + 3 lenses
    create_box("CamBump", (-0.09, 0.038, 0.20), (0.14, 0.025, 0.24), m_frame, bevel=0.01)
    for lz in (0.27, 0.19, 0.12):
        create_cyl(f"Lens_{lz}", (-0.09, 0.052, lz), 0.032, 0.018, m_lens, verts=12, rot=(math.pi / 2, 0, 0))

    # Fantasy Release Group: Digital sword blade + floating holographic game windows + pixel cubes
    rel = create_empty("ReleaseGroup", (0, 0, 0))
    create_cone("DigitalBlade", (0, 0, 0.92), 0.14, 0.01, 1.05, m_cyber_cyan, verts=4, parent=rel)
    create_box("HoloWindowL", (-0.36, -0.08, 0.22), (0.24, 0.015, 0.18), m_cyber_lime, rot=(0, 0, 0.25), parent=rel)
    create_box("HoloWindowR", (0.36, -0.08, -0.08), (0.22, 0.015, 0.16), m_cyber_cyan, rot=(0, 0, -0.25), parent=rel)
    create_box("PixelCube1", (-0.28, 0.08, 0.56), (0.09, 0.09, 0.09), m_cyber_lime, rot=(0.4, 0.4, 0), parent=rel)
    create_box("PixelCube2", (0.26, 0.06, 0.68), (0.08, 0.08, 0.08), m_cyber_cyan, rot=(0.6, 0.2, 0.3), parent=rel)

    export_glb("weapon_phone.glb")


def build_umbrella():
    clear_scene()
    m_canopy = make_mat("Canopy", (1.0, 1.0, 1.0, 1.0), roughness=0.4, tex_file="weapon_umbrella.png")
    m_metal = make_mat("Shaft", (0.82, 0.86, 0.92, 1.0), roughness=0.22, metallic=0.85)
    m_handle = make_mat("Handle", (0.16, 0.12, 0.10, 1.0), roughness=0.45)
    m_aqua = make_mat("ReleaseAqua", (0.38, 0.88, 1.0, 1.0), roughness=0.1, emission=(0.35, 0.85, 1.0, 1.0), emission_strength=2.0, alpha=0.68)

    # Metal shaft & curved J-handle
    create_cyl("Shaft", (0, 0, 0.12), 0.024, 1.60, m_metal, verts=10)
    create_cyl("TipFerrule", (0, 0, 0.98), 0.018, 0.18, m_metal, verts=8)
    create_cyl("HandleStem", (0, 0, -0.68), 0.036, 0.22, m_handle, verts=10)
    create_cyl("HandleCurve1", (0.055, 0, -0.81), 0.034, 0.14, m_handle, verts=10, rot=(0, math.pi / 2, 0))
    create_cyl("HandleCurve2", (0.11, 0, -0.75), 0.034, 0.14, m_handle, verts=10)

    # 8-rib stylized Japanese umbrella canopy
    create_cone("Canopy", (0, 0, 0.44), 0.42, 0.025, 0.92, m_canopy, verts=8, smooth=False)
    for i in range(8):
        a = i * math.pi * 2 / 8
        rx, ry = math.cos(a) * 0.43, math.sin(a) * 0.43
        create_sphere(f"RibTip_{i}", (rx, ry, -0.02), 0.022, m_metal, segs=6, rings=4)

    # Fantasy Release Group: Glowing aqua water-ring & translucent barrier dome
    rel = create_empty("ReleaseGroup", (0, 0, 0))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.52, minor_radius=0.045, location=(0, 0, 0.04))
    ring = bpy.context.active_object
    ring.name = "WaterRing"
    ring.data.materials.append(m_aqua)
    add_uv_and_smooth(ring, smooth=True)
    ring.parent = rel
    create_cone("WaterAuraCone", (0, 0, 0.48), 0.56, 0.04, 0.96, m_aqua, verts=12, parent=rel)

    export_glb("weapon_umbrella.glb")


def build_stopsign():
    clear_scene()
    m_pole = make_mat("Pole", (0.76, 0.80, 0.86, 1.0), roughness=0.32, metallic=0.82)
    m_sign = make_mat("StopFace", (1.0, 1.0, 1.0, 1.0), roughness=0.28, metallic=0.15, tex_file="weapon_stopsign.png")
    m_back = make_mat("SignBack", (0.68, 0.72, 0.78, 1.0), roughness=0.4, metallic=0.7)
    m_glow = make_mat("ReleaseRed", (1.0, 0.22, 0.34, 1.0), roughness=0.15, emission=(1.0, 0.22, 0.34, 1.0), emission_strength=2.2, alpha=0.82)

    # Realistic metal sign pole + base collar + mounting brackets
    create_cyl("Pole", (0, 0, -0.05), 0.042, 1.90, m_pole, verts=12)
    create_cyl("BaseCollar", (0, 0, -0.92), 0.075, 0.14, m_back, verts=10)
    create_box("Bracket1", (0, 0.04, 0.78), (0.14, 0.06, 0.06), m_back)
    create_box("Bracket2", (0, 0.04, 0.56), (0.14, 0.06, 0.06), m_back)

    # Japanese inverted triangle STOP sign with UV-mapped STOP/止まれ face
    bpy.ops.mesh.primitive_cylinder_add(vertices=3, radius=0.49, depth=0.05, location=(0, 0, 0.70), rotation=(math.pi / 2, math.pi, 0))
    tri = bpy.context.active_object
    tri.name = "SignPlate"
    tri.data.materials.append(m_sign)
    set_front_face_uv(tri)

    # Fantasy Release Group: Floating crimson warning ring & mini projection triangles
    rel = create_empty("ReleaseGroup", (0, 0, 0))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.62, minor_radius=0.035, location=(0, 0, 0.70), rotation=(math.pi / 2, 0, 0))
    wring = bpy.context.active_object
    wring.name = "WarningRing"
    wring.data.materials.append(m_glow)
    wring.parent = rel
    create_cone("MiniSignL", (-0.56, 0, 0.92), 0.14, 0.01, 0.18, m_glow, verts=3, rot=(math.pi / 2, math.pi, 0), parent=rel)
    create_cone("MiniSignR", (0.56, 0, 0.92), 0.14, 0.01, 0.18, m_glow, verts=3, rot=(math.pi / 2, math.pi, 0), parent=rel)

    export_glb("weapon_stopsign.glb")


def build_paintbrush():
    clear_scene()
    m_brush = make_mat("BrushTex", (1.0, 1.0, 1.0, 1.0), roughness=0.45, tex_file="weapon_paintbrush.png")
    m_ferrule = make_mat("Ferrule", (0.86, 0.89, 0.94, 1.0), roughness=0.22, metallic=0.88)
    m_rainbow1 = make_mat("ReleaseViolet", (0.76, 0.42, 1.0, 1.0), roughness=0.2, emission=(0.76, 0.42, 1.0, 1.0), emission_strength=2.0, alpha=0.85)
    m_rainbow2 = make_mat("ReleaseCyan", (0.22, 0.82, 1.0, 1.0), roughness=0.2, emission=(0.22, 0.82, 1.0, 1.0), emission_strength=2.0, alpha=0.85)

    # Tapered wooden artist brush handle
    create_cone("HandleLower", (0, 0, -0.45), 0.030, 0.058, 0.78, m_brush, verts=12, uv_rect=(0.05, 0.02, 0.95, 0.46))
    create_cone("HandleUpper", (0, 0, 0.16), 0.058, 0.082, 0.48, m_brush, verts=12, uv_rect=(0.05, 0.02, 0.95, 0.46))
    # Crimped metal ferrule
    create_cyl("Ferrule", (0, 0, 0.49), 0.088, 0.22, m_ferrule, verts=14)
    create_cyl("Crimp1", (0, 0, 0.44), 0.094, 0.025, m_ferrule, verts=14)
    create_cyl("Crimp2", (0, 0, 0.54), 0.094, 0.025, m_ferrule, verts=14)
    # Lush tapered bristles dipped in rainbow paint
    create_cone("BristleBase", (0, 0, 0.72), 0.11, 0.145, 0.26, m_brush, verts=14, uv_rect=(0.02, 0.62, 0.98, 0.85))
    create_cone("BristleTip", (0, 0, 1.02), 0.145, 0.015, 0.36, m_brush, verts=14, uv_rect=(0.02, 0.80, 0.98, 0.99))

    # Fantasy Release Group: Floating rainbow paint swirl & ink droplets
    rel = create_empty("ReleaseGroup", (0, 0, 0))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.26, minor_radius=0.04, location=(0, 0, 0.94), rotation=(0.45, 0.25, 0))
    sw = bpy.context.active_object
    sw.name = "PaintSwirl"
    sw.data.materials.append(m_rainbow1)
    sw.parent = rel
    create_sphere("InkDrop1", (0.28, 0.12, 1.12), 0.065, m_rainbow2, segs=8, rings=6, parent=rel)
    create_sphere("InkDrop2", (-0.24, -0.10, 0.84), 0.055, m_rainbow1, segs=8, rings=6, parent=rel)

    export_glb("weapon_paintbrush.glb")


def build_railway():
    clear_scene()
    m_train = make_mat("TrainLivery", (1.0, 1.0, 1.0, 1.0), roughness=0.28, metallic=0.25, tex_file="weapon_railway.png")
    m_roof = make_mat("TrainRoof", (0.58, 0.64, 0.72, 1.0), roughness=0.4, metallic=0.6)
    m_bogie = make_mat("Bogie", (0.14, 0.16, 0.20, 1.0), roughness=0.55, metallic=0.65)
    m_head = make_mat("Headlight", (1.0, 0.96, 0.70, 1.0), roughness=0.1, emission=(1.0, 0.94, 0.60, 1.0), emission_strength=2.2)
    m_glow = make_mat("ReleaseRail", (0.42, 0.86, 1.0, 1.0), roughness=0.15, emission=(0.42, 0.86, 1.0, 1.0), emission_strength=2.2, alpha=0.72)

    # Detailed Japanese express train car body
    chassis = create_box("Chassis", (0, 0, 0.08), (0.38, 1.02, 0.36), m_train, bevel=0.025, smooth=True)
    # Aerodynamic sloped front nose
    create_box("Nose", (0, -0.56, 0.04), (0.35, 0.24, 0.28), m_train, rot=(0.24, 0, 0), bevel=0.03, smooth=True)
    # Roof AC units & pantograph
    create_box("ACUnit1", (0, -0.18, 0.28), (0.20, 0.24, 0.05), m_roof, bevel=0.01)
    create_box("ACUnit2", (0, 0.22, 0.28), (0.20, 0.24, 0.05), m_roof, bevel=0.01)
    create_box("Pantograph", (0, 0.38, 0.34), (0.22, 0.14, 0.08), m_bogie)
    # Bogies & 4 actual wheel pairs
    create_box("BogieF", (0, -0.32, -0.12), (0.28, 0.26, 0.08), m_bogie)
    create_box("BogieR", (0, 0.32, -0.12), (0.28, 0.26, 0.08), m_bogie)
    for wy in (-0.40, -0.24, 0.24, 0.40):
        create_cyl(f"Wheel_{wy}", (0, wy, -0.15), 0.055, 0.36, m_bogie, verts=10, rot=(0, math.pi / 2, 0))
    # Twin headlights
    create_sphere("HeadL", (-0.11, -0.68, 0.02), 0.038, m_head, segs=8, rings=6)
    create_sphere("HeadR", (0.11, -0.68, 0.02), 0.038, m_head, segs=8, rings=6)

    # Fantasy Release Group: Glowing phantom rails & pale-blue speed aura
    rel = create_empty("ReleaseGroup", (0, 0, 0))
    create_box("PhantomRailL", (-0.16, 0, -0.22), (0.04, 1.65, 0.03), m_glow, parent=rel)
    create_box("PhantomRailR", (0.16, 0, -0.22), (0.04, 1.65, 0.03), m_glow, parent=rel)
    create_box("AfterimageShell", (0, 0.14, 0.08), (0.44, 1.15, 0.42), m_glow, parent=rel)

    export_glb("weapon_railway.glb")


# ==============================================================================
# 3. URBAN PROPS & SUMMON VEHICLES (.glb models replacing plain primitives)
# ==============================================================================
def build_prop_vending():
    clear_scene()
    m_body = make_mat("VendBody", (0.86, 0.90, 0.94, 1.0), roughness=0.35, metallic=0.25)
    m_front = make_mat("VendFront", (1.0, 1.0, 1.0, 1.0), roughness=0.2, emission=(0.55, 0.72, 0.90, 1.0), emission_strength=0.42, tex_file="vending_machine.png")
    m_dark = make_mat("VendDark", (0.14, 0.18, 0.26, 1.0), roughness=0.5, metallic=0.4)

    create_box("Chassis", (0, 0, 1.38), (1.85, 1.15, 2.70), m_body, bevel=0.04, smooth=True)
    create_box("BasePlinth", (0, 0, 0.08), (1.76, 1.06, 0.16), m_dark)
    front = create_box("FrontPanel", (0, -0.585, 1.42), (1.74, 0.04, 2.52), m_front)
    set_front_face_uv(front)
    create_box("SideVentL", (-0.935, 0.15, 0.45), (0.04, 0.55, 0.45), m_dark)
    create_box("SideVentR", (0.935, 0.15, 0.45), (0.04, 0.55, 0.45), m_dark)
    export_glb("prop_vending.glb")


def build_prop_traffic_light():
    clear_scene()
    m_pole = make_mat("SteelPole", (0.68, 0.73, 0.80, 1.0), roughness=0.35, metallic=0.72)
    m_box = make_mat("SignalBox", (0.16, 0.20, 0.28, 1.0), roughness=0.4, metallic=0.45)
    m_red = make_mat("LampRed", (1.0, 0.20, 0.25, 1.0), roughness=0.1, emission=(1.0, 0.18, 0.22, 1.0), emission_strength=2.2)
    m_yel = make_mat("LampYel", (0.32, 0.28, 0.10, 1.0), roughness=0.3)
    m_grn = make_mat("LampGrn", (0.18, 0.95, 0.48, 1.0), roughness=0.1, emission=(0.18, 0.95, 0.48, 1.0), emission_strength=2.2)
    m_sign = make_mat("StreetSign", (0.14, 0.42, 0.82, 1.0), roughness=0.35)

    # Main pole + concrete base + control box
    create_cyl("Base", (0, 0, 0.22), 0.26, 0.44, m_box, verts=8)
    create_cyl("Pole", (0, 0, 3.1), 0.13, 6.2, m_pole, verts=12)
    create_box("ControlBox", (0.24, 0, 1.75), (0.26, 0.32, 0.65), m_pole, bevel=0.02)
    # Horizontal cantilever arm
    create_cyl("Arm", (1.25, 0, 5.55), 0.085, 2.5, m_pole, verts=10, rot=(0, math.pi / 2, 0))
    # 3-lamp Japanese horizontal signal head with visors
    create_box("SignalHousing", (1.55, 0, 5.55), (1.45, 0.42, 0.48), m_box, bevel=0.03)
    for lx, mat in ((1.15, m_grn), (1.55, m_yel), (1.95, m_red)):
        create_sphere(f"Lamp_{lx}", (lx, -0.22, 5.55), 0.14, mat, segs=10, rings=8)
        create_cyl(f"Visor_{lx}", (lx, -0.28, 5.64), 0.15, 0.18, m_box, verts=8, rot=(math.pi / 2, 0, 0))
    # Pedestrian signal box lower on pole
    create_box("PedSignal", (-0.32, 0, 3.35), (0.34, 0.28, 0.68), m_box, bevel=0.02)
    create_box("PedGreen", (-0.32, -0.15, 3.18), (0.22, 0.04, 0.22), m_grn)
    # Blue Japanese intersection name sign
    create_box("RoadNameSign", (0.72, -0.06, 5.12), (0.95, 0.06, 0.30), m_sign)
    export_glb("prop_traffic_light.glb")


def build_prop_planter():
    clear_scene()
    m_conc = make_mat("PlanterConcrete", (0.68, 0.72, 0.78, 1.0), roughness=0.78, tex_file="concrete_wall.png")
    m_soil = make_mat("Soil", (0.22, 0.17, 0.14, 1.0), roughness=0.92)
    m_bush = make_mat("Foliage", (0.85, 0.95, 0.88, 1.0), roughness=0.68, tex_file="bush_foliage.png")
    m_flower = make_mat("FlowerAccent", (0.98, 0.75, 0.86, 1.0), roughness=0.5)

    # Beveled concrete planter box with rim ledge
    create_box("PlanterBody", (0, 0, 0.56), (2.75, 2.75, 1.12), m_conc, bevel=0.06)
    create_box("PlanterRim", (0, 0, 1.15), (2.94, 2.94, 0.16), m_conc, bevel=0.04)
    create_box("SoilBed", (0, 0, 1.14), (2.52, 2.52, 0.12), m_soil)

    # Multi-layered stylized anime low-poly shrub cluster (NOT a single dodecahedron!)
    clusters = [
        (0.0, 0.0, 1.56, 0.86, (1.15, 1.10, 0.82)),
        (-0.62, -0.42, 1.44, 0.58, (1.05, 1.0, 0.78)),
        (0.64, -0.35, 1.42, 0.55, (1.0, 1.08, 0.76)),
        (-0.45, 0.58, 1.45, 0.60, (1.08, 1.0, 0.80)),
        (0.52, 0.52, 1.40, 0.54, (1.0, 1.0, 0.75)),
    ]
    for i, (cx, cy, cz, rad, sc) in enumerate(clusters):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=rad, location=(cx, cy, cz))
        b = bpy.context.active_object
        b.name = f"Bush_{i}"
        b.scale = sc
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        b.data.materials.append(m_bush)
        add_uv_and_smooth(b, smooth=False)

    # Subtle urban hydrangea flower accents
    for fx, fy, fz in ((-0.45, -0.55, 1.85), (0.55, 0.25, 1.78), (0.1, 0.62, 1.82)):
        create_sphere(f"Flower_{fx}", (fx, fy, fz), 0.11, m_flower, segs=6, rings=5)

    export_glb("prop_planter.glb")


def build_prop_utility_pole():
    clear_scene()
    m_conc = make_mat("PoleConc", (0.58, 0.62, 0.68, 1.0), roughness=0.82, tex_file="concrete_wall.png")
    m_metal = make_mat("PoleMetal", (0.36, 0.40, 0.46, 1.0), roughness=0.45, metallic=0.7)
    m_lamp = make_mat("StreetLamp", (1.0, 0.95, 0.82, 1.0), roughness=0.1, emission=(1.0, 0.92, 0.74, 1.0), emission_strength=2.2)
    m_sign = make_mat("YellowSign", (0.95, 0.78, 0.18, 1.0), roughness=0.4)

    create_cone("ConcretePole", (0, 0, 4.6), 0.22, 0.14, 9.2, m_conc, verts=10)
    # Transformer cylinder
    create_cyl("Transformer", (0.38, 0, 6.9), 0.26, 0.85, m_metal, verts=12)
    # Upper crossarms & insulators
    create_box("CrossArm1", (0, 0, 8.2), (2.2, 0.12, 0.12), m_metal)
    create_box("CrossArm2", (0, 0, 8.8), (1.8, 0.12, 0.12), m_metal)
    for ix in (-0.9, -0.4, 0.4, 0.9):
        create_cyl(f"Ins_{ix}", (ix, 0, 8.32), 0.05, 0.16, m_lamp, verts=8)
    # Streetlight arm & warm-cool LED lamp
    create_cyl("LampArm", (-0.85, 0, 6.1), 0.055, 1.7, m_metal, verts=8, rot=(0, math.pi / 2 + 0.15, 0))
    create_box("LampHead", (-1.62, 0, 6.24), (0.52, 0.26, 0.14), m_metal, bevel=0.02)
    create_box("LampBulb", (-1.62, 0, 6.16), (0.42, 0.18, 0.05), m_lamp)
    # Vertical Japanese address/warning band
    create_cyl("PoleBand", (0, 0, 2.2), 0.205, 0.95, m_sign, verts=10)

    export_glb("prop_utility_pole.glb")


def build_prop_car():
    clear_scene()
    m_body = make_mat("CarBody", (0.92, 0.22, 0.34, 1.0), roughness=0.25, metallic=0.35, emission=(0.85, 0.15, 0.28, 1.0), emission_strength=0.35)
    m_glass = make_mat("CarGlass", (0.14, 0.22, 0.36, 1.0), roughness=0.1, metallic=0.8)
    m_wheel = make_mat("CarWheel", (0.10, 0.12, 0.16, 1.0), roughness=0.6)
    m_head = make_mat("CarHeadlight", (1.0, 0.96, 0.80, 1.0), roughness=0.1, emission=(1.0, 0.95, 0.72, 1.0), emission_strength=2.4)
    m_tail = make_mat("CarTaillight", (1.0, 0.15, 0.22, 1.0), roughness=0.1, emission=(1.0, 0.15, 0.22, 1.0), emission_strength=2.0)

    # Stylized cel-shaded Japanese Kei/compact car
    create_box("LowerBody", (0, 0, 0.56), (1.72, 3.35, 0.68), m_body, bevel=0.10, smooth=True)
    create_box("Cabin", (0, 0.12, 1.12), (1.48, 1.72, 0.58), m_body, bevel=0.08, smooth=True)
    create_box("WindshieldF", (0, -0.72, 1.08), (1.36, 0.16, 0.46), m_glass, rot=(0.45, 0, 0))
    create_box("SideWindows", (0, 0.14, 1.12), (1.52, 1.38, 0.40), m_glass)
    for wx in (-0.82, 0.82):
        for wy in (-1.05, 1.05):
            create_cyl(f"Wheel_{wx}_{wy}", (wx, wy, 0.32), 0.32, 0.24, m_wheel, verts=12, rot=(0, math.pi / 2, 0))
    create_box("HeadL", (-0.56, -1.68, 0.60), (0.32, 0.08, 0.18), m_head)
    create_box("HeadR", (0.56, -1.68, 0.60), (0.32, 0.08, 0.18), m_head)
    create_box("TailL", (-0.56, 1.68, 0.62), (0.34, 0.08, 0.16), m_tail)
    create_box("TailR", (0.56, 1.68, 0.62), (0.34, 0.08, 0.16), m_tail)
    export_glb("prop_car.glb")


def build_prop_train_giant():
    clear_scene()
    m_train = make_mat("GiantTrainBody", (1.0, 1.0, 1.0, 1.0), roughness=0.25, metallic=0.3, tex_file="weapon_railway.png")
    m_roof = make_mat("GiantTrainRoof", (0.55, 0.62, 0.72, 1.0), roughness=0.35, metallic=0.6)
    m_dark = make_mat("GiantTrainBogie", (0.14, 0.16, 0.22, 1.0), roughness=0.5, metallic=0.6)
    m_head = make_mat("GiantHeadlight", (1.0, 0.96, 0.72, 1.0), roughness=0.1, emission=(1.0, 0.94, 0.60, 1.0), emission_strength=2.8)
    m_stripe = make_mat("GiantStripe", (0.98, 0.72, 0.12, 1.0), roughness=0.25, emission=(0.98, 0.72, 0.12, 1.0), emission_strength=0.9)

    create_box("CarBody", (0, 0, 1.45), (3.25, 10.6, 2.35), m_train, bevel=0.14, smooth=True)
    create_box("NoseCone", (0, -5.85, 1.15), (2.95, 1.8, 1.75), m_train, rot=(0.24, 0, 0), bevel=0.20, smooth=True)
    create_box("GlowStripe", (0, -0.35, 1.25), (3.34, 11.4, 0.34), m_stripe)
    create_box("RoofAC1", (0, -2.4, 2.75), (1.75, 2.4, 0.32), m_roof, bevel=0.06)
    create_box("RoofAC2", (0, 2.4, 2.75), (1.75, 2.4, 0.32), m_roof, bevel=0.06)
    create_box("Pantograph", (0, 0.0, 3.12), (1.9, 1.2, 0.55), m_dark)
    create_box("Undercarriage", (0, 0, 0.32), (2.6, 9.6, 0.56), m_dark)
    create_sphere("HeadL", (-0.92, -6.72, 1.02), 0.28, m_head, segs=10, rings=8)
    create_sphere("HeadR", (0.92, -6.72, 1.02), 0.28, m_head, segs=10, rings=8)
    export_glb("prop_train_giant.glb")


if __name__ == "__main__":
    build_fighter()
    build_phone()
    build_umbrella()
    build_stopsign()
    build_paintbrush()
    build_railway()
    build_prop_vending()
    build_prop_traffic_light()
    build_prop_planter()
    build_prop_utility_pole()
    build_prop_car()
    build_prop_train_giant()
    print("All PHANTOM VESSEL .glb models exported successfully!")
