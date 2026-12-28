#!/bin/bash
# An experiment on one simulator: the same app with and without compressed textures. Size of the app, memory in a match, pictures to compare.
set -uo pipefail
device="$1"; mkdir -p lab
bundle=$(grep -m1 -oE 'PRODUCT_BUNDLE_IDENTIFIER = [^;]+' CuvenHamburger.xcodeproj/project.pbxproj | sed 's/.*= //; s/"//g')
limit() { perl -e 'alarm shift; exec @ARGV' "$@"; }
build() {
  local t=$SECONDS
  xcodebuild build -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -destination 'generic/platform=iOS Simulator' -derivedDataPath build ONLY_ACTIVE_ARCH=YES ARCHS=arm64 SWIFT_OPTIMIZATION_LEVEL=-O CODE_SIGNING_ALLOWED=NO 2>&1 | grep -E "error|BUILD" 
  rm -rf "lab-$1.app"; cp -R build/Build/Products/Debug-iphonesimulator/CuvenHamburger.app "lab-$1.app"
  echo "$1: built in $((SECONDS - t)) s, app $(du -sm "lab-$1.app" | cut -f1) MB, pictures $(du -sm "lab-$1.app/Assets.car" | cut -f1) MB"
  xcrun assetutil --info "lab-$1.app/Assets.car" > "lab/$1.json" 2>/dev/null
}
run() {
  limit 90 xcrun simctl uninstall "$id" $bundle >/dev/null 2>&1; limit 120 xcrun simctl install "$id" "lab-$1.app" || return
  for s in "title|title|8" "match|match|14" "practice|practise normal|16"; do
    IFS='|' read -r shot words wait <<< "$s"
    limit 60 xcrun simctl launch --terminate-running-process "$id" $bundle -debug "$words" >/dev/null 2>&1; sleep "$wait"
    pid=$(pgrep -f 'CuvenHamburger.app/CuvenHamburger' | head -1)
    echo "$1 $shot: $(footprint "$pid" 2>/dev/null | grep -m1 -oE 'Footprint: [0-9.]+ [KMG]B'), processor $(ps -o %cpu= -p "$pid") %"
    footprint "$pid" > "lab/$1-$shot.txt" 2>&1
    limit 60 xcrun simctl io "$id" screenshot "lab/$1-$shot.png" >/dev/null 2>&1
  done
}
id=$(xcrun simctl list devices available -j | python3 -c "import json,sys; print([d['udid'] for v in json.load(sys.stdin)['devices'].values() for d in v if d['name']=='$device'][0])")
(limit 400 xcrun simctl boot "$id"; limit 400 xcrun simctl bootstatus "$id") >/dev/null 2>&1 &
build plain
python3 - <<'PY'
import glob, json
for f in glob.glob('App/Art.xcassets/*.spriteatlas/Contents.json') + glob.glob('App/Art.xcassets/backgrounds/*.imageset/Contents.json'):
    d = json.load(open(f)); d.setdefault('properties', {})['compression-type'] = 'gpu-optimized-best'; json.dump(d, open(f, 'w'))
PY
build astc
wait
# What SpriteKit really does (Game/Sources/CuvenGame/Facts.swift), as numbers and as a picture
facts() {
  limit 120 xcrun simctl install "$id" "lab-$1.app" || return
  (limit 25 xcrun simctl launch --console-pty --terminate-running-process "$id" $bundle -debug facts > "lab/facts-$1.txt" 2>&1) & sleep 14
  limit 60 xcrun simctl io "$id" screenshot "lab/facts-$1.png" >/dev/null 2>&1; wait $!
  grep FACT "lab/facts-$1.txt" | tr -d '\r'
}
facts plain
run plain; run astc; facts astc > /dev/null
exit 0
