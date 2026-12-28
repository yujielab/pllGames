#!/bin/bash
# Questions that only a Mac can answer. lab.sh facts | fold | textures; everything worth keeping goes into the folder lab.
set -uo pipefail
mkdir -p lab
bundle=com.cuven.hamburger
limit() { perl -e 'alarm shift; exec @ARGV' "$@"; }
find_device() { xcrun simctl list devices available | grep -F "    $1 (" | tail -1 | grep -oE '[0-9A-F-]{36}' | head -1; }

# What SpriteKit really does (Game/Sources/CuvenGame/Facts.swift), as numbers and as a picture, and the screens of the game in Chinese
facts() {
  id=$(find_device "iPhone 17e"); (limit 400 xcrun simctl boot "$id"; limit 400 xcrun simctl bootstatus "$id") >/dev/null 2>&1 &
  xcodebuild build -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -destination 'generic/platform=iOS Simulator' -derivedDataPath build ONLY_ACTIVE_ARCH=YES ARCHS=arm64 SWIFT_OPTIMIZATION_LEVEL=-O CODE_SIGNING_ALLOWED=NO || exit 1
  wait; app=build/Build/Products/Debug-iphonesimulator/CuvenHamburger.app; echo "built after $SECONDS s, app $(du -sm $app | cut -f1) MB, pictures $(du -sm $app/Assets.car | cut -f1) MB"
  limit 120 xcrun simctl install "$id" $app || exit 1
  for l in zh-Hans en; do
    (limit 25 xcrun simctl launch --console-pty --terminate-running-process "$id" $bundle -AppleLanguages "($l)" -debug facts > "lab/facts-$l.txt" 2>&1) & sleep 14
    limit 60 xcrun simctl io "$id" screenshot "lab/facts-$l.png" >/dev/null 2>&1; wait $!
  done
  grep FACT lab/facts-en.txt | tr -d '\r'
  while IFS='|' read -r shot words wait; do
    limit 60 xcrun simctl launch --terminate-running-process "$id" $bundle -AppleLanguages "(zh-Hans)" -debug "$words" >/dev/null 2>&1; sleep "$wait"
    pid=$(pgrep -f 'CuvenHamburger.app/CuvenHamburger' | head -1)
    echo "$shot: $(footprint "$pid" 2>/dev/null | grep -m1 -oE 'Footprint: [0-9.]+ [KMG]B'), processor $(ps -o %cpu= -p "$pid") %"
    limit 60 xcrun simctl io "$id" screenshot "lab/zh-$shot.png" >/dev/null 2>&1
  done <<< $'title|title|8\nroom|room|7\nresult|result win|8\nsettings|title;settings|8\npractise|practise normal|18'
}
# How does one unfold the iPhone Duo of the simulator?
fold() {
  id=$(find_device "iPhone Duo"); xcrun simctl boot "$id"; limit 300 xcrun simctl bootstatus "$id" | tail -1
  { xcrun simctl help; for w in io ui status_bar device display pose fold hinge spawn; do echo "=== $w"; limit 10 xcrun simctl help $w; done; echo "=== io enumerate"; limit 20 xcrun simctl io "$id" enumerate; echo "=== ui"; limit 20 xcrun simctl ui "$id"; } > lab/fold.txt 2>&1
  grep -n -iE "fold|pose|hinge|posture|open|display|screen" lab/fold.txt | head -80
  xcrun simctl list devicetypes | grep -i duo; xcrun simctl getenv "$id" SIMULATOR_DEVICE_NAME
  ls "$(xcode-select -p 2>/dev/null)/Applications" "$DEVELOPER_DIR/Applications"; find "$DEVELOPER_DIR/Platforms/iPhoneOS.platform/Library/Developer/CoreSimulator/Profiles" /Library/Developer/CoreSimulator/Profiles -maxdepth 3 -iname "*duo*" 2>/dev/null
  for f in $(find /Library/Developer/CoreSimulator/Profiles "$DEVELOPER_DIR/Platforms" -iname "*Duo*.simdevicetype" 2>/dev/null | tr ' ' '?'); do echo "== $f"; find $f -name "*.plist" | while read -r p; do echo "-- $p"; plutil -p "$p" | head -80; done; done > lab/duo-profile.txt 2>&1; head -150 lab/duo-profile.txt
  strings "$DEVELOPER_DIR/usr/bin/simctl" | grep -iE "fold|hinge|posture|pose" | sort -u | head -40
  strings /Library/Developer/PrivateFrameworks/CoreSimulator.framework/Versions/A/CoreSimulator 2>/dev/null | grep -iE "fold|hinge|posture" | sort -u | head -60
  for d in 1 2 3 4; do limit 30 xcrun simctl io "$id" screenshot --display=$d lab/closed-$d.png 2>&1 | tail -1; done
  limit 20 open -a Simulator --args -CurrentDeviceUDID "$id"; sleep 12
  limit 25 osascript -e 'tell application "System Events" to tell process "Simulator" to get name of every menu item of menu 1 of every menu bar item of menu bar 1' 2>&1 | tr ',' '\n' | head -150
  limit 20 screencapture -x lab/desktop.png 2>&1
}
# Size, time and memory of the pictures in the formats the asset compiler offers
textures() {
  for how in automatic lossless lossy gpu-optimized-best gpu-optimized-smallest; do
    rm -rf t.xcassets out-$how; mkdir -p t.xcassets out-$how; cp App/Art.xcassets/Contents.json t.xcassets; cp -R App/Art.xcassets/cuven.spriteatlas App/Art.xcassets/bay.spriteatlas t.xcassets/
    [ $how = automatic ] || python3 - $how <<'PY'
import glob, json, sys
for f in glob.glob('t.xcassets/*.spriteatlas/Contents.json'):
    d = json.load(open(f)); d.setdefault('properties', {})['compression-type'] = sys.argv[1]; json.dump(d, open(f, 'w'))
PY
    t=$SECONDS; limit 420 xcrun actool t.xcassets --compile out-$how --platform iphoneos --minimum-deployment-target 17.0 --target-device iphone --target-device ipad --output-format human-readable-text 2>&1 | grep -iE "error|warning" | head -5
    echo "$how: $((SECONDS - t)) s, $(du -sk out-$how/Assets.car | cut -f1) KB"; xcrun assetutil --info out-$how/Assets.car > lab/textures-$how.json 2>/dev/null
    python3 -c "
import json
d=json.load(open('lab/textures-$how.json')); s=set((x.get('Encoding'),x.get('Compression')) for x in d if x.get('Encoding')); p=[x for x in d if 'PackedImage' in str(x.get('AssetType'))]; print(s, len(p), 'pages', [(x.get('PixelWidth'),x.get('PixelHeight'),x.get('SizeOnDisk')) for x in p][:12])"
  done
}
"$1"
exit 0
