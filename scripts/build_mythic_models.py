"""
Generates stylized deformed (chibi-heroic, top-down readable) 3D GLB models for MYTHIC ARMS:
- fighter.glb: Stylized armored warrior body with bold silhouette, cape, helmet crest, separate limbs
- weapon_dragon.glb: Oversized black & crimson flame greatsword
- weapon_phoenix.glb: Twin crimson & gold phoenix flame blades
- weapon_ninetailed.glb: White & violet mystic folding war fan with spirit runes
- weapon_kraken.glb: Giant deep-sea chained anchor with tentacle motifs
- weapon_cerberus.glb: Oversized obsidian & ember clawed gauntlets
- weapon_medusa.glb: Emerald-gem serpent recurve bow
- weapon_thunderbird.glb: Blue & gold crackling thunder spear
- weapon_leviathan.glb: Giant azure sea-serpent curved scythe
- prop_crystal.glb: Glowing mythic crystal cluster
- prop_core.glb: Giant team Mythic Core (神獣核)
- prop_ball.glb: Legend Ball
- prop_crate.glb: Destructible rune crate
"""

import bpy
import bmesh
import math
import os

OUT_DIR = "/workspace/assets/models"
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, metallic=0.15, roughness=0.42, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def finalize_mesh(obj, mat=None, smooth=True):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    # Generate simple box-projected UVs so TEXCOORD_0 exists
    me = obj.data
    if not me.uv_layers:
        me.uv_layers.new(name="UVMap")
    bm = bmesh.new()
    bm.from_mesh(me)
    uv_layer = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for loop in f.loops:
            co = loop.vert.co
            if ax == 0:
                u, v = co.y, co.z
            elif ax == 1:
                u, v = co.x, co.z
            else:
                u, v = co.x, co.y
            loop[uv_layer].uv = (u * 0.5 + 0.5, v * 0.5 + 0.5)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    if mat is not None:
        if len(me.materials) == 0:
            me.materials.append(mat)
        else:
            me.materials[0] = mat
    obj.select_set(False)


def add_beveled_box(name, size, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0.04, mat=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if bevel > 0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        bpy.ops.object.modifier_apply(modifier=mod.name)
    finalize_mesh(obj, mat)
    return obj


def add_cylinder(name, radius, depth, loc=(0, 0, 0), rot=(0, 0, 0), verts=14, mat=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    finalize_mesh(obj, mat)
    return obj


def add_cone(name, r1, r2, depth, loc=(0, 0, 0), rot=(0, 0, 0), verts=12, mat=None):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    finalize_mesh(obj, mat)
    return obj


def add_sphere(name, radius, loc=(0, 0, 0), scale=(1, 1, 1), segs=16, rings=10, mat=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    finalize_mesh(obj, mat)
    return obj


def add_torus(name, major_r, minor_r, loc=(0, 0, 0), rot=(0, 0, 0), mat=None):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_r, minor_radius=minor_r,
        major_segments=18, minor_segments=10,
        location=loc, rotation=rot
    )
    obj = bpy.context.active_object
    obj.name = name
    finalize_mesh(obj, mat)
    return obj


def join_objects(objs, name, ground_min_z=True):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if ground_min_z:
        min_z = min(v.co.z for v in obj.data.vertices)
        for v in obj.data.vertices:
            v.co.z -= min_z
        obj.data.update()
    return obj


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        export_lights=False,
        export_image_format='AUTO',
        export_image_quality=85,
        export_yup=True,
    )
    print(f"Exported {path}")


def build_fighter():
    """Stylized deformed heroic warrior (chunky proportions for top-down clarity)."""
    clear_scene()
    m_armor = make_mat("ArmorBase", (0.24, 0.28, 0.36), metallic=0.55, roughness=0.35)
    m_trim = make_mat("ArmorTrim", (0.88, 0.72, 0.32), metallic=0.82, roughness=0.25)
    m_cloth = make_mat("ClothTunic", (0.16, 0.18, 0.24), metallic=0.05, roughness=0.72)
    m_skin = make_mat("FaceVisor", (0.94, 0.82, 0.72), metallic=0.0, roughness=0.55)
    m_visor = make_mat("GlowEyes", (0.4, 0.95, 1.0), metallic=0.1, roughness=0.2, emission=(0.4, 0.95, 1.0), emission_strength=2.2)
    m_cape = make_mat("CapeAccent", (0.78, 0.22, 0.24), metallic=0.05, roughness=0.65)

    parts = []
    # Boots (grounded at z=0)
    parts.append(add_beveled_box("BootL", (0.26, 0.36, 0.28), loc=(-0.22, 0.03, 0.14), bevel=0.05, mat=m_armor))
    parts.append(add_beveled_box("BootR", (0.26, 0.36, 0.28), loc=(0.22, 0.03, 0.14), bevel=0.05, mat=m_armor))
    # Greaves / legs
    parts.append(add_cylinder("LegL", 0.13, 0.34, loc=(-0.21, 0.0, 0.42), mat=m_cloth))
    parts.append(add_cylinder("LegR", 0.13, 0.34, loc=(0.21, 0.0, 0.42), mat=m_cloth))
    # Waist belt & hip plates
    parts.append(add_beveled_box("Belt", (0.68, 0.46, 0.16), loc=(0, 0, 0.62), bevel=0.03, mat=m_trim))
    parts.append(add_beveled_box("TassetL", (0.18, 0.34, 0.28), loc=(-0.34, 0, 0.50), rot=(0, 0.18, 0), bevel=0.03, mat=m_armor))
    parts.append(add_beveled_box("TassetR", (0.18, 0.34, 0.28), loc=(0.34, 0, 0.50), rot=(0, -0.18, 0), bevel=0.03, mat=m_armor))
    # Chest cuirass (bold heroic V-shape)
    parts.append(add_beveled_box("Torso", (0.76, 0.52, 0.56), loc=(0, 0, 0.96), bevel=0.08, mat=m_armor))
    parts.append(add_beveled_box("ChestCrest", (0.42, 0.14, 0.30), loc=(0, 0.25, 1.00), bevel=0.03, mat=m_trim))
    # Oversized pauldrons (very readable from top-down!)
    parts.append(add_sphere("PauldronL", 0.28, loc=(-0.52, 0, 1.16), scale=(1.1, 1.0, 0.85), mat=m_armor))
    parts.append(add_sphere("PauldronR", 0.28, loc=(0.52, 0, 1.16), scale=(1.1, 1.0, 0.85), mat=m_armor))
    parts.append(add_torus("PauldronTrimL", 0.24, 0.04, loc=(-0.52, 0, 1.10), rot=(0.2, 0.3, 0), mat=m_trim))
    parts.append(add_torus("PauldronTrimR", 0.24, 0.04, loc=(0.52, 0, 1.10), rot=(0.2, -0.3, 0), mat=m_trim))
    # Arms & Gauntlets
    parts.append(add_cylinder("ArmL", 0.12, 0.42, loc=(-0.54, 0.06, 0.86), rot=(0.25, 0, 0.15), mat=m_cloth))
    parts.append(add_cylinder("ArmR", 0.12, 0.42, loc=(0.54, 0.12, 0.86), rot=(0.35, 0, -0.15), mat=m_cloth))
    parts.append(add_beveled_box("HandL", (0.20, 0.22, 0.22), loc=(-0.56, 0.16, 0.66), bevel=0.04, mat=m_armor))
    parts.append(add_beveled_box("HandR", (0.20, 0.22, 0.22), loc=(0.56, 0.22, 0.66), bevel=0.04, mat=m_armor))
    # Stylized deformed head (larger ratio for top-down visibility)
    parts.append(add_sphere("Head", 0.38, loc=(0, 0.02, 1.56), scale=(1.0, 1.02, 0.96), mat=m_armor))
    parts.append(add_beveled_box("FacePlate", (0.42, 0.18, 0.24), loc=(0, 0.31, 1.52), bevel=0.04, mat=m_skin))
    parts.append(add_beveled_box("VisorGlow", (0.36, 0.10, 0.08), loc=(0, 0.38, 1.56), bevel=0.02, mat=m_visor))
    # Helmet horns/crest
    parts.append(add_cone("Crest", 0.12, 0.02, 0.44, loc=(0, -0.02, 1.98), rot=(-0.28, 0, 0), mat=m_trim))
    parts.append(add_cone("HornL", 0.07, 0.015, 0.32, loc=(-0.28, 0.05, 1.84), rot=(0.15, -0.55, 0), mat=m_trim))
    parts.append(add_cone("HornR", 0.07, 0.015, 0.32, loc=(0.28, 0.05, 1.84), rot=(0.15, 0.55, 0), mat=m_trim))
    # Flowing heroic cape (angled back)
    parts.append(add_beveled_box("Cape", (0.74, 0.10, 0.95), loc=(0, -0.34, 0.78), rot=(0.22, 0, 0), bevel=0.03, mat=m_cape))

    join_objects(parts, "MythicFighter", ground_min_z=True)
    export_glb("fighter.glb")


def build_weapon_dragon():
    """DRAGON — 竜炎大剣: Oversized black & crimson flame greatsword."""
    clear_scene()
    m_dark = make_mat("DragonObsidian", (0.12, 0.10, 0.12), metallic=0.72, roughness=0.28)
    m_fire = make_mat("DragonFlame", (1.0, 0.24, 0.06), metallic=0.1, roughness=0.2, emission=(1.0, 0.28, 0.04), emission_strength=2.8)
    m_gold = make_mat("DragonGold", (0.92, 0.68, 0.22), metallic=0.85, roughness=0.25)

    parts = []
    # Hilt & Pommel (origin near grip at y=0, blade extends along +Z in Blender -> +Y in glTF, let's build along +Y so in glTF it points forward -Z/+Z cleanly)
    # Build weapon standing along +Z (blade tip at top) with grip at (0,0,0)
    parts.append(add_cylinder("Grip", 0.055, 0.48, loc=(0, 0, -0.15), mat=m_dark))
    parts.append(add_sphere("Pommel", 0.10, loc=(0, 0, -0.40), mat=m_gold))
    # Crossguard with dragon horns
    parts.append(add_beveled_box("Guard", (0.68, 0.16, 0.16), loc=(0, 0, 0.12), bevel=0.03, mat=m_gold))
    parts.append(add_cone("GuardHornL", 0.08, 0.015, 0.34, loc=(-0.36, 0, 0.24), rot=(0, -0.6, 0), mat=m_fire))
    parts.append(add_cone("GuardHornR", 0.08, 0.015, 0.34, loc=(0.36, 0, 0.24), rot=(0, 0.6, 0), mat=m_fire))
    # Massive greatsword blade
    parts.append(add_beveled_box("BladeCore", (0.34, 0.09, 1.55), loc=(0, 0, 0.96), bevel=0.025, mat=m_dark))
    parts.append(add_cone("BladeTip", 0.24, 0.01, 0.45, loc=(0, 0, 1.94), verts=4, mat=m_dark))
    # Glowing magma fuller core
    parts.append(add_beveled_box("FlameCore", (0.14, 0.11, 1.38), loc=(0, 0, 0.96), bevel=0.02, mat=m_fire))
    # Serrated dragon teeth along blade edge
    for i in range(4):
        z = 0.48 + i * 0.32
        parts.append(add_cone(f"ToothL{i}", 0.07, 0.01, 0.18, loc=(-0.21, 0, z), rot=(0, -1.2, 0), verts=4, mat=m_fire))
        parts.append(add_cone(f"ToothR{i}", 0.07, 0.01, 0.18, loc=(0.21, 0, z), rot=(0, 1.2, 0), verts=4, mat=m_fire))

    join_objects(parts, "WeaponDragon", ground_min_z=False)
    export_glb("weapon_dragon.glb")


def build_weapon_phoenix():
    """PHOENIX — 不死鳥の双剣: Curved crimson & gold flame blade."""
    clear_scene()
    m_gold = make_mat("PhoenixGold", (1.0, 0.78, 0.24), metallic=0.88, roughness=0.2)
    m_flame = make_mat("PhoenixFlame", (1.0, 0.36, 0.08), metallic=0.1, roughness=0.22, emission=(1.0, 0.42, 0.08), emission_strength=3.0)
    m_ruby = make_mat("PhoenixRuby", (0.92, 0.12, 0.18), metallic=0.4, roughness=0.2)

    parts = []
    parts.append(add_cylinder("Grip", 0.045, 0.36, loc=(0, 0, -0.05), mat=m_gold))
    parts.append(add_sphere("Gem", 0.08, loc=(0, 0, 0.15), mat=m_ruby))
    # Swept wing guard
    parts.append(add_beveled_box("WingGuardL", (0.32, 0.07, 0.12), loc=(-0.18, 0, 0.18), rot=(0, 0.45, 0), bevel=0.02, mat=m_gold))
    parts.append(add_beveled_box("WingGuardR", (0.32, 0.07, 0.12), loc=(0.18, 0, 0.18), rot=(0, -0.45, 0), bevel=0.02, mat=m_gold))
    # Feathered flame blade
    parts.append(add_beveled_box("BladeMain", (0.18, 0.06, 1.05), loc=(0.04, 0, 0.72), rot=(0, -0.08, 0), bevel=0.02, mat=m_gold))
    parts.append(add_beveled_box("BladeEdge", (0.14, 0.04, 1.02), loc=(-0.06, 0, 0.74), rot=(0, -0.08, 0), bevel=0.015, mat=m_flame))
    parts.append(add_cone("Tip", 0.15, 0.01, 0.36, loc=(0.0, 0, 1.40), verts=4, mat=m_flame))

    join_objects(parts, "WeaponPhoenix", ground_min_z=False)
    export_glb("weapon_phoenix.glb")


def build_weapon_ninetails():
    """NINE TAILS — 九尾の扇: Mystic white & purple folding war fan."""
    clear_scene()
    m_white = make_mat("FanSilk", (0.95, 0.93, 0.98), metallic=0.05, roughness=0.45)
    m_purple = make_mat("FoxViolet", (0.62, 0.24, 0.96), metallic=0.2, roughness=0.25, emission=(0.62, 0.24, 0.96), emission_strength=2.2)
    m_gold = make_mat("FanGold", (0.95, 0.80, 0.38), metallic=0.85, roughness=0.22)

    parts = []
    parts.append(add_cylinder("Pivot", 0.06, 0.14, loc=(0, 0, 0), rot=(math.pi / 2, 0, 0), mat=m_gold))
    # 9 fan ribs fanning out
    for i in range(9):
        ang = -0.95 + (i / 8.0) * 1.90
        cx = math.sin(ang) * 0.56
        cz = math.cos(ang) * 0.56
        parts.append(add_beveled_box(f"Rib{i}", (0.045, 0.035, 1.05), loc=(cx, 0, cz), rot=(0, ang, 0), bevel=0.008, mat=m_gold))
        # Silk leaf panels
        if i < 8:
            ang_m = ang + (1.90 / 16.0)
            px = math.sin(ang_m) * 0.68
            pz = math.cos(ang_m) * 0.68
            parts.append(add_beveled_box(f"Leaf{i}", (0.20, 0.025, 0.68), loc=(px, 0, pz), rot=(0, ang_m, 0), bevel=0.005, mat=m_white))
            # Purple foxfire trim at outer arc
            tx = math.sin(ang_m) * 1.02
            tz = math.cos(ang_m) * 1.02
            parts.append(add_beveled_box(f"Trim{i}", (0.22, 0.035, 0.14), loc=(tx, 0, tz), rot=(0, ang_m, 0), bevel=0.01, mat=m_purple))

    join_objects(parts, "WeaponNineTails", ground_min_z=False)
    export_glb("weapon_ninetails.glb")


def build_weapon_kraken():
    """KRAKEN — 深海の鎖錨: Giant abyssal anchor with glowing teal runes."""
    clear_scene()
    m_iron = make_mat("AbyssIron", (0.14, 0.22, 0.28), metallic=0.78, roughness=0.35)
    m_glow = make_mat("AbyssCyan", (0.10, 0.88, 0.85), metallic=0.1, roughness=0.2, emission=(0.1, 0.9, 0.85), emission_strength=2.5)
    m_bronze = make_mat("SeaBronze", (0.48, 0.42, 0.24), metallic=0.75, roughness=0.38)

    parts = []
    # Main shaft
    parts.append(add_cylinder("Shaft", 0.08, 1.65, loc=(0, 0, 0.75), mat=m_iron))
    # Top ring
    parts.append(add_torus("TopRing", 0.18, 0.045, loc=(0, 0, -0.10), rot=(math.pi / 2, 0, 0), mat=m_bronze))
    # Crossbar stock
    parts.append(add_beveled_box("Stock", (0.68, 0.14, 0.14), loc=(0, 0, 0.22), bevel=0.03, mat=m_bronze))
    # Heavy curved anchor arms & flukes
    parts.append(add_beveled_box("ArmBase", (0.96, 0.18, 0.20), loc=(0, 0, 1.52), bevel=0.04, mat=m_iron))
    parts.append(add_beveled_box("ArmL", (0.20, 0.16, 0.54), loc=(-0.50, 0, 1.34), rot=(0, 0.42, 0), bevel=0.03, mat=m_iron))
    parts.append(add_beveled_box("ArmR", (0.20, 0.16, 0.54), loc=(0.50, 0, 1.34), rot=(0, -0.42, 0), bevel=0.03, mat=m_iron))
    parts.append(add_cone("FlukeL", 0.18, 0.02, 0.34, loc=(-0.60, 0, 1.06), rot=(0, 2.7, 0), verts=4, mat=m_glow))
    parts.append(add_cone("FlukeR", 0.18, 0.02, 0.34, loc=(0.60, 0, 1.06), rot=(0, -2.7, 0), verts=4, mat=m_glow))
    parts.append(add_sphere("AbyssOrb", 0.16, loc=(0, 0, 1.56), mat=m_glow))

    join_objects(parts, "WeaponKraken", ground_min_z=False)
    export_glb("weapon_kraken.glb")


def build_weapon_cerberus():
    """CERBERUS — 冥犬の籠手: Oversized obsidian & ember clawed gauntlet."""
    clear_scene()
    m_obs = make_mat("CerbMetal", (0.14, 0.12, 0.14), metallic=0.78, roughness=0.3)
    m_fire = make_mat("CerbEmber", (1.0, 0.18, 0.08), metallic=0.1, roughness=0.2, emission=(1.0, 0.2, 0.08), emission_strength=2.8)
    m_gold = make_mat("CerbGold", (0.85, 0.55, 0.18), metallic=0.8, roughness=0.3)

    parts = []
    # Bulky fist housing
    parts.append(add_beveled_box("FistMain", (0.48, 0.46, 0.56), loc=(0, 0, 0.25), bevel=0.08, mat=m_obs))
    parts.append(add_beveled_box("Forearm", (0.38, 0.36, 0.42), loc=(0, 0, -0.18), bevel=0.06, mat=m_obs))
    parts.append(add_torus("Cuff", 0.24, 0.05, loc=(0, 0, -0.02), mat=m_gold))
    # Glowing Hellhound jaw crest on knuckles
    parts.append(add_beveled_box("EmberPlate", (0.44, 0.14, 0.28), loc=(0, 0.20, 0.30), bevel=0.03, mat=m_fire))
    # 3 giant fiery claws
    for idx, x in enumerate([-0.16, 0.0, 0.16]):
        parts.append(add_cone(f"Claw{idx}", 0.075, 0.012, 0.46, loc=(x, 0.04, 0.72), verts=6, mat=m_fire))

    join_objects(parts, "WeaponCerberus", ground_min_z=False)
    export_glb("weapon_cerberus.glb")


def build_weapon_medusa():
    """MEDUSA — 石蛇の弓: Serpent-carved emerald-gem bow."""
    clear_scene()
    m_jade = make_mat("MedusaBronze", (0.20, 0.36, 0.24), metallic=0.65, roughness=0.32)
    m_gem = make_mat("MedusaEmerald", (0.14, 0.96, 0.42), metallic=0.1, roughness=0.15, emission=(0.14, 0.96, 0.42), emission_strength=2.6)
    m_gold = make_mat("MedusaGold", (0.86, 0.76, 0.36), metallic=0.82, roughness=0.25)

    parts = []
    # Curved bow limbs (built in X-Z plane, pointing along +Y)
    parts.append(add_beveled_box("Riser", (0.12, 0.14, 0.42), loc=(0, 0.18, 0), bevel=0.03, mat=m_gold))
    parts.append(add_sphere("CenterGem", 0.12, loc=(0, 0.26, 0), mat=m_gem))
    parts.append(add_beveled_box("LimbU1", (0.10, 0.12, 0.62), loc=(0, 0.08, 0.46), rot=(0.35, 0, 0), bevel=0.03, mat=m_jade))
    parts.append(add_beveled_box("LimbU2", (0.08, 0.10, 0.50), loc=(0, -0.14, 0.92), rot=(0.68, 0, 0), bevel=0.02, mat=m_jade))
    parts.append(add_beveled_box("LimbD1", (0.10, 0.12, 0.62), loc=(0, 0.08, -0.46), rot=(-0.35, 0, 0), bevel=0.03, mat=m_jade))
    parts.append(add_beveled_box("LimbD2", (0.08, 0.10, 0.50), loc=(0, -0.14, -0.92), rot=(-0.68, 0, 0), bevel=0.02, mat=m_jade))
    # Serpent fang tips
    parts.append(add_cone("SerpentTipU", 0.09, 0.015, 0.28, loc=(0, -0.34, 1.16), rot=(0.9, 0, 0), mat=m_gem))
    parts.append(add_cone("SerpentTipD", 0.09, 0.015, 0.28, loc=(0, -0.34, -1.16), rot=(-0.9, 0, 0), mat=m_gem))
    # Glowing bowstring
    parts.append(add_cylinder("String", 0.018, 2.15, loc=(0, -0.32, 0), mat=m_gem))

    join_objects(parts, "WeaponMedusa", ground_min_z=False)
    export_glb("weapon_medusa.glb")


def build_weapon_thunderbird():
    """THUNDERBIRD — 雷鳥の槍: Blue & gold crackling thunder lance."""
    clear_scene()
    m_gold = make_mat("ThunderGold", (0.96, 0.80, 0.24), metallic=0.88, roughness=0.22)
    m_bolt = make_mat("ThunderBlue", (0.22, 0.78, 1.0), metallic=0.1, roughness=0.15, emission=(0.25, 0.82, 1.0), emission_strength=3.0)
    m_shaft = make_mat("ThunderShaft", (0.16, 0.22, 0.36), metallic=0.65, roughness=0.32)

    parts = []
    parts.append(add_cylinder("Shaft", 0.055, 2.05, loc=(0, 0, 0.55), mat=m_shaft))
    parts.append(add_cone("ButtSpike", 0.07, 0.01, 0.26, loc=(0, 0, -0.58), rot=(math.pi, 0, 0), mat=m_gold))
    # Winged thunder collar
    parts.append(add_beveled_box("WingL", (0.42, 0.08, 0.18), loc=(-0.22, 0, 1.50), rot=(0, 0.5, 0), bevel=0.02, mat=m_gold))
    parts.append(add_beveled_box("WingR", (0.42, 0.08, 0.18), loc=(0.22, 0, 1.50), rot=(0, -0.5, 0), bevel=0.02, mat=m_gold))
    # Crackling spearhead
    parts.append(add_cone("SpearHead", 0.16, 0.01, 0.78, loc=(0, 0, 1.96), verts=4, mat=m_bolt))
    parts.append(add_sphere("VoltCore", 0.12, loc=(0, 0, 1.55), mat=m_bolt))

    join_objects(parts, "WeaponThunderbird", ground_min_z=False)
    export_glb("weapon_thunderbird.glb")


def build_weapon_leviathan():
    """LEVIATHAN — 海蛇の大鎌: Giant azure sea-serpent curved scythe."""
    clear_scene()
    m_shaft = make_mat("LevShaft", (0.12, 0.24, 0.38), metallic=0.7, roughness=0.3)
    m_aqua = make_mat("LevAqua", (0.10, 0.72, 1.0), metallic=0.15, roughness=0.18, emission=(0.12, 0.78, 1.0), emission_strength=2.6)
    m_silver = make_mat("LevSilver", (0.76, 0.88, 0.96), metallic=0.88, roughness=0.2)

    parts = []
    parts.append(add_cylinder("Shaft", 0.06, 2.10, loc=(0, 0, 0.65), mat=m_shaft))
    parts.append(add_sphere("SerpentCrest", 0.16, loc=(0, 0, 1.72), mat=m_aqua))
    # Giant curved crescent scythe blade extending to +X
    parts.append(add_beveled_box("Blade1", (0.76, 0.09, 0.24), loc=(0.38, 0, 1.70), rot=(0, 0.18, 0), bevel=0.025, mat=m_silver))
    parts.append(add_beveled_box("Blade2", (0.68, 0.07, 0.20), loc=(0.94, 0, 1.46), rot=(0, 0.72, 0), bevel=0.02, mat=m_aqua))
    parts.append(add_cone("BladeTip", 0.14, 0.01, 0.42, loc=(1.22, 0, 1.12), rot=(0, 2.45, 0), verts=4, mat=m_aqua))
    # Back fin counter-spike
    parts.append(add_cone("BackFin", 0.10, 0.01, 0.36, loc=(-0.22, 0, 1.76), rot=(0, -1.2, 0), verts=4, mat=m_aqua))

    join_objects(parts, "WeaponLeviathan", ground_min_z=False)
    export_glb("weapon_leviathan.glb")


def build_props():
    """Shared arena objective props: crystal, mythic core, legend ball, destructible crate."""
    # 1. Crystal
    clear_scene()
    m_crys = make_mat("CrystalGem", (0.72, 0.24, 1.0), metallic=0.15, roughness=0.12, emission=(0.78, 0.30, 1.0), emission_strength=2.6)
    parts = [
        add_cone("MainTop", 0.26, 0.01, 0.56, loc=(0, 0, 0.56), verts=6, mat=m_crys),
        add_cone("MainBot", 0.26, 0.01, 0.34, loc=(0, 0, 0.14), rot=(math.pi, 0, 0), verts=6, mat=m_crys),
    ]
    join_objects(parts, "PropCrystal", ground_min_z=True)
    export_glb("prop_crystal.glb")

    # 2. Mythic Core (SOUL BREAK)
    clear_scene()
    m_base = make_mat("CorePedestal", (0.22, 0.24, 0.30), metallic=0.65, roughness=0.35)
    m_gold = make_mat("CoreGold", (0.94, 0.76, 0.30), metallic=0.85, roughness=0.25)
    m_orb = make_mat("CoreCrystal", (0.28, 0.86, 1.0), metallic=0.1, roughness=0.12, emission=(0.30, 0.88, 1.0), emission_strength=2.8)
    parts = [
        add_cylinder("Base", 1.15, 0.45, loc=(0, 0, 0.225), verts=8, mat=m_base),
        add_torus("Ring1", 0.95, 0.09, loc=(0, 0, 1.35), rot=(0.4, 0.2, 0), mat=m_gold),
        add_torus("Ring2", 0.88, 0.07, loc=(0, 0, 1.35), rot=(-0.4, 0.5, 0.8), mat=m_gold),
        add_cone("CoreTop", 0.58, 0.02, 1.05, loc=(0, 0, 1.85), verts=6, mat=m_orb),
        add_cone("CoreBot", 0.58, 0.02, 0.85, loc=(0, 0, 0.90), rot=(math.pi, 0, 0), verts=6, mat=m_orb),
    ]
    join_objects(parts, "PropCore", ground_min_z=True)
    export_glb("prop_core.glb")

    # 3. Legend Ball
    clear_scene()
    m_ball = make_mat("BallShell", (0.96, 0.96, 0.98), metallic=0.25, roughness=0.28)
    m_band = make_mat("BallGlow", (1.0, 0.72, 0.16), metallic=0.4, roughness=0.2, emission=(1.0, 0.72, 0.16), emission_strength=2.2)
    parts = [
        add_sphere("BallCore", 0.48, loc=(0, 0, 0.48), mat=m_ball),
        add_torus("Band1", 0.48, 0.045, loc=(0, 0, 0.48), mat=m_band),
        add_torus("Band2", 0.48, 0.045, loc=(0, 0, 0.48), rot=(math.pi / 2, 0, 0), mat=m_band),
    ]
    join_objects(parts, "PropBall", ground_min_z=True)
    export_glb("prop_ball.glb")

    # 4. Destructible Rune Crate
    clear_scene()
    m_wood = make_mat("CrateStone", (0.44, 0.34, 0.24), metallic=0.1, roughness=0.65)
    m_frame = make_mat("CrateFrame", (0.76, 0.62, 0.30), metallic=0.72, roughness=0.32)
    m_rune = make_mat("CrateRune", (0.35, 0.92, 0.75), metallic=0.1, roughness=0.2, emission=(0.35, 0.92, 0.75), emission_strength=1.8)
    parts = [
        add_beveled_box("Body", (1.35, 1.35, 1.35), loc=(0, 0, 0.675), bevel=0.06, mat=m_wood),
        add_beveled_box("FrameX", (1.44, 0.24, 1.42), loc=(0, 0, 0.675), bevel=0.03, mat=m_frame),
        add_beveled_box("FrameY", (0.24, 1.44, 1.42), loc=(0, 0, 0.675), bevel=0.03, mat=m_frame),
        add_beveled_box("TopGem", (0.46, 0.46, 0.14), loc=(0, 0, 1.38), bevel=0.03, mat=m_rune),
    ]
    join_objects(parts, "PropCrate", ground_min_z=True)
    export_glb("prop_crate.glb")


if __name__ == "__main__":
    build_fighter()
    build_weapon_dragon()
    build_weapon_phoenix()
    build_weapon_ninetails()
    build_weapon_kraken()
    build_weapon_cerberus()
    build_weapon_medusa()
    build_weapon_thunderbird()
    build_weapon_leviathan()
    build_props()
    print("ALL MYTHIC ARMS MODELS GENERATED SUCCESSFULLY")
