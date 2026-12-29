#!/usr/bin/env python3
"""Makes the fonts of the app and writes them to App/Fonts.

    python3 Art/fonts.py          needs "pip install fonttools skia-pathops numpy scipy pillow"
    python3 Art/fonts.py --check  only checks that App/Fonts covers every character (no write)

ZCOOLKuaiLe.ttf    sentences: KuaiLe, cut down to the characters the game uses
KuaiLeFat.ttf      signs, buttons, headlines: the same hand with thicker strokes and with punctuation marks of half the width, so that Chinese letters look
                   as fat and round as the Latin ones of Lilita One
The two Latin fonts are small and stay as they are (the licence of Lilita One forbids changed versions under the same name).
Characters come from every string in Game/Sources and App (all non-ASCII characters of the Swift files) plus ASCII and a few signs.
Text that is not covered would fall back to the system font on the phone, which is ugly but never empty.
"""
import pathlib, shutil, sys
from fontTools import subset
from fontTools.ttLib import TTFont

FAT = "KuaiLeFat"


def room(file):
    """How much thicker the strokes of a character may get before its gaps close: the two narrowest gaps between strokes, less what has to stay open of them."""
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont
    from scipy import ndimage as nd
    unit, reach, face = 2, 44, ImageFont.truetype(str(file), 500)              # units of the font in one pixel; half of the widest gap that counts as one

    def of(char):
        picture = Image.new("L", (620, 620))
        ImageDraw.Draw(picture).text((50, 40), char, font=face, fill=255)
        ink = np.asarray(picture) > 127
        away = nd.distance_transform_edt(~ink) * unit
        between = (nd.distance_transform_edt(away <= reach) * unit > reach) & ~ink
        parts, count = nd.label(between)
        gaps = sorted(2 * away[parts == k].max() for k in range(1, count + 1) if (parts == k).sum() * unit * unit >= 1500)
        return min([g - k for g, k in zip(gaps, (6, 20))], default=99)
    return of


def fatten(font, file):
    """Thicker strokes for every Chinese character: 42 units more for the simple ones, less for the dense ones, so that no gap closes and all have the same weight."""
    import pathops
    from fontTools.pens.cu2quPen import Cu2QuPen
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    glyphs, table, width = font.getGlyphSet(), font["glyf"], font["hmtx"]
    marks, free = set("，。、：；！？"), room(file)
    wide = {"，": 620, "。": 640, "、": 600, "：": 540, "；": 540}                 # inside a sentence they keep a breath behind them, or two sentences stick together
    for code, name in font.getBestCmap().items():
        if code < 0x2000:
            continue
        p = pathops.Path()
        glyphs[name].draw(p.getPen(glyphSet=glyphs))
        if not p.bounds:
            continue
        p.convertConicsToQuads(0.5)
        p.simplify(fix_winding=True)
        x0, y0, x1, y1 = p.bounds
        density = 0.3 if code < 0x4E00 or code > 0xFF00 else abs(p.area) / max(1, (x1 - x0) * (y1 - y0))
        edge = pathops.Path(p)
        more = max(27, min(42, 42 - (density - 0.36) * 70))
        if 0x4E00 <= code < 0xA000:
            more = max(8, min(more, free(chr(code))))
        edge.stroke(round(more), pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
        edge.convertConicsToQuads(0.5)
        edge.simplify(fix_winding=True)
        fat = pathops.op(p, edge, pathops.PathOp.UNION, fix_winding=True)
        fat.convertConicsToQuads(0.5)
        clean = pathops.Path()
        for c in fat.contours:                                    # specks that the arithmetic leaves behind
            if abs(c.area) > 150:
                c.draw(clean.getPen())
        pen = TTGlyphPen(None)
        clean.draw(Cu2QuPen(pen, 1.0, reverse_direction=False))
        g = table[name] = pen.glyph()
        g.recalcBounds(table)
        box = width[name][0] - 24
        move = -12
        if chr(code) in marks:
            ink = g.xMax - g.xMin
            box = max(360, ink + 170)
            move = (box - ink) // 2 - g.xMin - (18 if chr(code) in "，。、" else 0)
            box = max(box, wide.get(chr(code), 0))
        g.coordinates.translate((move, 0))
        g.recalcBounds(table)
        width[name] = (box, g.xMin)
    for n in font["name"].names:
        text = {1: "KuaiLe Fat", 3: "KuaiLe Fat 1", 4: "KuaiLe Fat", 6: FAT + "-Regular", 16: "KuaiLe Fat"}.get(n.nameID)
        if text:
            n.string = text

root = pathlib.Path(__file__).resolve().parent.parent
used = {chr(c) for c in range(32, 127)} | set("·×…–—‘’“”©％：，。！？、（）《》「」～")
for f in [*(root / "Game/Sources").rglob("*.swift"), *(root / "App").rglob("*.swift"), root / "Preview/site/site.js"]:
    if "generated" not in f.name:
        used |= {c for c in f.read_text("utf8") if ord(c) > 126}
missing = 0
sources = [(root / "Art/fonts" / n, root / "App/Fonts" / m) for n, m in [("Grandstander-Bold.ttf",) * 2, ("LilitaOne.ttf",) * 2, ("ZCOOLKuaiLe.ttf",) * 2, ("ZCOOLKuaiLe.ttf", FAT + ".ttf")]]
for src, out in sources:
    have = set(TTFont(src, lazy=True).getBestCmap())
    want = {ord(c) for c in used} & have
    if "--check" in sys.argv:
        lost = want - set(TTFont(out, lazy=True).getBestCmap())
        print(out.name, "ok" if not lost else "missing " + "".join(map(chr, sorted(lost))))
        missing += len(lost)
        continue
    if not src.name.startswith("ZCOOL"):
        shutil.copyfile(src, out)
        print(src.name, "copied")
        continue
    o = subset.Options(layout_features=["*"], name_IDs=["*"], notdef_outline=True, hinting=False)
    font = subset.load_font(str(src), o)
    s = subset.Subsetter(o)
    s.populate(unicodes=want)
    s.subset(font)
    if out.stem == FAT:
        fatten(font, src)
    out.parent.mkdir(exist_ok=True)
    subset.save_font(font, str(out), o)
    no = sorted(c for c in used if ord(c) > 0x2E80 and ord(c) not in have)
    print(f"{out.name}: {len(want)} characters, {out.stat().st_size // 1024} KB" + (f"; not in this font: {''.join(no)}" if no and "ZCOOL" in src.name else ""))
sys.exit(1 if missing else 0)
