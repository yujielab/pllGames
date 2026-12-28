#!/usr/bin/env python3
"""Copies the pictures and fonts of the web pages from the game into public/, so that the pages look like the game.

    python3 Server/pictures.py     needs "pip install pillow fonttools brotli"

The Chinese font is cut down to the characters of the table TEXT in src/pages.ts. Lilita One is only packed, not changed: its licence reserves the name.
"""
import pathlib, shutil
from fontTools import subset
from fontTools.ttLib import TTFont
from PIL import Image

here = pathlib.Path(__file__).resolve().parent
root, out = here.parent, here / "public" / "p"
out.mkdir(parents=True, exist_ok=True)

shutil.copyfile(root / "Art/out/og.jpg", here / "public/og.jpg")
Image.open(root / "App/Assets.xcassets/AppIcon.appiconset/icon.png").resize((180, 180), Image.LANCZOS).quantize(256, dither=0).save(here / "public/icon.png", optimize=True)
for group, names in {"hud": ["sign_coral", "sign_coral_down", "sign_sea", "sign_sea_down", "icon_copy"], "room": ["ferry_ticket"]}.items():
    for n in names:
        shutil.copyfile(root / f"App/Art.xcassets/{group}.spriteatlas/{n}.imageset/{n}.png", out / f"{n}.png")

latin = TTFont(root / "Art/fonts/LilitaOne.ttf")
latin.flavor = "woff2"
latin.save(out / "latin.woff2")

used = {ord(c) for c in (here / "src/pages.ts").read_text("utf8").split("export function page")[0] if ord(c) > 126} | set(range(32, 127))
o = subset.Options(layout_features=["*"], name_IDs=["*"], notdef_outline=True, hinting=False, flavor="woff2")
font = subset.load_font(str(root / "Art/fonts/ZCOOLQingKeHuangYou.ttf"), o)
s = subset.Subsetter(o)
s.populate(unicodes=used)
s.subset(font)
subset.save_font(font, str(out / "signs.woff2"), o)
for n in ("LilitaOne", "ZCOOLQingKeHuangYou"):
    shutil.copyfile(root / f"Art/fonts/{n}-OFL.txt", out / f"{n}-OFL.txt")
for f in sorted((here / "public").rglob("*")):
    if f.is_file():
        print(f"{f.stat().st_size // 1024:5} KB  {f.relative_to(here)}")
