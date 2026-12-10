#!/usr/bin/env python3
"""
PHANTOM VESSEL — DRINKER 3D Model Generator (Blender Headless)
Generates UV-unwrapped cel-shaded .glb model for DRINKER:
- weapon_drinkbottle.glb (DRINKER: transparent stylized dream drink bottle with glowing liquid core,
  carbonation bubbles, striped cap, and ReleaseGroup orbiting flavor orbs)
No real-world beverage brand logos or trade dress.
"""

import bpy
import math
import os

OUTPUT_DIR = "/workspace/assets/models"
os.makedirs(OUTPUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, rgba, roughness=0.28, metallic=0.08, emission=None, emission_strength=0.0, alpha=1.0):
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


def create_cyl(name, loc, radius, depth, mat, verts=16, rot=(0, 0, 0), parent=None, smooth=True):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    add_uv(obj, smooth=smooth)
    if parent:
        obj.parent = parent
    return obj


def create_cone(name, loc, r1, r2, depth, mat, verts=16, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    add_uv(obj, smooth=True)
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


def build_weapon_drinkbottle():
    clear_scene()
    root = create_empty("WeaponDrinkBottle")

    m_glass = make_mat("BottleGlass", (0.88, 0.97, 1.0, 1.0), roughness=0.12, metallic=0.05, alpha=0.40)
    m_liquid = make_mat("BottleLiquid", (0.22, 0.74, 0.97, 1.0), roughness=0.2, emission=(0.22, 0.74, 0.97, 1.0), emission_strength=1.5)
    m_bubble = make_mat("BottleBubble", (0.95, 0.99, 1.0, 1.0), roughness=0.1, emission=(0.95, 0.99, 1.0, 1.0), emission_strength=1.8)
    m_cap = make_mat("BottleCap", (0.98, 0.45, 0.09, 1.0), roughness=0.35, metallic=0.1)
    m_band = make_mat("BottleBand", (0.10, 0.14, 0.22, 1.0), roughness=0.45)
    m_white = make_mat("BottleWhite", (0.96, 0.98, 1.0, 1.0), roughness=0.3)

    # Outer transparent bottle body + shoulder + neck
    create_cyl("BottleBase", (0, 0, 0.20), 0.145, 0.36, m_glass, verts=16, parent=root)
    create_cone("BottleShoulder", (0, 0, 0.46), 0.145, 0.062, 0.16, m_glass, verts=16, parent=root)
    create_cyl("BottleNeck", (0, 0, 0.58), 0.062, 0.10, m_glass, verts=14, parent=root)

    # Decorative geometric grip band (original, no brand logo)
    create_cyl("GripBand", (0, 0, 0.22), 0.152, 0.08, m_band, verts=16, parent=root)
    create_cyl("GripStripe", (0, 0, 0.22), 0.155, 0.025, m_white, verts=16, parent=root)

    # Dynamic inner liquid core (tinted at runtime by renderer3d.ts based on selected drink)
    create_cyl("LiquidCore", (0, 0, 0.18), 0.122, 0.30, m_liquid, verts=14, parent=root)
    create_cone("LiquidTop", (0, 0, 0.36), 0.122, 0.085, 0.07, m_liquid, verts=14, parent=root)

    # Carbonation bubbles suspended inside liquid
    for i, pos in enumerate([
        (-0.04, 0.03, 0.12),
        (0.05, -0.02, 0.20),
        (-0.02, -0.05, 0.28),
        (0.03, 0.04, 0.34),
        (0.0, 0.0, 0.40),
    ]):
        create_sphere(f"FizzBubble_{i}", pos, 0.022 + (i % 2) * 0.008, m_bubble, parent=root)

    # Pop orange cap & neck ring
    create_cyl("NeckRing", (0, 0, 0.61), 0.072, 0.022, m_white, verts=14, parent=root)
    create_cyl("BottleCap", (0, 0, 0.66), 0.074, 0.075, m_cap, verts=14, parent=root)

    # ReleaseGroup: 6 colorful flavor drops orbiting the bottle during DRINK FACTORY
    rel = create_empty("ReleaseGroup", parent=root)
    flavor_colors = [
        (0.86, 0.15, 0.15, 1.0),  # Cola
        (0.22, 0.74, 0.97, 1.0),  # Soda
        (0.98, 0.45, 0.09, 1.0),  # Orange
        (0.97, 0.98, 1.00, 1.0),  # Milk
        (0.66, 0.33, 0.97, 1.0),  # Grape
        (0.13, 0.77, 0.37, 1.0),  # Melon
    ]
    for i, rgba in enumerate(flavor_colors):
        ang = i * (2.0 * math.pi / 6.0)
        fm = make_mat(f"FlavorOrbMat_{i}", rgba, emission=rgba, emission_strength=1.6)
        create_sphere(f"FlavorOrb_{i}", (math.cos(ang) * 0.38, math.sin(ang) * 0.38, 0.34), 0.055, fm, parent=rel)

    export_glb("weapon_drinkbottle.glb")


if __name__ == "__main__":
    build_weapon_drinkbottle()
    print("DRINKER 3D model built successfully.")
