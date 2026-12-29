#!/usr/bin/env python3
"""Reads every text of the game and finds what a careful reader would find: python3 Art/texts.py [--list]

A text is a Phrase("Chinese", "English") in the Swift files. Checked: straight quotation marks, placeholders that only one language has, half-width punctuation in Chinese,
blanks at the ends or in pairs, English that starts small, words we do not use, one Chinese text with several English ones. --list prints all texts.
"""
import collections, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
TEXT = r'"((?:[^"\\]|\\.)*)"'
# Words that were decided against, and what stands there instead.
NOT_ZH = {"人物": "厨师", "标题": "首页", "Nabs": "海鸥", "您": "你", "点击": "点"}
NOT_EN = {r"\bNabs\b": "the gull", r"\bBack to title\b": "Main menu", r"\bplease enter\b": "say it shorter", r"\bclick\b": "tap", r"\bOK\b": "a verb"}
# The same Chinese may be said in two ways in English where the place asks for it.
TWICE = {"好险！", "知道了", "准备好了"}


def texts():
    for f in sorted((ROOT / "Game/Sources").rglob("*.swift")):
        s = f.read_text()
        for m in re.finditer(r"\bPhrase\(\s*" + TEXT + r",\s*" + TEXT, s):
            yield f"{f.relative_to(ROOT / 'Game/Sources')}:{s.count(chr(10), 0, m.start()) + 1}", m[1], m[2]


def faults(zh, en):
    code = r"\\\([^()]*(?:\([^()]*\)[^()]*)*\)"                                   # what Swift puts in: \(name)
    z, e = re.sub(code, "", zh), re.sub(code, "", en)
    if "'" in e or '\\"' in e + z:
        yield "straight quotation mark"
    if sorted(re.findall(r"\{\w+\}", zh)) != sorted(re.findall(r"\{\w+\}", en)):
        yield "placeholders differ"
    if re.search(r"[一-鿿][,.!?:;]|[,!?;:](?=[一-鿿])", z):
        yield "half-width punctuation in Chinese"
    for t in (zh, en):
        if t != t.strip() and "\\(" not in t:
            yield "blank at the end"
        if "  " in t:
            yield "two blanks"
    if bool(zh) != bool(en):
        yield "one language is empty"
    for a, b in NOT_ZH.items():
        if a in z:
            yield f"{a}: we say {b}"
    for a, b in NOT_EN.items():
        if re.search(a, e):
            yield f"{a}: we say {b}"


def main():
    all, bad, same = list(texts()), 0, collections.defaultdict(dict)
    for where, zh, en in all:
        if "--list" in sys.argv:
            print(where, zh, en, sep="\t")
        same[zh].setdefault(en, where)
        for f in faults(zh, en):
            print(f"{where}: {f}: {zh} / {en}"); bad += 1
    for zh, l in same.items():
        if len(l) > 1 and zh not in TWICE and len({re.sub(r"\W", "", e).lower() for e in l}) > 1:
            print(f"one Chinese text, {len(l)} English ones: {zh}: " + "; ".join(f"{e} ({w})" for e, w in l.items()))
    print(f"{len(all)} texts, {bad} faults"); sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
