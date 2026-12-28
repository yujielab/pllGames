#!/usr/bin/env python3
"""Cuts the two Chinese fonts down to the characters the game uses and writes them to App/Fonts. The two Latin fonts are small and stay as they are
(the licence of Lilita One forbids changed versions under the same name).

    python3 Art/fonts.py          needs "pip install fonttools"
    python3 Art/fonts.py --check  only checks that App/Fonts covers every character (no write)

Characters come from every string in Game/Sources and App (all non-ASCII characters of the Swift files) plus ASCII and a few signs.
Text that is not covered would fall back to the system font on the phone, which is ugly but never empty.
"""
import pathlib, shutil, sys
from fontTools import subset
from fontTools.ttLib import TTFont

root = pathlib.Path(__file__).resolve().parent.parent
used = {chr(c) for c in range(32, 127)} | set("·×…–—‘’“”©％：，。！？、（）《》「」～")
for d in ("Game/Sources", "App"):
    for f in (root / d).rglob("*.swift"):
        if "generated" not in f.name:
            used |= {c for c in f.read_text("utf8") if ord(c) > 126}
missing = 0
for src in sorted((root / "Art/fonts").glob("*.ttf")):
    out = root / "App/Fonts" / src.name
    have = set(TTFont(src, lazy=True).getBestCmap())
    want = {ord(c) for c in used} & have
    if "--check" in sys.argv:
        lost = want - set(TTFont(out, lazy=True).getBestCmap())
        print(src.name, "ok" if not lost else "missing " + "".join(map(chr, sorted(lost))))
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
    out.parent.mkdir(exist_ok=True)
    subset.save_font(font, str(out), o)
    no = sorted(c for c in used if ord(c) > 0x2E80 and ord(c) not in have)
    print(f"{src.name}: {len(want)} characters, {out.stat().st_size // 1024} KB" + (f"; not in this font: {''.join(no)}" if no and "ZCOOL" in src.name else ""))
sys.exit(1 if missing else 0)
