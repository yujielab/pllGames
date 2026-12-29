#!/usr/bin/env python3
"""Every picture the game knows by name lies in the asset catalogue exactly once, with a file in it, and nothing else lies there. SpriteKit shows a white square with a red cross for a picture that is missing, so this has to be found before a build and not on somebody's phone."""
import collections, glob, json, os, re, sys
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); swift = open(os.path.join(root, 'Game/Sources/CuvenGame/Sprites.generated.swift')).read(); bad = []
folders = glob.glob(os.path.join(root, 'App/Art.xcassets/*/*.imageset')); have = collections.Counter(os.path.basename(f)[:-9] for f in folders)
names = set(re.findall(r'Sprite\("([a-z0-9_]+)"', swift)); groups = {n for _, l in re.findall(r'"([a-z0-9_]+)": "([^"]*)"\.split', swift) for n in l.split()}
for n in sorted((names | groups) - set(have)): bad.append(f'{n}: the game uses it, but there is no picture')
for n in sorted(set(have) - names): bad.append(f'{n}: a picture the game does not know (node export.mjs none writes the list again)')
for n, k in have.items():
    if k > 1: bad.append(f'{n}: lies in {k} atlases')
for f in folders:
    try: files = [i['filename'] for i in json.load(open(os.path.join(f, 'Contents.json')))['images'] if 'filename' in i]
    except (OSError, ValueError, KeyError): files = []
    if not files or any(not os.path.getsize(os.path.join(f, x)) if os.path.exists(os.path.join(f, x)) else True for x in files): bad.append(f'{os.path.basename(f)}: the file is missing or empty')
print('\n'.join(bad) or f'{len(names)} pictures, all in their place'); sys.exit(1 if bad else 0)
