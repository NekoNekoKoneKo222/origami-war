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


def build_weapon_yamata():
    """YAMATA — 八岐大蛇の八刃刀: Serpent-hilted multi-fang odachi with emerald venom spine."""
    clear_scene()
    m_blade = make_mat("YamataSteel", (0.14, 0.16, 0.22), metallic=0.8, roughness=0.28)
    m_venom = make_mat("YamataVenom", (0.28, 0.92, 0.45), metallic=0.1, roughness=0.2, emission=(0.28, 0.92, 0.45), emission_strength=2.5)
    m_gold = make_mat("YamataGold", (0.85, 0.68, 0.25), metallic=0.85, roughness=0.26)
    parts = [
        add_cylinder("Grip", 0.048, 0.52, loc=(0, 0, -0.18), verts=10, mat=m_blade),
        add_torus("Tsuba", 0.22, 0.045, loc=(0, 0, 0.10), mat=m_gold),
        add_beveled_box("MainBlade", (0.22, 0.07, 1.55), loc=(0, 0, 0.92), bevel=0.02, mat=m_blade),
        add_cone("Tip", 0.16, 0.01, 0.42, loc=(0, 0, 1.88), verts=4, mat=m_venom),
    ]
    # 8 small serpent fangs flanking the spine
    for i in range(4):
        z = 0.42 + i * 0.34
        parts.append(add_cone(f"FangL{i}", 0.06, 0.01, 0.24, loc=(-0.18, 0, z), rot=(0, -1.05, 0), verts=4, mat=m_venom))
        parts.append(add_cone(f"FangR{i}", 0.06, 0.01, 0.24, loc=(0.18, 0, z), rot=(0, 1.05, 0), verts=4, mat=m_venom))
    join_objects(parts, "WeaponYamata", ground_min_z=False)
    export_glb("weapon_yamata.glb")


def build_weapon_yatagarasu():
    """YATAGARASU — 八咫烏の黒羽短剣: Triple-feathered obsidian sun-crow dagger."""
    clear_scene()
    m_obs = make_mat("CrowObsidian", (0.10, 0.10, 0.14), metallic=0.75, roughness=0.28)
    m_sun = make_mat("CrowSun", (1.0, 0.72, 0.18), metallic=0.2, roughness=0.2, emission=(1.0, 0.72, 0.18), emission_strength=2.6)
    parts = [
        add_cylinder("Grip", 0.042, 0.34, loc=(0, 0, -0.06), verts=10, mat=m_obs),
        add_sphere("SunCore", 0.10, loc=(0, 0, 0.16), segs=12, rings=8, mat=m_sun),
        # Three splayed feather blades
        add_beveled_box("BladeC", (0.15, 0.045, 0.96), loc=(0, 0, 0.72), bevel=0.015, mat=m_obs),
        add_cone("TipC", 0.11, 0.01, 0.30, loc=(0, 0, 1.32), verts=4, mat=m_sun),
        add_beveled_box("BladeL", (0.11, 0.04, 0.72), loc=(-0.22, 0, 0.60), rot=(0, -0.32, 0), bevel=0.012, mat=m_obs),
        add_beveled_box("BladeR", (0.11, 0.04, 0.72), loc=(0.22, 0, 0.60), rot=(0, 0.32, 0), bevel=0.012, mat=m_obs),
    ]
    join_objects(parts, "WeaponYatagarasu", ground_min_z=False)
    export_glb("weapon_yatagarasu.glb")


def build_weapon_tengu():
    """TENGU — 天狗の羽団扇: Crimson-feathered great leaf war-fan."""
    clear_scene()
    m_red = make_mat("TenguRed", (0.86, 0.16, 0.18), metallic=0.15, roughness=0.45)
    m_wind = make_mat("TenguWind", (0.55, 1.0, 0.88), metallic=0.1, roughness=0.2, emission=(0.55, 1.0, 0.88), emission_strength=2.0)
    m_wood = make_mat("TenguWood", (0.36, 0.20, 0.12), metallic=0.1, roughness=0.65)
    parts = [
        add_cylinder("Handle", 0.055, 0.75, loc=(0, 0, 0.12), verts=10, mat=m_wood),
        add_sphere("Boss", 0.16, loc=(0, 0, 0.62), segs=12, rings=8, mat=m_wind),
    ]
    for i in range(7):
        ang = -0.85 + (i / 6.0) * 1.70
        r = 0.56 if i in (0, 6) else 0.74
        cx = math.sin(ang) * r
        cz = 0.56 + math.cos(ang) * r
        parts.append(add_beveled_box(f"Feather{i}", (0.20, 0.05, 0.62), loc=(cx, 0, cz), rot=(0, ang, 0), bevel=0.015, mat=m_red))
    join_objects(parts, "WeaponTengu", ground_min_z=False)
    export_glb("weapon_tengu.glb")


def build_weapon_nue():
    """NUE — 鵺の変獣杖: Chimera staff with twin-ring lightning head."""
    clear_scene()
    m_dark = make_mat("NueObsidian", (0.18, 0.14, 0.28), metallic=0.65, roughness=0.32)
    m_bolt = make_mat("NueVolt", (0.68, 0.42, 1.0), metallic=0.15, roughness=0.2, emission=(0.68, 0.42, 1.0), emission_strength=2.6)
    m_gold = make_mat("NueGold", (0.94, 0.76, 0.24), metallic=0.85, roughness=0.24)
    parts = [
        add_cylinder("Staff", 0.055, 1.95, loc=(0, 0, 0.58), verts=10, mat=m_dark),
        add_torus("HeadRingA", 0.34, 0.055, loc=(0, 0, 1.66), rot=(math.pi / 2, 0, 0), mat=m_gold),
        add_torus("HeadRingB", 0.24, 0.045, loc=(0, 0, 1.66), rot=(0, math.pi / 2, 0), mat=m_bolt),
        add_sphere("CoreOrb", 0.15, loc=(0, 0, 1.66), segs=12, rings=8, mat=m_bolt),
        add_cone("HornL", 0.07, 0.01, 0.36, loc=(-0.26, 0, 1.96), rot=(0, -0.4, 0), verts=6, mat=m_gold),
        add_cone("HornR", 0.07, 0.01, 0.36, loc=(0.26, 0, 1.96), rot=(0, 0.4, 0), verts=6, mat=m_gold),
    ]
    join_objects(parts, "WeaponNue", ground_min_z=False)
    export_glb("weapon_nue.glb")


def build_weapon_oni():
    """ONI — 鬼の金棒: Heavy spiked iron kanabo war-club."""
    clear_scene()
    m_iron = make_mat("OniIron", (0.18, 0.16, 0.20), metallic=0.82, roughness=0.35)
    m_red = make_mat("OniCrimson", (0.95, 0.18, 0.16), metallic=0.2, roughness=0.25, emission=(0.95, 0.18, 0.16), emission_strength=2.2)
    m_gold = make_mat("OniGold", (0.86, 0.66, 0.22), metallic=0.82, roughness=0.28)
    parts = [
        add_cylinder("Handle", 0.065, 0.65, loc=(0, 0, 0.05), verts=10, mat=m_iron),
        add_cone("ClubBody", 0.16, 0.26, 1.38, loc=(0, 0, 1.05), verts=8, mat=m_iron),
        add_torus("Band1", 0.22, 0.04, loc=(0, 0, 0.56), mat=m_gold),
        add_torus("Band2", 0.26, 0.04, loc=(0, 0, 1.56), mat=m_gold),
    ]
    for ring_i, z in enumerate([0.78, 1.12, 1.44]):
        r = 0.20 + ring_i * 0.03
        for s in range(6):
            a = (s / 6.0) * math.pi * 2 + ring_i * 0.5
            parts.append(add_cone(f"Stud_{ring_i}_{s}", 0.055, 0.01, 0.16, loc=(math.cos(a) * r, math.sin(a) * r, z), rot=(0, math.pi / 2, a), verts=5, mat=m_red))
    join_objects(parts, "WeaponOni", ground_min_z=False)
    export_glb("weapon_oni.glb")


def build_weapon_yukionna():
    """YUKIONNA — 雪女の氷傘: Crystalline frost wagasa parasol."""
    clear_scene()
    m_ice = make_mat("YukiIce", (0.58, 0.88, 1.0), metallic=0.15, roughness=0.18, emission=(0.45, 0.85, 1.0), emission_strength=1.8)
    m_snow = make_mat("YukiSnow", (0.90, 0.96, 1.0), metallic=0.1, roughness=0.3)
    m_shaft = make_mat("YukiShaft", (0.20, 0.34, 0.50), metallic=0.65, roughness=0.3)
    parts = [
        add_cylinder("Shaft", 0.045, 1.65, loc=(0, 0, 0.52), verts=10, mat=m_shaft),
        add_cone("Canopy", 0.78, 0.08, 0.42, loc=(0, 0, 1.32), verts=10, mat=m_snow),
        add_torus("FrostRim", 0.76, 0.045, loc=(0, 0, 1.12), mat=m_ice),
        add_cone("TipCrystal", 0.10, 0.01, 0.36, loc=(0, 0, 1.68), verts=6, mat=m_ice),
    ]
    join_objects(parts, "WeaponYukionna", ground_min_z=False)
    export_glb("weapon_yukionna.glb")


def build_weapon_kamaitachi():
    """KAMAITACHI — 鎌鼬の三連鎌: Triple-crescent gale sickle."""
    clear_scene()
    m_steel = make_mat("KamaSteel", (0.76, 0.86, 0.90), metallic=0.85, roughness=0.22)
    m_gale = make_mat("KamaGale", (0.28, 0.96, 0.72), metallic=0.15, roughness=0.2, emission=(0.28, 0.96, 0.72), emission_strength=2.5)
    m_grip = make_mat("KamaGrip", (0.16, 0.22, 0.24), metallic=0.4, roughness=0.5)
    parts = [
        add_cylinder("Shaft", 0.05, 1.45, loc=(0, 0, 0.45), verts=10, mat=m_grip),
    ]
    for idx, z in enumerate([0.85, 1.12, 1.38]):
        parts.append(add_beveled_box(f"SickleA{idx}", (0.62 - idx * 0.06, 0.05, 0.14), loc=(0.30, 0, z), rot=(0, 0.22, 0), bevel=0.015, mat=m_steel))
        parts.append(add_cone(f"SickleTip{idx}", 0.09, 0.01, 0.34, loc=(0.66 - idx * 0.05, 0, z - 0.16), rot=(0, 2.5, 0), verts=4, mat=m_gale))
    join_objects(parts, "WeaponKamaitachi", ground_min_z=False)
    export_glb("weapon_kamaitachi.glb")


def build_weapon_kappa():
    """KAPPA — 河童の水輪: Jade & aqua twin-ring hydro chakram."""
    clear_scene()
    m_jade = make_mat("KappaJade", (0.16, 0.68, 0.48), metallic=0.45, roughness=0.3)
    m_water = make_mat("KappaWater", (0.18, 0.88, 1.0), metallic=0.1, roughness=0.16, emission=(0.18, 0.88, 1.0), emission_strength=2.4)
    parts = [
        add_torus("OuterRing", 0.56, 0.09, loc=(0, 0, 0.72), rot=(math.pi / 2, 0, 0), mat=m_jade),
        add_torus("InnerRing", 0.36, 0.055, loc=(0, 0, 0.72), rot=(math.pi / 2, 0, 0), mat=m_water),
        add_cylinder("DishCore", 0.22, 0.10, loc=(0, 0, 0.72), rot=(math.pi / 2, 0, 0), verts=12, mat=m_water),
    ]
    for s in range(4):
        a = (s / 4.0) * math.pi * 2
        parts.append(add_cone(f"Fin{s}", 0.09, 0.01, 0.24, loc=(math.cos(a) * 0.68, 0, 0.72 + math.sin(a) * 0.68), rot=(0, math.pi / 2 - a, 0), verts=4, mat=m_water))
    join_objects(parts, "WeaponKappa", ground_min_z=False)
    export_glb("weapon_kappa.glb")


def build_weapon_baku():
    """BAKU — 獏の夢喰い灯籠: Ornate violet dream-eater lantern staff."""
    clear_scene()
    m_frame = make_mat("BakuFrame", (0.24, 0.18, 0.36), metallic=0.72, roughness=0.32)
    m_dream = make_mat("BakuDream", (0.76, 0.42, 1.0), metallic=0.1, roughness=0.18, emission=(0.76, 0.42, 1.0), emission_strength=2.8)
    m_gold = make_mat("BakuGold", (0.90, 0.74, 0.30), metallic=0.85, roughness=0.25)
    parts = [
        add_cylinder("Pole", 0.048, 1.65, loc=(0, 0, 0.52), verts=10, mat=m_frame),
        add_beveled_box("Hook", (0.45, 0.07, 0.09), loc=(0.20, 0, 1.38), bevel=0.015, mat=m_gold),
        add_cone("Roof", 0.36, 0.06, 0.24, loc=(0.40, 0, 1.24), verts=6, mat=m_frame),
        add_cylinder("LanternCore", 0.24, 0.42, loc=(0.40, 0, 0.94), verts=6, mat=m_dream),
        add_cone("Base", 0.28, 0.06, 0.16, loc=(0.40, 0, 0.68), rot=(math.pi, 0, 0), verts=6, mat=m_gold),
    ]
    join_objects(parts, "WeaponBaku", ground_min_z=False)
    export_glb("weapon_baku.glb")


def build_weapon_tsuchigumo():
    """TSUCHIGUMO — 土蜘蛛の糸車: Spoked obsidian spider-wheel spindle."""
    clear_scene()
    m_dark = make_mat("SpiderDark", (0.14, 0.10, 0.18), metallic=0.72, roughness=0.32)
    m_silk = make_mat("SpiderSilk", (0.86, 0.34, 1.0), metallic=0.1, roughness=0.2, emission=(0.86, 0.34, 1.0), emission_strength=2.4)
    parts = [
        add_cylinder("Shaft", 0.05, 1.25, loc=(0, 0, 0.35), verts=10, mat=m_dark),
        add_torus("WebRim", 0.52, 0.07, loc=(0, 0, 1.12), rot=(math.pi / 2, 0, 0), mat=m_dark),
        add_sphere("Hub", 0.16, loc=(0, 0, 1.12), segs=12, rings=8, mat=m_silk),
    ]
    for s in range(6):
        a = (s / 6.0) * math.pi * 2
        parts.append(add_cylinder(f"Spoke{s}", 0.03, 0.98, loc=(0, 0, 1.12), rot=(0, a, 0), verts=6, mat=m_silk))
    join_objects(parts, "WeaponTsuchigumo", ground_min_z=False)
    export_glb("weapon_tsuchigumo.glb")


def build_weapon_byakko():
    """BYAKKO — 白虎の双爪: Ivory & cyan-lightning saber-tiger claw gauntlet."""
    clear_scene()
    m_ivory = make_mat("ByakkoIvory", (0.94, 0.94, 0.98), metallic=0.35, roughness=0.28)
    m_volt = make_mat("ByakkoVolt", (0.30, 0.88, 1.0), metallic=0.15, roughness=0.18, emission=(0.30, 0.88, 1.0), emission_strength=2.6)
    m_stripe = make_mat("ByakkoStripe", (0.14, 0.16, 0.22), metallic=0.6, roughness=0.35)
    parts = [
        add_beveled_box("Gauntlet", (0.44, 0.40, 0.52), loc=(0, 0, 0.22), bevel=0.06, mat=m_ivory),
        add_beveled_box("Stripe", (0.46, 0.12, 0.18), loc=(0, 0.18, 0.26), bevel=0.02, mat=m_stripe),
    ]
    for idx, x in enumerate([-0.18, -0.06, 0.06, 0.18]):
        parts.append(add_cone(f"TigerClaw{idx}", 0.055, 0.01, 0.54, loc=(x, 0.05, 0.72), verts=5, mat=m_volt))
    join_objects(parts, "WeaponByakko", ground_min_z=False)
    export_glb("weapon_byakko.glb")


def build_weapon_genbu():
    """GENBU — 玄武の甲羅盾: Hexagonal tortoise-shell tower shield."""
    clear_scene()
    m_shell = make_mat("GenbuShell", (0.18, 0.42, 0.36), metallic=0.55, roughness=0.35)
    m_gold = make_mat("GenbuGold", (0.86, 0.74, 0.30), metallic=0.85, roughness=0.25)
    m_jade = make_mat("GenbuJade", (0.24, 0.96, 0.68), metallic=0.1, roughness=0.2, emission=(0.24, 0.96, 0.68), emission_strength=2.2)
    parts = [
        add_cylinder("ShieldPlate", 0.68, 0.18, loc=(0, 0.12, 0.72), rot=(math.pi / 2, 0, 0), verts=6, mat=m_shell),
        add_torus("ShieldRim", 0.66, 0.06, loc=(0, 0.14, 0.72), rot=(math.pi / 2, 0, 0), mat=m_gold),
        add_cylinder("CenterBoss", 0.26, 0.14, loc=(0, 0.22, 0.72), rot=(math.pi / 2, 0, 0), verts=6, mat=m_jade),
    ]
    join_objects(parts, "WeaponGenbu", ground_min_z=False)
    export_glb("weapon_genbu.glb")


def build_weapon_fenrir():
    """FENRIR — フェンリルの魔狼牙: Frost-chained wolf-jaw fang blade."""
    clear_scene()
    m_steel = make_mat("FenrirSteel", (0.22, 0.28, 0.40), metallic=0.78, roughness=0.3)
    m_frost = make_mat("FenrirFrost", (0.34, 0.78, 1.0), metallic=0.15, roughness=0.18, emission=(0.34, 0.78, 1.0), emission_strength=2.6)
    parts = [
        add_cylinder("Grip", 0.05, 0.44, loc=(0, 0, -0.10), verts=10, mat=m_steel),
        add_beveled_box("JawGuard", (0.52, 0.16, 0.22), loc=(0, 0, 0.18), bevel=0.03, mat=m_steel),
        add_beveled_box("FangBladeA", (0.20, 0.08, 1.18), loc=(-0.10, 0, 0.86), rot=(0, -0.08, 0), bevel=0.02, mat=m_steel),
        add_beveled_box("FangBladeB", (0.16, 0.06, 1.05), loc=(0.12, 0, 0.82), rot=(0, 0.12, 0), bevel=0.015, mat=m_frost),
        add_cone("TipA", 0.14, 0.01, 0.36, loc=(-0.14, 0, 1.60), verts=4, mat=m_frost),
        add_cone("TipB", 0.12, 0.01, 0.32, loc=(0.18, 0, 1.48), verts=4, mat=m_frost),
    ]
    join_objects(parts, "WeaponFenrir", ground_min_z=False)
    export_glb("weapon_fenrir.glb")


def build_weapon_raiju():
    """RAIJU — 雷獣の雷太鼓: Tomoe thunder drum ring."""
    clear_scene()
    m_wood = make_mat("RaijuWood", (0.48, 0.14, 0.14), metallic=0.25, roughness=0.4)
    m_drum = make_mat("RaijuDrum", (0.98, 0.94, 0.78), metallic=0.05, roughness=0.45)
    m_bolt = make_mat("RaijuBolt", (1.0, 0.88, 0.22), metallic=0.15, roughness=0.18, emission=(1.0, 0.88, 0.22), emission_strength=2.8)
    parts = [
        add_torus("Halo", 0.56, 0.05, loc=(0, 0, 0.86), rot=(math.pi / 2, 0, 0), mat=m_bolt),
    ]
    for s in range(5):
        a = (s / 5.0) * math.pi * 2
        x = math.cos(a) * 0.56
        z = 0.86 + math.sin(a) * 0.56
        parts.append(add_cylinder(f"DrumRim{s}", 0.17, 0.14, loc=(x, 0, z), rot=(math.pi / 2, 0, 0), verts=10, mat=m_wood))
        parts.append(add_cylinder(f"DrumFace{s}", 0.13, 0.16, loc=(x, 0, z), rot=(math.pi / 2, 0, 0), verts=10, mat=m_drum))
    join_objects(parts, "WeaponRaiju", ground_min_z=False)
    export_glb("weapon_raiju.glb")


def build_weapon_mimic():
    """MIMIC — ミミックの宝箱: Toothed gold-banded mimic treasure chest."""
    clear_scene()
    m_wood = make_mat("MimicWood", (0.42, 0.22, 0.10), metallic=0.15, roughness=0.55)
    m_gold = make_mat("MimicGold", (0.96, 0.78, 0.24), metallic=0.88, roughness=0.22)
    m_maw = make_mat("MimicMaw", (0.96, 0.16, 0.42), metallic=0.1, roughness=0.2, emission=(0.96, 0.16, 0.42), emission_strength=2.4)
    m_tooth = make_mat("MimicTooth", (0.96, 0.94, 0.88), metallic=0.1, roughness=0.3)
    parts = [
        add_beveled_box("ChestBot", (0.74, 0.50, 0.40), loc=(0, 0, 0.48), bevel=0.04, mat=m_wood),
        add_beveled_box("ChestLid", (0.76, 0.48, 0.28), loc=(0, -0.06, 0.92), rot=(-0.42, 0, 0), bevel=0.04, mat=m_wood),
        add_beveled_box("GoldBand", (0.78, 0.54, 0.10), loc=(0, 0, 0.48), bevel=0.02, mat=m_gold),
        add_sphere("MawGlow", 0.24, loc=(0, 0.08, 0.72), scale=(1.2, 0.8, 0.6), segs=12, rings=8, mat=m_maw),
    ]
    for i, x in enumerate([-0.24, -0.08, 0.08, 0.24]):
        parts.append(add_cone(f"Tooth{i}", 0.045, 0.01, 0.14, loc=(x, 0.22, 0.72), verts=4, mat=m_tooth))
    join_objects(parts, "WeaponMimic", ground_min_z=False)
    export_glb("weapon_mimic.glb")


def build_weapon_hydra():
    """HYDRA — ヒュドラの毒蛇鞭: Segmented triple-head venom chain-whip."""
    clear_scene()
    m_scale = make_mat("HydraScale", (0.14, 0.36, 0.24), metallic=0.55, roughness=0.34)
    m_acid = make_mat("HydraAcid", (0.30, 0.98, 0.40), metallic=0.1, roughness=0.18, emission=(0.30, 0.98, 0.40), emission_strength=2.6)
    parts = [
        add_cylinder("Handle", 0.055, 0.48, loc=(0, 0, 0.0), verts=10, mat=m_scale),
    ]
    for i in range(6):
        z = 0.36 + i * 0.24
        x = math.sin(i * 0.9) * 0.16
        parts.append(add_sphere(f"Seg{i}", 0.095 - i * 0.006, loc=(x, 0, z), segs=10, rings=6, mat=m_scale))
    # 3 venom heads at tip
    for idx, (ox, ang) in enumerate([(-0.22, -0.4), (0.0, 0.0), (0.22, 0.4)]):
        parts.append(add_cone(f"Head{idx}", 0.10, 0.015, 0.34, loc=(ox, 0, 1.82), rot=(0, ang, 0), verts=5, mat=m_acid))
    join_objects(parts, "WeaponHydra", ground_min_z=False)
    export_glb("weapon_hydra.glb")


def build_weapon_suzaku():
    """SUZAKU — 朱雀の紅蓮弓: Winged crimson-gold phoenix longbow."""
    clear_scene()
    m_crimson = make_mat("SuzakuCrimson", (0.94, 0.18, 0.14), metallic=0.45, roughness=0.28)
    m_gold = make_mat("SuzakuGold", (1.0, 0.80, 0.24), metallic=0.85, roughness=0.22)
    m_flame = make_mat("SuzakuFlame", (1.0, 0.48, 0.12), metallic=0.1, roughness=0.18, emission=(1.0, 0.48, 0.12), emission_strength=2.8)
    parts = [
        add_beveled_box("Riser", (0.12, 0.14, 0.44), loc=(0, 0.20, 0), bevel=0.025, mat=m_gold),
        add_beveled_box("WingU1", (0.12, 0.14, 0.66), loc=(0, 0.08, 0.48), rot=(0.32, 0, 0), bevel=0.025, mat=m_crimson),
        add_beveled_box("WingU2", (0.10, 0.12, 0.56), loc=(0, -0.16, 0.98), rot=(0.64, 0, 0), bevel=0.02, mat=m_flame),
        add_beveled_box("WingD1", (0.12, 0.14, 0.66), loc=(0, 0.08, -0.48), rot=(-0.32, 0, 0), bevel=0.025, mat=m_crimson),
        add_beveled_box("WingD2", (0.10, 0.12, 0.56), loc=(0, -0.16, -0.98), rot=(-0.64, 0, 0), bevel=0.02, mat=m_flame),
        add_cylinder("Arrow", 0.03, 1.30, loc=(0, 0.18, 0), rot=(math.pi / 2, 0, 0), verts=8, mat=m_flame),
        add_cone("ArrowHead", 0.09, 0.01, 0.28, loc=(0, 0.88, 0), rot=(-math.pi / 2, 0, 0), verts=4, mat=m_flame),
    ]
    join_objects(parts, "WeaponSuzaku", ground_min_z=False)
    export_glb("weapon_suzaku.glb")


def build_weapon_nekomata():
    """NEKOMATA — 猫又の双尾鈴: Forked twin-tail spirit rod with twin glowing suzu bells."""
    clear_scene()
    m_lacq = make_mat("NekoLacquer", (0.20, 0.12, 0.26), metallic=0.5, roughness=0.32)
    m_bell = make_mat("NekoBell", (1.0, 0.52, 0.86), metallic=0.35, roughness=0.2, emission=(1.0, 0.48, 0.82), emission_strength=2.4)
    m_gold = make_mat("NekoGold", (0.96, 0.80, 0.32), metallic=0.86, roughness=0.22)
    parts = [
        add_cylinder("Shaft", 0.048, 1.15, loc=(0, 0, 0.32), verts=10, mat=m_lacq),
        add_beveled_box("ForkL", (0.08, 0.08, 0.68), loc=(-0.20, 0, 1.12), rot=(0, -0.45, 0), bevel=0.02, mat=m_gold),
        add_beveled_box("ForkR", (0.08, 0.08, 0.68), loc=(0.20, 0, 1.12), rot=(0, 0.45, 0), bevel=0.02, mat=m_gold),
        add_sphere("BellL", 0.20, loc=(-0.36, 0, 1.48), segs=12, rings=8, mat=m_bell),
        add_sphere("BellR", 0.20, loc=(0.36, 0, 1.48), segs=12, rings=8, mat=m_bell),
    ]
    join_objects(parts, "WeaponNekomata", ground_min_z=False)
    export_glb("weapon_nekomata.glb")


def build_weapon_behemoth():
    """BEHEMOTH — ベヒーモスの地殻槌: Colossal magma-cracked tectonic warhammer."""
    clear_scene()
    m_rock = make_mat("BeheRock", (0.28, 0.22, 0.18), metallic=0.25, roughness=0.72)
    m_magma = make_mat("BeheMagma", (1.0, 0.42, 0.10), metallic=0.1, roughness=0.22, emission=(1.0, 0.42, 0.10), emission_strength=2.8)
    m_iron = make_mat("BeheIron", (0.24, 0.24, 0.28), metallic=0.75, roughness=0.35)
    parts = [
        add_cylinder("Shaft", 0.075, 1.72, loc=(0, 0, 0.56), verts=10, mat=m_iron),
        add_beveled_box("HammerHead", (1.05, 0.52, 0.56), loc=(0, 0, 1.46), bevel=0.06, mat=m_rock),
        add_beveled_box("MagmaCore", (1.10, 0.20, 0.18), loc=(0, 0, 1.46), bevel=0.02, mat=m_magma),
        add_beveled_box("BandL", (0.14, 0.56, 0.60), loc=(-0.32, 0, 1.46), bevel=0.02, mat=m_iron),
        add_beveled_box("BandR", (0.14, 0.56, 0.60), loc=(0.32, 0, 1.46), bevel=0.02, mat=m_iron),
    ]
    join_objects(parts, "WeaponBehemoth", ground_min_z=False)
    export_glb("weapon_behemoth.glb")


def build_weapon_tanuki():
    """TANUKI — 化け狸の変化槌: Oversized wooden uchide-no-kozuchi mallet with glowing leaf crest."""
    clear_scene()
    m_wood = make_mat("TanukiWood", (0.58, 0.36, 0.16), metallic=0.1, roughness=0.58)
    m_gold = make_mat("TanukiGold", (0.96, 0.78, 0.24), metallic=0.85, roughness=0.24)
    m_leaf = make_mat("TanukiLeaf", (0.36, 0.94, 0.48), metallic=0.1, roughness=0.22, emission=(0.36, 0.94, 0.48), emission_strength=2.2)
    parts = [
        add_cylinder("Handle", 0.065, 1.15, loc=(0, 0, 0.28), verts=10, mat=m_wood),
        add_cylinder("MalletHead", 0.32, 0.88, loc=(0, 0, 1.05), rot=(0, math.pi / 2, 0), verts=12, mat=m_wood),
        add_torus("CapL", 0.32, 0.05, loc=(-0.40, 0, 1.05), rot=(0, math.pi / 2, 0), mat=m_gold),
        add_torus("CapR", 0.32, 0.05, loc=(0.40, 0, 1.05), rot=(0, math.pi / 2, 0), mat=m_gold),
        add_beveled_box("LeafCrest", (0.28, 0.06, 0.24), loc=(0, 0.33, 1.05), rot=(0, 0, 0.3), bevel=0.02, mat=m_leaf),
    ]
    join_objects(parts, "WeaponTanuki", ground_min_z=False)
    export_glb("weapon_tanuki.glb")


def build_weapon_zashiki():
    """ZASHIKI — 座敷童子の福鈴: Sacred shinto kagura-suzu bell wand."""
    clear_scene()
    m_red = make_mat("ZashikiRed", (0.88, 0.18, 0.22), metallic=0.2, roughness=0.4)
    m_gold = make_mat("ZashikiGold", (1.0, 0.84, 0.28), metallic=0.88, roughness=0.2, emission=(1.0, 0.82, 0.25), emission_strength=1.5)
    m_glow = make_mat("ZashikiGlow", (1.0, 0.95, 0.65), metallic=0.1, roughness=0.2, emission=(1.0, 0.95, 0.65), emission_strength=2.4)
    parts = [
        add_cylinder("Handle", 0.048, 0.85, loc=(0, 0, 0.18), verts=10, mat=m_red),
        add_torus("Tier1", 0.28, 0.035, loc=(0, 0, 0.78), mat=m_gold),
        add_torus("Tier2", 0.20, 0.03, loc=(0, 0, 1.06), mat=m_gold),
        add_sphere("TopBell", 0.14, loc=(0, 0, 1.32), segs=12, rings=8, mat=m_glow),
    ]
    for s in range(5):
        a = (s / 5.0) * math.pi * 2
        parts.append(add_sphere(f"Bell1_{s}", 0.09, loc=(math.cos(a) * 0.28, math.sin(a) * 0.28, 0.78), segs=8, rings=6, mat=m_gold))
    for s in range(3):
        a = (s / 3.0) * math.pi * 2
        parts.append(add_sphere(f"Bell2_{s}", 0.085, loc=(math.cos(a) * 0.20, math.sin(a) * 0.20, 1.06), segs=8, rings=6, mat=m_glow))
    join_objects(parts, "WeaponZashiki", ground_min_z=False)
    export_glb("weapon_zashiki.glb")


def build_weapon_jormungandr():
    """JORMUNGANDR — ヨルムンガンドの世界蛇鎖: Ouroboros serpent-headed chain-ring."""
    clear_scene()
    m_iron = make_mat("JormIron", (0.14, 0.24, 0.26), metallic=0.78, roughness=0.32)
    m_glow = make_mat("JormEmerald", (0.20, 0.94, 0.62), metallic=0.15, roughness=0.18, emission=(0.20, 0.94, 0.62), emission_strength=2.6)
    parts = [
        add_cylinder("Grip", 0.055, 0.60, loc=(0, 0, 0.08), verts=10, mat=m_iron),
        add_torus("ChainRing", 0.56, 0.095, loc=(0, 0, 0.92), rot=(math.pi / 2, 0, 0), mat=m_iron),
        add_cone("SerpentHead", 0.18, 0.04, 0.44, loc=(0, 0, 1.54), rot=(0, 0, 0), verts=6, mat=m_glow),
    ]
    for s in range(6):
        a = (s / 6.0) * math.pi * 2
        parts.append(add_cone(f"Scale{s}", 0.08, 0.01, 0.22, loc=(math.cos(a) * 0.68, 0, 0.92 + math.sin(a) * 0.68), rot=(0, math.pi / 2 - a, 0), verts=4, mat=m_glow))
    join_objects(parts, "WeaponJormungandr", ground_min_z=False)
    export_glb("weapon_jormungandr.glb")


def build_weapon_clock_1999():
    """1999 — 終末予言の大時計: Apocalyptic brass & crimson grand clock-staff with pendulum blade."""
    clear_scene()
    m_brass = make_mat("ClockBrass", (0.82, 0.64, 0.24), metallic=0.85, roughness=0.28)
    m_dark = make_mat("ClockObsidian", (0.12, 0.08, 0.12), metallic=0.55, roughness=0.4)
    m_crimson = make_mat("ClockCrimson", (0.92, 0.12, 0.28), metallic=0.2, roughness=0.2, emission=(0.95, 0.14, 0.30), emission_strength=2.6)
    m_face = make_mat("ClockFace", (0.94, 0.90, 0.78), metallic=0.1, roughness=0.35, emission=(0.98, 0.85, 0.55), emission_strength=0.9)
    parts = [
        add_cylinder("Shaft", 0.055, 1.35, loc=(0, 0, 0.25), verts=10, mat=m_dark),
        add_cone("PendulumTip", 0.16, 0.02, 0.42, loc=(0, 0, -0.52), rot=(math.pi, 0, 0), verts=6, mat=m_crimson),
        add_torus("ClockRim", 0.48, 0.075, loc=(0, 0, 1.18), rot=(math.pi / 2, 0, 0), mat=m_brass),
        add_cylinder("ClockDial", 0.44, 0.09, loc=(0, 0, 1.18), rot=(math.pi / 2, 0, 0), verts=16, mat=m_face),
        add_beveled_box("HourHand", (0.06, 0.14, 0.28), loc=(0.08, 0, 1.28), rot=(0, -0.45, 0), bevel=0.01, mat=m_crimson),
        add_beveled_box("MinHand", (0.045, 0.14, 0.38), loc=(-0.06, 0, 1.32), rot=(0, 0.35, 0), bevel=0.01, mat=m_dark),
        add_sphere("CenterPin", 0.09, loc=(0, 0, 1.18), segs=10, rings=8, mat=m_crimson),
    ]
    for s in range(7):
        a = (s / 7.0) * math.pi * 2
        parts.append(add_cone(f"Tick{s}", 0.055, 0.01, 0.18, loc=(math.cos(a) * 0.58, 0, 1.18 + math.sin(a) * 0.58), rot=(0, math.pi / 2 - a, 0), verts=4, mat=m_brass))
    join_objects(parts, "WeaponClock1999", ground_min_z=False)
    export_glb("weapon_clock_1999.glb")


def build_weapon_white_eyes():
    """WHITE EYES — 白眼の侵食ツルハシ: Jagged obsidian erosion pickaxe with glowing pale-white eye core."""
    clear_scene()
    m_void = make_mat("VoidObsidian", (0.09, 0.10, 0.14), metallic=0.68, roughness=0.35)
    m_slate = make_mat("VoidSlate", (0.24, 0.27, 0.34), metallic=0.55, roughness=0.4)
    m_eye = make_mat("WhiteEyeGlow", (0.96, 0.98, 1.0), metallic=0.05, roughness=0.12, emission=(0.94, 0.97, 1.0), emission_strength=3.2)
    parts = [
        add_cylinder("Handle", 0.055, 1.55, loc=(0, 0, 0.45), verts=10, mat=m_slate),
        add_beveled_box("HeadCore", (0.34, 0.22, 0.30), loc=(0, 0, 1.24), bevel=0.03, mat=m_void),
        add_cone("PickLeft", 0.14, 0.02, 0.72, loc=(-0.44, 0, 1.18), rot=(0, math.pi / 2 + 0.25, 0), verts=5, mat=m_void),
        add_cone("PickRight", 0.14, 0.02, 0.72, loc=(0.44, 0, 1.18), rot=(0, -math.pi / 2 - 0.25, 0), verts=5, mat=m_void),
        add_sphere("EyeCore", 0.14, loc=(0, 0.09, 1.24), scale=(1.15, 0.55, 0.72), segs=12, rings=8, mat=m_eye),
        add_sphere("EyeCoreBack", 0.14, loc=(0, -0.09, 1.24), scale=(1.15, 0.55, 0.72), segs=12, rings=8, mat=m_eye),
        add_beveled_box("EdgeGlowL", (0.48, 0.05, 0.06), loc=(-0.42, 0, 1.22), rot=(0, 0.25, 0), bevel=0.01, mat=m_eye),
        add_beveled_box("EdgeGlowR", (0.48, 0.05, 0.06), loc=(0.42, 0, 1.22), rot=(0, -0.25, 0), bevel=0.01, mat=m_eye),
    ]
    join_objects(parts, "WeaponWhiteEyes", ground_min_z=False)
    export_glb("weapon_white_eyes.glb")


def build_weapon_observer_zero():
    """OBSERVER ZERO — 無言主人公の視線: Original monolithic dark-glass ocular prism & concentric lens halo."""
    clear_scene()
    m_glass = make_mat("ObsGlass", (0.08, 0.12, 0.18), metallic=0.82, roughness=0.18)
    m_frame = make_mat("ObsFrame", (0.32, 0.38, 0.48), metallic=0.72, roughness=0.3)
    m_cyan = make_mat("ObsCyanGlow", (0.42, 0.85, 1.0), metallic=0.1, roughness=0.15, emission=(0.35, 0.82, 1.0), emission_strength=3.0)
    parts = [
        add_cylinder("Grip", 0.045, 0.95, loc=(0, 0, 0.22), verts=8, mat=m_frame),
        add_torus("OuterHalo", 0.44, 0.045, loc=(0, 0, 1.15), rot=(math.pi / 2, 0, 0), mat=m_frame),
        add_torus("InnerHalo", 0.28, 0.03, loc=(0, 0, 1.15), rot=(math.pi / 2, 0, 0.35), mat=m_cyan),
        add_cone("PrismTop", 0.16, 0.01, 0.36, loc=(0, 0, 1.35), verts=4, mat=m_glass),
        add_cone("PrismBot", 0.16, 0.01, 0.36, loc=(0, 0, 0.95), rot=(math.pi, 0, 0), verts=4, mat=m_glass),
        add_sphere("GazeCore", 0.12, loc=(0, 0, 1.15), segs=12, rings=8, mat=m_cyan),
    ]
    join_objects(parts, "WeaponObserverZero", ground_min_z=False)
    export_glb("weapon_observer_zero.glb")


def build_weapon_no_exit():
    """NO EXIT — 無限迷宮の鍵: Ornate liminal yellow-brass labyrinth key with geometric maze teeth."""
    clear_scene()
    m_gold = make_mat("MazeBrass", (0.90, 0.74, 0.18), metallic=0.82, roughness=0.28)
    m_dark = make_mat("MazeSepia", (0.28, 0.22, 0.10), metallic=0.5, roughness=0.45)
    m_glow = make_mat("MazeFluoro", (1.0, 0.94, 0.38), metallic=0.1, roughness=0.18, emission=(1.0, 0.92, 0.32), emission_strength=2.6)
    parts = [
        add_cylinder("KeyShaft", 0.06, 1.35, loc=(0, 0, 0.72), verts=10, mat=m_gold),
        add_torus("KeyBow", 0.34, 0.075, loc=(0, 0, 0.08), rot=(math.pi / 2, 0, 0), mat=m_gold),
        add_beveled_box("BowCross", (0.56, 0.08, 0.08), loc=(0, 0, 0.08), bevel=0.015, mat=m_dark),
        add_sphere("BowCore", 0.11, loc=(0, 0, 0.08), segs=10, rings=8, mat=m_glow),
        add_beveled_box("BitMain", (0.42, 0.08, 0.32), loc=(0.24, 0, 1.24), bevel=0.02, mat=m_gold),
        add_beveled_box("BitNotch", (0.24, 0.10, 0.12), loc=(0.28, 0, 1.02), bevel=0.015, mat=m_glow),
        add_beveled_box("BitTop", (0.34, 0.09, 0.10), loc=(0.22, 0, 1.42), bevel=0.015, mat=m_glow),
    ]
    join_objects(parts, "WeaponNoExit", ground_min_z=False)
    export_glb("weapon_no_exit.glb")


NEW_22_BUILDERS = [
    build_weapon_yamata,
    build_weapon_yatagarasu,
    build_weapon_tengu,
    build_weapon_nue,
    build_weapon_oni,
    build_weapon_yukionna,
    build_weapon_kamaitachi,
    build_weapon_kappa,
    build_weapon_baku,
    build_weapon_tsuchigumo,
    build_weapon_byakko,
    build_weapon_genbu,
    build_weapon_fenrir,
    build_weapon_raiju,
    build_weapon_mimic,
    build_weapon_hydra,
    build_weapon_suzaku,
    build_weapon_nekomata,
    build_weapon_behemoth,
    build_weapon_tanuki,
    build_weapon_zashiki,
    build_weapon_jormungandr,
]

def build_weapon_dead_frequency():
    """DEAD FREQUENCY — 怪音の拡声器: Original haunted iron broadcast-tower megaphone staff."""
    clear_scene()
    m_rust = make_mat("FreqRust", (0.28, 0.14, 0.12), metallic=0.62, roughness=0.52)
    m_iron = make_mat("FreqIron", (0.14, 0.15, 0.18), metallic=0.72, roughness=0.42)
    m_static = make_mat("FreqStatic", (1.0, 0.58, 0.22), metallic=0.1, roughness=0.2, emission=(1.0, 0.55, 0.18), emission_strength=2.8)
    parts = [
        add_cylinder("Mast", 0.055, 1.55, loc=(0, 0, 0.45), verts=8, mat=m_iron),
        add_beveled_box("CrossBar", (0.58, 0.08, 0.08), loc=(0, 0, 1.15), bevel=0.015, mat=m_rust),
        add_cone("HornL", 0.24, 0.06, 0.46, loc=(-0.28, 0.12, 1.24), rot=(math.pi / 2, 0, 0.22), verts=10, mat=m_rust),
        add_cone("HornR", 0.24, 0.06, 0.46, loc=(0.28, 0.12, 1.10), rot=(math.pi / 2, 0, -0.22), verts=10, mat=m_rust),
        add_torus("WaveRingL", 0.22, 0.028, loc=(-0.34, 0.34, 1.24), rot=(math.pi / 2, 0, 0.22), mat=m_static),
        add_torus("WaveRingR", 0.22, 0.028, loc=(0.34, 0.34, 1.10), rot=(math.pi / 2, 0, -0.22), mat=m_static),
        add_sphere("AntennaTip", 0.085, loc=(0, 0, 1.42), segs=10, rings=8, mat=m_static),
    ]
    join_objects(parts, "WeaponDeadFrequency", ground_min_z=False)
    export_glb("weapon_dead_frequency.glb")


def build_weapon_red_room():
    """RED ROOM — 赤い部屋の呪窓: Vintage boxy CRT cursed red-screen monitor frame."""
    clear_scene()
    m_case = make_mat("CrtBeige", (0.24, 0.22, 0.24), metallic=0.35, roughness=0.55)
    m_dark = make_mat("CrtFrame", (0.10, 0.06, 0.08), metallic=0.45, roughness=0.4)
    m_red = make_mat("CrtRedGlow", (0.98, 0.14, 0.18), metallic=0.05, roughness=0.15, emission=(1.0, 0.12, 0.16), emission_strength=3.0)
    m_bar = make_mat("CrtWhiteBar", (0.98, 0.92, 0.92), metallic=0.05, roughness=0.2, emission=(1.0, 0.88, 0.88), emission_strength=2.2)
    parts = [
        add_cylinder("Stand", 0.05, 0.85, loc=(0, 0, 0.28), verts=8, mat=m_dark),
        add_beveled_box("MonitorBody", (0.76, 0.44, 0.62), loc=(0, 0, 1.05), bevel=0.04, mat=m_case),
        add_beveled_box("ScreenGlow", (0.60, 0.06, 0.44), loc=(0, 0.21, 1.04), bevel=0.01, mat=m_red),
        add_beveled_box("ScreenBack", (0.60, 0.06, 0.44), loc=(0, -0.21, 1.04), bevel=0.01, mat=m_red),
        add_beveled_box("TitleBar", (0.58, 0.07, 0.08), loc=(0, 0.22, 1.24), bevel=0.01, mat=m_bar),
        add_beveled_box("CloseX", (0.09, 0.08, 0.08), loc=(0.24, 0.23, 1.24), bevel=0.008, mat=m_dark),
    ]
    join_objects(parts, "WeaponRedRoom", ground_min_z=False)
    export_glb("weapon_red_room.glb")


def build_weapon_moai():
    """MOAI — 🗿: Original low-poly carved basalt stone Moai monolith totem."""
    clear_scene()
    m_stone = make_mat("MoaiBasalt", (0.48, 0.51, 0.56), metallic=0.08, roughness=0.82)
    m_dark = make_mat("MoaiShadow", (0.22, 0.24, 0.28), metallic=0.1, roughness=0.88)
    m_moss = make_mat("MoaiAccent", (0.36, 0.42, 0.34), metallic=0.05, roughness=0.9)
    parts = [
        add_cylinder("Handle", 0.065, 0.72, loc=(0, 0, 0.16), verts=8, mat=m_dark),
        add_beveled_box("HeadMain", (0.54, 0.44, 0.92), loc=(0, 0, 0.98), bevel=0.04, mat=m_stone),
        add_beveled_box("BrowRidge", (0.58, 0.20, 0.14), loc=(0, 0.22, 1.28), bevel=0.02, mat=m_stone),
        add_beveled_box("EyeSocketL", (0.16, 0.10, 0.12), loc=(-0.15, 0.20, 1.15), bevel=0.01, mat=m_dark),
        add_beveled_box("EyeSocketR", (0.16, 0.10, 0.12), loc=(0.15, 0.20, 1.15), bevel=0.01, mat=m_dark),
        add_beveled_box("NoseBridge", (0.14, 0.24, 0.42), loc=(0, 0.26, 1.00), rot=(0.18, 0, 0), bevel=0.02, mat=m_stone),
        add_beveled_box("Lips", (0.28, 0.12, 0.08), loc=(0, 0.23, 0.72), bevel=0.015, mat=m_dark),
        add_beveled_box("Jaw", (0.48, 0.36, 0.20), loc=(0, 0.04, 0.56), bevel=0.025, mat=m_stone),
        add_beveled_box("TopCap", (0.46, 0.38, 0.12), loc=(0, -0.02, 1.48), bevel=0.02, mat=m_moss),
    ]
    join_objects(parts, "WeaponMoai", ground_min_z=False)
    export_glb("weapon_moai.glb")


URBAN_4_BUILDERS = [
    build_weapon_clock_1999,
    build_weapon_white_eyes,
    build_weapon_observer_zero,
    build_weapon_no_exit,
]

URBAN_3_BUILDERS = [
    build_weapon_dead_frequency,
    build_weapon_red_room,
    build_weapon_moai,
]


if __name__ == "__main__":
    import sys
    only_urban = "--only-urban" in sys.argv
    only_urban2 = "--only-urban2" in sys.argv
    only_new = "--only-new" in sys.argv
    if only_urban2:
        for fn in URBAN_3_BUILDERS:
            fn()
        print("ALL 3 URBAN WAVE-2 MODELS GENERATED SUCCESSFULLY")
    elif only_urban:
        for fn in URBAN_4_BUILDERS:
            fn()
        print("ALL 4 URBAN LEGENDS MODELS GENERATED SUCCESSFULLY")
    else:
        if not only_new:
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
        for fn in NEW_22_BUILDERS:
            fn()
        for fn in URBAN_4_BUILDERS:
            fn()
        for fn in URBAN_3_BUILDERS:
            fn()
        print("ALL MYTHIC ARMS MODELS GENERATED SUCCESSFULLY")


