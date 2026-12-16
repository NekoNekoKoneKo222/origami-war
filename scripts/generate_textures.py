#!/usr/bin/env python3
"""
PHANTOM VESSEL — Texture & VFX Asset Generator
Generates cohesive stylized anime-3D textures (512x512 urban/weapons/domains,
1024x1024 character atlas, 128x128-256x256 transparent VFX & Fantasy Shards)
and optimizes generated terrain textures to 512x512 for 60FPS PC/iPad performance.
"""

import math
import os
import random
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import numpy as np

TEX_DIR = "/workspace/assets/textures"
VFX_DIR = "/workspace/assets/vfx"
os.makedirs(TEX_DIR, exist_ok=True)
os.makedirs(VFX_DIR, exist_ok=True)

FONT_BOLD = "/workspace/assets/fonts/ChakraPetch-Bold.ttf"
FONT_MONO = "/workspace/assets/fonts/SpaceMono-Bold.ttf"


def get_font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()


def resize_generated_textures():
    """Normalize AI-generated seamless terrain/domain textures to 512x512 for optimal memory & 60FPS."""
    targets = [
        "asphalt_road.png",
        "asphalt_road_normal.png",
        "asphalt_road_roughness.png",
        "sidewalk_tile.png",
        "sidewalk_tile_normal.png",
        "sidewalk_tile_roughness.png",
        "building_facade.png",
        "building_facade_normal.png",
        "building_facade_roughness.png",
        "concrete_wall.png",
        "bush_foliage.png",
        "domain_game.png",
        "domain_paint.png",
        "domain_dream.png",
    ]
    for name in targets:
        path = os.path.join(TEX_DIR, name)
        if os.path.exists(path):
            im = Image.open(path)
            if im.size != (512, 512):
                im = im.resize((512, 512), Image.Resampling.LANCZOS)
                im.save(path, optimize=True)
                print(f"Resized {name} -> 512x512")


def gen_vending_machine():
    """512x512 Japanese urban vending machine front & emissive map."""
    img = Image.new("RGBA", (512, 512), (226, 232, 240, 255))
    emissive = Image.new("RGB", (512, 512), (0, 0, 0))
    d = ImageDraw.Draw(img)
    de = ImageDraw.Draw(emissive)

    # Subtle body shading & metal frame
    d.rectangle([0, 0, 512, 512], fill=(218, 226, 236))
    d.rectangle([14, 14, 498, 498], outline=(100, 116, 139), width=6)
    d.rectangle([22, 22, 490, 490], fill=(232, 238, 245))

    # Top header banner
    d.rectangle([32, 28, 480, 74], fill=(30, 58, 138), outline=(15, 23, 42), width=3)
    de.rectangle([36, 32, 476, 70], fill=(40, 110, 210))
    f_hdr = get_font(FONT_BOLD, 28)
    d.text((130, 36), "PHANTOM DRINK", fill=(240, 249, 255), font=f_hdr)
    de.text((130, 36), "PHANTOM DRINK", fill=(180, 230, 255), font=f_hdr)

    # Illuminated display window (3 shelves of drinks)
    d.rectangle([34, 86, 478, 326], fill=(241, 245, 249), outline=(51, 65, 85), width=4)
    de.rectangle([38, 90, 474, 322], fill=(135, 165, 195))

    drink_colors = [
        (56, 189, 248), (244, 63, 94), (52, 211, 153), (251, 191, 36),
        (168, 85, 247), (249, 115, 22), (96, 165, 250), (236, 72, 153),
    ]
    for row in range(3):
        sy = 98 + row * 74
        # Shelf bar
        d.rectangle([38, sy + 52, 474, sy + 64], fill=(148, 163, 184))
        # Hot/Cold strip
        strip_col = (239, 68, 68) if row == 2 else (56, 189, 248)
        d.rectangle([38, sy + 56, 474, sy + 63], fill=strip_col)
        de.rectangle([38, sy + 56, 474, sy + 63], fill=strip_col)

        for col in range(8):
            cx = 50 + col * 52
            c = drink_colors[(row * 3 + col) % len(drink_colors)]
            # Can/bottle body
            d.rounded_rectangle([cx, sy + 6, cx + 34, sy + 50], radius=6, fill=c, outline=(30, 41, 59), width=2)
            # Label band
            d.rectangle([cx + 2, sy + 20, cx + 32, sy + 34], fill=(255, 255, 255))
            # Gloss highlight
            d.rectangle([cx + 5, sy + 9, cx + 10, sy + 46], fill=(255, 255, 255, 180))
            # Selection button under drink
            d.rounded_rectangle([cx + 5, sy + 66, cx + 29, sy + 72], radius=2, fill=(56, 189, 248))
            de.rectangle([cx + 5, sy + 66, cx + 29, sy + 72], fill=(56, 189, 248))

    # Middle control panel (coin slot, bill acceptor, digital readout)
    d.rectangle([34, 338, 478, 396], fill=(30, 41, 59), outline=(15, 23, 42), width=3)
    d.rectangle([50, 350, 146, 384], fill=(15, 23, 42), outline=(56, 189, 248), width=2)
    f_sm = get_font(FONT_MONO, 20)
    d.text((62, 355), "¥130", fill=(56, 255, 180), font=f_sm)
    de.text((62, 355), "¥130", fill=(56, 255, 180), font=f_sm)
    # Bill slot & coin slot
    d.rectangle([180, 354, 270, 378], fill=(71, 85, 105), outline=(148, 163, 184), width=2)
    d.ellipse([300, 350, 334, 384], fill=(100, 116, 139), outline=(203, 213, 225), width=2)
    d.rectangle([315, 356, 319, 378], fill=(15, 23, 42))
    # IC Card reader glow
    d.rounded_rectangle([365, 348, 455, 386], radius=6, fill=(14, 165, 233), outline=(186, 230, 253), width=2)
    de.rounded_rectangle([365, 348, 455, 386], radius=6, fill=(14, 165, 233))

    # Bottom pickup chute
    d.rounded_rectangle([46, 412, 350, 478], radius=8, fill=(22, 29, 44), outline=(71, 85, 105), width=4)
    d.rectangle([56, 420, 340, 446], fill=(38, 49, 68))
    # Trash/side vent detail
    for vy in range(418, 476, 10):
        d.rectangle([376, vy, 466, vy + 5], fill=(100, 116, 139))

    img.convert("RGB").save(os.path.join(TEX_DIR, "vending_machine.png"), optimize=True)
    emissive.save(os.path.join(TEX_DIR, "vending_machine_emissive.png"), optimize=True)
    print("Generated vending_machine.png & emissive")


def gen_shop_signs_atlas():
    """512x512 2x2 atlas of stylized Japanese urban shop signs."""
    img = Image.new("RGB", (512, 512), (20, 24, 38))
    d = ImageDraw.Draw(img)
    f_big = get_font(FONT_BOLD, 44)
    f_sub = get_font(FONT_MONO, 22)

    panels = [
        ((0, 0), (14, 165, 233), (224, 242, 254), "ARCADE", "24H GAME CENTER"),
        ((256, 0), (244, 63, 94), (255, 228, 230), "COFFEE", "ROAST & CAFE"),
        ((0, 256), (168, 85, 247), (243, 232, 255), "BOOKS", "MANGA & ART"),
        ((256, 256), (245, 158, 11), (254, 243, 199), "STATION", "METRO LINE 05"),
    ]
    for (ox, oy), border_col, txt_col, title, sub in panels:
        d.rectangle([ox + 8, oy + 8, ox + 248, oy + 248], fill=(18, 22, 36), outline=border_col, width=8)
        d.rectangle([ox + 20, oy + 20, ox + 236, oy + 236], outline=(255, 255, 255), width=2)
        # Decorative accent bar
        d.rectangle([ox + 28, oy + 42, ox + 228, oy + 54], fill=border_col)
        d.rectangle([ox + 28, oy + 202, ox + 228, oy + 214], fill=border_col)
        d.text((ox + 36, oy + 84), title, fill=txt_col, font=f_big)
        d.text((ox + 34, oy + 148), sub, fill=border_col, font=f_sub)

    img.save(os.path.join(TEX_DIR, "shop_signs_atlas.png"), optimize=True)
    print("Generated shop_signs_atlas.png")


def gen_manhole_cover():
    """256x256 RGBA Japanese urban circular iron manhole cover."""
    img = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cx, cy = 128, 128
    d.ellipse([8, 8, 248, 248], fill=(64, 72, 86, 255), outline=(36, 42, 52, 255), width=6)
    d.ellipse([22, 22, 234, 234], outline=(98, 108, 124, 255), width=4)
    # Radial geometric ribs (classic Japanese manhole pattern)
    for i in range(16):
        ang = i * (math.pi * 2 / 16)
        x1, y1 = cx + math.cos(ang) * 44, cy + math.sin(ang) * 44
        x2, y2 = cx + math.cos(ang) * 104, cy + math.sin(ang) * 104
        d.line([x1, y1, x2, y2], fill=(42, 48, 58, 255), width=5)
        d.line([x1, y1, x2, y2], fill=(104, 114, 130, 255), width=2)
    d.ellipse([54, 54, 202, 202], outline=(42, 48, 58, 255), width=5)
    d.ellipse([84, 84, 172, 172], fill=(74, 83, 98, 255), outline=(38, 44, 54, 255), width=4)
    # Center emblem
    d.ellipse([104, 104, 152, 152], outline=(120, 132, 148, 255), width=4)
    d.rectangle([120, 112, 136, 144], fill=(42, 48, 58, 255))
    img.save(os.path.join(TEX_DIR, "manhole_cover.png"), optimize=True)
    print("Generated manhole_cover.png")


def gen_metal_fence():
    """256x256 RGBA Japanese urban metal pedestrian guardrail / fence texture."""
    img = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # Top & bottom horizontal rails
    d.rectangle([0, 32, 256, 56], fill=(215, 222, 232, 255), outline=(71, 85, 105, 255), width=3)
    d.rectangle([0, 168, 256, 190], fill=(195, 204, 216, 255), outline=(71, 85, 105, 255), width=3)
    # Reflective amber/white stripe on upper rail
    d.rectangle([96, 38, 160, 50], fill=(251, 191, 36, 255))
    # Vertical balusters
    for x in range(16, 256, 32):
        d.rectangle([x - 4, 56, x + 4, 168], fill=(170, 180, 194, 255), outline=(71, 85, 105, 255), width=2)
    # Support posts at edges
    d.rectangle([0, 20, 18, 256], fill=(185, 195, 208, 255), outline=(51, 65, 85, 255), width=3)
    d.rectangle([238, 20, 256, 256], fill=(185, 195, 208, 255), outline=(51, 65, 85, 255), width=3)
    img.save(os.path.join(TEX_DIR, "metal_fence.png"), optimize=True)
    print("Generated metal_fence.png")


def gen_fighter_diffuse():
    """1024x1024 Anime character fabric & face texture atlas."""
    img = Image.new("RGB", (1024, 1024), (240, 240, 245))
    d = ImageDraw.Draw(img)

    # Top-left (0..512, 0..512): Streetwear Hoodie / Jacket fabric with cel-shaded folds & seams
    d.rectangle([0, 0, 512, 512], fill=(224, 230, 242))
    # Subtle woven fabric grain & anime fold shadows
    for y in range(0, 512, 16):
        shade = 216 + int(math.sin(y * 0.08) * 10)
        d.line([0, y, 512, y], fill=(shade, shade + 4, shade + 12), width=4)
    # Center zipper & pocket seams
    d.rectangle([248, 0, 264, 512], fill=(70, 78, 96))
    for y in range(8, 512, 16):
        d.rectangle([252, y, 260, y + 6], fill=(195, 205, 220))
    d.rectangle([48, 290, 210, 440], outline=(110, 120, 140), width=5)
    d.rectangle([302, 290, 464, 440], outline=(110, 120, 140), width=5)
    # Reflective soul-light shoulder stripes
    d.rectangle([0, 72, 512, 92], fill=(248, 250, 255))
    d.rectangle([0, 460, 512, 480], fill=(180, 190, 210))

    # Top-right (512..1024, 0..512): Anime Face (skin + crisp anime eyes + blush)
    d.rectangle([512, 0, 1024, 512], fill=(252, 224, 204))
    # Subtle chin/forehead cel shadow
    d.rectangle([512, 0, 1024, 96], fill=(238, 200, 180))
    # Left & Right stylized anime eyes
    for ex in (676, 860):
        # Upper thick eyelash
        d.arc([ex - 54, 175, ex + 54, 275], start=195, end=345, fill=(24, 26, 40), width=12)
        # Eye white
        d.ellipse([ex - 44, 198, ex + 44, 272], fill=(255, 255, 255))
        # Iris (vivid indigo-cyan gradient look)
        d.ellipse([ex - 28, 204, ex + 28, 268], fill=(45, 58, 120))
        d.ellipse([ex - 20, 220, ex + 20, 264], fill=(96, 165, 250))
        # Pupil
        d.ellipse([ex - 12, 220, ex + 12, 248], fill=(18, 22, 36))
        # Crisp anime specular highlights
        d.ellipse([ex - 20, 208, ex - 2, 226], fill=(255, 255, 255))
        d.ellipse([ex + 8, 244, ex + 18, 254], fill=(255, 255, 255))
        # Eyebrow
        d.line([ex - 42, 162, ex + 38, 156], fill=(32, 36, 52), width=7)
    # Soft nose dot & confident anime smile
    d.polygon([(764, 298), (772, 298), (768, 308)], fill=(220, 172, 152))
    d.arc([728, 326, 808, 368], start=15, end=165, fill=(175, 92, 92), width=5)

    # Bottom-left (0..512, 512..1024): Hair strands with glossy anime highlight halo
    d.rectangle([0, 512, 512, 1024], fill=(32, 38, 58))
    for x in range(0, 512, 12):
        c = 24 + (x * 7) % 22
        d.line([x, 512, x + 6, 1024], fill=(c, c + 6, c + 24), width=5)
    # Glossy anime hair highlight band
    d.rectangle([0, 680, 512, 742], fill=(82, 98, 148))
    d.rectangle([0, 696, 512, 718], fill=(130, 152, 210))

    # Bottom-right (512..1024, 512..1024): Sneakers & Urban Cargo Pants
    d.rectangle([512, 512, 1024, 1024], fill=(42, 48, 66))
    # Sneaker white rubber sole strip & laces pattern
    d.rectangle([512, 896, 1024, 1024], fill=(242, 246, 252))
    d.rectangle([512, 876, 1024, 896], fill=(56, 189, 248))
    for lx in range(540, 1000, 48):
        d.line([lx, 760, lx + 24, 860], fill=(235, 240, 248), width=6)

    img.save(os.path.join(TEX_DIR, "fighter_diffuse.png"), optimize=True)
    print("Generated fighter_diffuse.png (1024x1024)")


def gen_weapon_textures():
    """Generate 512x512 crisp textures for all 5 weapons."""
    # 1. PHONE (512x512)
    im = Image.new("RGB", (512, 512), (16, 20, 32))
    d = ImageDraw.Draw(im)
    # Metal bezel border
    d.rounded_rectangle([12, 12, 500, 500], radius=32, fill=(22, 28, 44), outline=(148, 163, 184), width=10)
    # Glass screen gradient
    for y in range(28, 484):
        t = (y - 28) / 456.0
        r = int(12 + 24 * t)
        g = int(28 + 64 * (1 - t))
        b = int(58 + 90 * t)
        d.line([28, y, 484, y], fill=(r, g, b))
    # Status bar & clock
    f_clk = get_font(FONT_BOLD, 56)
    f_tiny = get_font(FONT_MONO, 20)
    d.text((48, 40), "5G  PV-OS", fill=(186, 230, 253), font=f_tiny)
    d.text((390, 40), "100%", fill=(134, 239, 172), font=f_tiny)
    d.text((170, 82), "21:45", fill=(240, 249, 255), font=f_clk)
    # Original App Icons (3x3 grid)
    app_colors = [
        (56, 189, 248), (163, 230, 53), (244, 63, 94),
        (192, 132, 252), (251, 191, 36), (45, 212, 191),
        (96, 165, 250), (249, 115, 22), (236, 72, 153),
    ]
    for idx, col in enumerate(app_colors):
        gx, gy = idx % 3, idx // 3
        ax, ay = 76 + gx * 124, 174 + gy * 92
        d.rounded_rectangle([ax, ay, ax + 80, ay + 72], radius=16, fill=col, outline=(255, 255, 255), width=3)
        # Cute geometric app glyph inside
        d.ellipse([ax + 22, ay + 18, ax + 58, ay + 54], fill=(255, 255, 255))
        d.ellipse([ax + 30, ay + 26, ax + 50, ay + 46], fill=col)
    # Bottom home bar
    d.rounded_rectangle([180, 462, 332, 474], radius=6, fill=(224, 242, 254))
    im.save(os.path.join(TEX_DIR, "weapon_phone.png"), optimize=True)

    # 2. UMBRELLA (512x512)
    im = Image.new("RGB", (512, 512), (37, 99, 235))
    d = ImageDraw.Draw(im)
    for y in range(512):
        t = y / 512.0
        r = int(28 + 38 * t)
        g = int(86 + 78 * t)
        b = int(196 + 50 * (1 - t * 0.3))
        d.line([0, y, 512, y], fill=(r, g, b))
    # 8 radial fabric rib seams
    for x in range(0, 512, 64):
        d.line([x, 0, x, 512], fill=(20, 48, 120), width=4)
        d.line([x + 3, 0, x + 3, 512], fill=(125, 211, 252), width=2)
    # Subtle aqua fantasy wave & raindrop pattern along lower canopy edge
    for x in range(32, 512, 64):
        d.arc([x - 32, 410, x + 32, 474], start=0, end=180, fill=(186, 230, 253), width=5)
        d.ellipse([x - 8, 370, x + 8, 392], fill=(186, 230, 253))
    d.rectangle([0, 486, 512, 512], fill=(224, 242, 254))
    im.save(os.path.join(TEX_DIR, "weapon_umbrella.png"), optimize=True)

    # 3. STOP SIGN (512x512) — Crisp Japanese inverted red triangle STOP sign with reflective sheen & scratches
    im = Image.new("RGB", (512, 512), (220, 28, 44))
    d = ImageDraw.Draw(im)
    # Subtle reflective metallic diamond pattern
    for y in range(0, 512, 24):
        for x in range(0, 512, 24):
            d.polygon([(x + 12, y), (x + 24, y + 12), (x + 12, y + 24), (x, y + 12)], outline=(235, 56, 72))
    # Outer white border & inner red triangle
    d.rectangle([14, 14, 498, 498], outline=(248, 250, 252), width=20)
    # Bold white STOP text + stylized Japanese 止まれ stroke emblem
    f_stop = get_font(FONT_BOLD, 108)
    d.text((104, 120), "STOP", fill=(255, 255, 255), font=f_stop)
    # Crisp vector strokes for 「止」 motif below STOP
    d.rectangle([244, 260, 268, 360], fill=(255, 255, 255))
    d.rectangle([264, 298, 326, 320], fill=(255, 255, 255))
    d.rectangle([188, 292, 212, 360], fill=(255, 255, 255))
    d.rectangle([156, 356, 356, 380], fill=(255, 255, 255))
    # Subtle urban scratches
    rng = random.Random(42)
    for _ in range(18):
        x0, y0 = rng.randint(40, 470), rng.randint(40, 470)
        d.line([x0, y0, x0 + rng.randint(-30, 30), y0 + rng.randint(-12, 12)], fill=(255, 210, 215), width=2)
    im.save(os.path.join(TEX_DIR, "weapon_stopsign.png"), optimize=True)

    # 4. PAINTBRUSH (512x512) — Top half bristles + rainbow paint, middle ferrule, bottom wood handle
    im = Image.new("RGB", (512, 512), (146, 92, 52))
    d = ImageDraw.Draw(im)
    # Wood handle (y=260..512)
    for x in range(0, 512, 6):
        w = int(math.sin(x * 0.09) * 14)
        d.line([x, 260, x, 512], fill=(148 + w, 94 + w // 2, 54 + w // 3), width=6)
    # Paint stains on wood handle
    d.ellipse([80, 340, 150, 390], fill=(192, 132, 252))
    d.ellipse([320, 410, 380, 450], fill=(56, 189, 248))
    # Metal ferrule (y=196..260)
    for y in range(196, 260):
        v = 188 + int(math.sin((y - 196) * 0.25) * 32)
        d.line([0, y, 512, y], fill=(v, v + 4, v + 10))
    d.rectangle([0, 206, 512, 214], fill=(100, 112, 128))
    d.rectangle([0, 242, 512, 250], fill=(100, 112, 128))
    # Bristles dipped in vibrant rainbow/violet paint (y=0..196)
    rainbow = [(244, 63, 94), (251, 191, 36), (52, 211, 153), (56, 189, 248), (192, 132, 252)]
    for x in range(0, 512, 4):
        col = rainbow[(x // 102) % len(rainbow)]
        # Dark bristle base near ferrule, vivid paint at tip
        d.line([x, 120, x, 196], fill=(42, 34, 52), width=4)
        d.line([x, 0, x, 130 + int(math.sin(x * 0.12) * 18)], fill=col, width=4)
    im.save(os.path.join(TEX_DIR, "weapon_paintbrush.png"), optimize=True)

    # 5. RAILWAY MODEL (512x512) — Sleek Japanese express train livery with windows, doors & PV-05
    im = Image.new("RGB", (512, 512), (241, 245, 250))
    d = ImageDraw.Draw(im)
    # Roof dark metallic band (top)
    d.rectangle([0, 0, 512, 76], fill=(148, 163, 184))
    # Pearl white upper body
    d.rectangle([0, 76, 512, 370], fill=(244, 247, 252))
    # Bold amber/gold express livery stripe + thin dark navy accent
    d.rectangle([0, 264, 512, 314], fill=(245, 158, 11))
    d.rectangle([0, 314, 512, 330], fill=(30, 58, 138))
    # Underframe bogie skirt
    d.rectangle([0, 370, 512, 512], fill=(51, 65, 85))
    # Passenger windows & sliding doors
    for wx in (28, 146, 264, 382):
        d.rounded_rectangle([wx, 108, wx + 96, 236], radius=10, fill=(24, 42, 74), outline=(148, 163, 184), width=5)
        # Diagonal anime glass reflection
        d.polygon([(wx + 12, 116), (wx + 42, 116), (wx + 20, 228), (wx + 8, 228)], fill=(96, 165, 250))
    # Door vertical seam
    d.line([254, 88, 254, 366], fill=(100, 116, 139), width=4)
    # Original car number PV-05
    f_num = get_font(FONT_BOLD, 34)
    d.text((34, 270), "PV-05  EXPRESS", fill=(255, 255, 255), font=f_num)
    im.save(os.path.join(TEX_DIR, "weapon_railway.png"), optimize=True)
    print("Generated all 5 weapon textures (512x512)")


def gen_domain_extras():
    """Generate Railway World & Stop/Intersection World 512x512 seamless textures."""
    # RAILWAY WORLD
    im = Image.new("RGB", (512, 512), (24, 30, 48))
    d = ImageDraw.Draw(im)
    rng = random.Random(7)
    # Gravel ballast bed
    for _ in range(900):
        x, y = rng.randint(0, 511), rng.randint(0, 511)
        s = rng.randint(32, 62)
        d.rectangle([x, y, x + 5, y + 5], fill=(s, s + 6, s + 18))
    # Wooden/glowing sleepers
    for y in range(12, 512, 36):
        d.rectangle([80, y, 432, y + 14], fill=(58, 46, 40), outline=(96, 76, 62), width=2)
    # Twin glowing cyan/amber rails
    for rx in (138, 358):
        d.rectangle([rx - 10, 0, rx + 26, 512], fill=(56, 189, 248))
        d.rectangle([rx, 0, rx + 16, 512], fill=(251, 191, 36))
    # Yellow station platform tactile safety line on edges
    d.rectangle([0, 0, 44, 512], fill=(234, 179, 8))
    d.rectangle([468, 0, 512, 512], fill=(234, 179, 8))
    for y in range(16, 512, 32):
        d.ellipse([14, y, 30, y + 16], fill=(254, 240, 138))
        d.ellipse([482, y, 498, y + 16], fill=(254, 240, 138))
    im.save(os.path.join(TEX_DIR, "domain_railway.png"), optimize=True)

    # STOP / INTERSECTION WORLD
    im = Image.new("RGB", (512, 512), (34, 24, 38))
    d = ImageDraw.Draw(im)
    # Warning diagonal hazard stripes on edges
    for i in range(-512, 1024, 48):
        d.line([i, 0, i + 512, 512], fill=(70, 22, 38), width=16)
    # Crisp glowing crimson/white stop grid
    d.rectangle([20, 20, 492, 492], outline=(244, 63, 94), width=12)
    d.rectangle([44, 44, 468, 468], outline=(255, 255, 255), width=6)
    f_st = get_font(FONT_BOLD, 88)
    d.text((130, 196), "STOP", fill=(255, 228, 230), font=f_st)
    im.save(os.path.join(TEX_DIR, "domain_stop.png"), optimize=True)
    print("Generated domain_railway.png & domain_stop.png")


def gen_vfx_textures():
    """Generate crisp transparent RGBA VFX & Fantasy Shard textures (128x128 - 256x256)."""
    # 1. vfx_slash.png (256x256) — curved anime slash arc
    arr = np.zeros((256, 256, 4), dtype=np.uint8)
    yy, xx = np.mgrid[0:256, 0:256]
    nx = (xx - 128.0) / 128.0
    ny = (yy - 128.0) / 128.0
    r = np.sqrt(nx * nx + ny * ny)
    ang = np.arctan2(ny, nx)  # -pi..pi
    # Crescent arc centered at right (+X)
    arc_mask = np.clip(1.0 - np.abs(ang) / 1.45, 0.0, 1.0) ** 0.7
    thickness = 0.24 * arc_mask
    dist_ring = np.abs(r - (0.74 - 0.08 * (1.0 - arc_mask)))
    band = np.clip(1.0 - dist_ring / np.maximum(0.01, thickness), 0.0, 1.0)
    # Add painterly streak modulation
    streak = 0.75 + 0.25 * np.sin(r * 45.0 + ang * 6.0)
    alpha = np.clip(band * arc_mask * streak * 1.4, 0.0, 1.0)
    core = np.clip((band - 0.45) * 2.2, 0.0, 1.0)
    arr[..., 0] = np.clip(200 + 55 * core, 0, 255).astype(np.uint8)
    arr[..., 1] = np.clip(230 + 25 * core, 0, 255).astype(np.uint8)
    arr[..., 2] = 255
    arr[..., 3] = (alpha * 255).astype(np.uint8)
    Image.fromarray(arr, "RGBA").save(os.path.join(VFX_DIR, "vfx_slash.png"), optimize=True)

    # 2. vfx_shockwave.png (256x256) — radial shockwave ring with anime speed spikes
    arr = np.zeros((256, 256, 4), dtype=np.uint8)
    spikes = 0.82 + 0.14 * np.sin(ang * 16.0) + 0.08 * np.cos(ang * 9.0)
    ring = np.exp(-((r - 0.72 * spikes) ** 2) / 0.014)
    inner = np.exp(-((r - 0.48) ** 2) / 0.008) * 0.45
    val = np.clip(ring + inner, 0.0, 1.0)
    arr[..., 0:3] = 255
    arr[..., 3] = (val * 255).astype(np.uint8)
    Image.fromarray(arr, "RGBA").save(os.path.join(VFX_DIR, "vfx_shockwave.png"), optimize=True)

    # 3. vfx_magic_circle.png (256x256) — supernatural domain/charge ring
    im = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([12, 12, 244, 244], outline=(255, 255, 255, 245), width=6)
    d.ellipse([26, 26, 230, 230], outline=(255, 255, 255, 190), width=3)
    d.ellipse([66, 66, 190, 190], outline=(255, 255, 255, 160), width=3)
    # Inscribed geometric hexagram / star
    for offset in (0, math.pi / 3):
        pts = [(128 + math.cos(offset + i * 2 * math.pi / 3) * 100,
                128 + math.sin(offset + i * 2 * math.pi / 3) * 100) for i in range(3)]
        d.polygon(pts, outline=(255, 255, 255, 210), width=3)
    for i in range(24):
        a = i * math.pi * 2 / 24
        d.line([128 + math.cos(a) * 102, 128 + math.sin(a) * 102,
                128 + math.cos(a) * 116, 128 + math.sin(a) * 116], fill=(255, 255, 255, 220), width=3)
    im.save(os.path.join(VFX_DIR, "vfx_magic_circle.png"), optimize=True)

    # 4. vfx_parry_shield.png (256x256) — hexagonal luminous barrier
    im = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([10, 10, 246, 246], fill=(120, 210, 255, 65), outline=(220, 245, 255, 240), width=6)
    for gy in range(24, 240, 38):
        for gx in range(24, 240, 44):
            ox = gx + (22 if (gy // 38) % 2 else 0)
            if math.hypot(ox - 128, gy - 128) < 102:
                pts = [(ox + math.cos(k * math.pi / 3) * 18, gy + math.sin(k * math.pi / 3) * 18) for k in range(6)]
                d.polygon(pts, outline=(210, 242, 255, 195), width=2)
    im.save(os.path.join(VFX_DIR, "vfx_parry_shield.png"), optimize=True)

    # 5. vfx_ink_splash.png (256x256) — expressive hand-painted ink splatter
    im = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    rng = random.Random(101)
    d.ellipse([68, 68, 188, 188], fill=(255, 255, 255, 240))
    for _ in range(22):
        a = rng.uniform(0, math.pi * 2)
        dist = rng.uniform(44, 112)
        rad = rng.uniform(8, 26)
        x, y = 128 + math.cos(a) * dist, 128 + math.sin(a) * dist
        d.ellipse([x - rad, y - rad, x + rad, y + rad], fill=(255, 255, 255, 235))
        d.line([128, 128, x, y], fill=(255, 255, 255, 210), width=max(3, int(rad * 0.6)))
    im.save(os.path.join(VFX_DIR, "vfx_ink_splash.png"), optimize=True)

    # 6. vfx_digital_noise.png (256x256) — pixel blocks & glitch window
    im = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([28, 36, 228, 220], fill=(56, 189, 248, 80), outline=(163, 230, 53, 245), width=6)
    d.rectangle([28, 36, 228, 64], fill=(56, 189, 248, 210))
    rng = random.Random(77)
    for _ in range(28):
        px = rng.randrange(16, 224, 16)
        py = rng.randrange(16, 224, 16)
        col = (163, 230, 53, 230) if rng.random() > 0.45 else (56, 189, 248, 230)
        d.rectangle([px, py, px + 14, py + 14], fill=col)
    im.save(os.path.join(VFX_DIR, "vfx_digital_noise.png"), optimize=True)

    # 7. vfx_water_drop.png (128x128)
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon([(64, 10), (102, 72), (64, 114), (26, 72)], fill=(96, 210, 255, 235))
    d.ellipse([26, 48, 102, 118], fill=(96, 210, 255, 235), outline=(224, 248, 255, 255), width=4)
    d.ellipse([42, 62, 58, 84], fill=(255, 255, 255, 240))
    im.save(os.path.join(VFX_DIR, "vfx_water_drop.png"), optimize=True)

    # 8. vfx_spark.png (128x128)
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    pts = [(64, 4), (76, 52), (124, 64), (76, 76), (64, 124), (52, 76), (4, 64), (52, 52)]
    d.polygon(pts, fill=(255, 255, 255, 250))
    im = im.filter(ImageFilter.GaussianBlur(radius=1.2))
    im.save(os.path.join(VFX_DIR, "vfx_spark.png"), optimize=True)

    # 9. vfx_spatial_crack.png (256x256)
    im = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    branches = [
        [(128, 128), (168, 92), (218, 60), (242, 34)],
        [(128, 128), (94, 88), (44, 52), (18, 28)],
        [(128, 128), (162, 166), (206, 214), (236, 234)],
        [(128, 128), (82, 162), (48, 210), (22, 236)],
        [(128, 128), (136, 62), (122, 16)],
        [(128, 128), (118, 194), (138, 244)],
    ]
    for br in branches:
        d.line(br, fill=(168, 85, 247, 175), width=11)
        d.line(br, fill=(255, 255, 255, 255), width=4)
    im.save(os.path.join(VFX_DIR, "vfx_spatial_crack.png"), optimize=True)

    # 10. Weapon-themed Fantasy Shard sprites (128x128 RGBA)
    # Phone shard: glowing pixel heart/star block
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for bx, by in [(32, 32), (64, 32), (16, 48), (48, 48), (80, 48), (32, 64), (64, 64), (48, 80)]:
        d.rectangle([bx, by, bx + 28, by + 28], fill=(56, 224, 255, 250), outline=(163, 255, 110, 255), width=3)
    im.save(os.path.join(VFX_DIR, "vfx_shard_phone.png"), optimize=True)

    # Umbrella shard: glowing water drop + splash ring
    Image.open(os.path.join(VFX_DIR, "vfx_water_drop.png")).save(os.path.join(VFX_DIR, "vfx_shard_umbrella.png"))

    # Stop sign shard: mini red inverted triangle STOP badge
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon([(14, 22), (114, 22), (64, 114)], fill=(244, 42, 68, 255), outline=(255, 255, 255, 255), width=7)
    d.rectangle([42, 42, 86, 54], fill=(255, 255, 255, 255))
    im.save(os.path.join(VFX_DIR, "vfx_shard_stopsign.png"), optimize=True)

    # Paintbrush shard: vibrant paint blot
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([28, 28, 100, 100], fill=(216, 110, 255, 245))
    d.ellipse([16, 52, 46, 82], fill=(56, 189, 248, 240))
    d.ellipse([82, 22, 112, 52], fill=(251, 191, 36, 240))
    d.ellipse([76, 84, 106, 112], fill=(244, 63, 94, 240))
    im.save(os.path.join(VFX_DIR, "vfx_shard_paintbrush.png"), optimize=True)

    # Railway shard: golden train ticket + spark
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([14, 34, 114, 94], radius=10, fill=(251, 191, 36, 250), outline=(255, 251, 235, 255), width=5)
    d.ellipse([6, 56, 22, 72], fill=(0, 0, 0, 0))
    d.ellipse([106, 56, 122, 72], fill=(0, 0, 0, 0))
    d.line([30, 56, 98, 56], fill=(120, 53, 15, 255), width=5)
    d.line([30, 74, 78, 74], fill=(120, 53, 15, 255), width=5)
    im.save(os.path.join(VFX_DIR, "vfx_shard_railway.png"), optimize=True)

    # 11. Clone Soul Emotional Face Textures (128x128 RGBA)
    def make_soul_face(name, mode):
        im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        if mode == "idle":
            # Cute glowing oval eyes + small smile
            d.ellipse([30, 42, 50, 72], fill=(255, 255, 255, 255))
            d.ellipse([78, 42, 98, 72], fill=(255, 255, 255, 255))
            d.ellipse([36, 48, 44, 58], fill=(40, 48, 90, 255))
            d.ellipse([84, 48, 92, 58], fill=(40, 48, 90, 255))
            d.arc([50, 72, 78, 92], start=15, end=165, fill=(255, 255, 255, 240), width=5)
        elif mode == "happy":
            # Joyful ^ ^ eyes + big grin
            d.arc([24, 44, 54, 72], start=190, end=350, fill=(255, 255, 255, 255), width=7)
            d.arc([74, 44, 104, 72], start=190, end=350, fill=(255, 255, 255, 255), width=7)
            d.chord([44, 68, 84, 102], start=0, end=180, fill=(255, 255, 255, 250))
        elif mode == "fierce":
            # Determined angled eyes + shout mouth
            d.polygon([(26, 44), (54, 54), (48, 72), (28, 66)], fill=(255, 255, 255, 255))
            d.polygon([(102, 44), (74, 54), (80, 72), (100, 66)], fill=(255, 255, 255, 255))
            d.ellipse([50, 74, 78, 98], fill=(255, 255, 255, 250))
        elif mode == "dizzy":
            # X X eyes + wavy mouth
            for ox in (38, 90):
                d.line([ox - 14, 44, ox + 14, 72], fill=(255, 255, 255, 255), width=6)
                d.line([ox + 14, 44, ox - 14, 72], fill=(255, 255, 255, 255), width=6)
            d.ellipse([54, 78, 74, 96], outline=(255, 255, 255, 255), width=5)
        im.save(os.path.join(VFX_DIR, f"vfx_soul_face_{name}.png"), optimize=True)

    for m in ("idle", "happy", "fierce", "dizzy"):
        make_soul_face(m, m)

    print("Generated all VFX, Fantasy Shard & Clone Soul expression textures")


if __name__ == "__main__":
    resize_generated_textures()
    gen_vending_machine()
    gen_shop_signs_atlas()
    gen_manhole_cover()
    gen_metal_fence()
    gen_fighter_diffuse()
    gen_weapon_textures()
    gen_domain_extras()
    gen_vfx_textures()
    print("Texture pipeline complete!")
