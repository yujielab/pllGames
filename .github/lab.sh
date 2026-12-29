#!/bin/bash
# Questions that only a Mac can answer. lab.sh flow | flow17e | film | sound | facts | fold | loads | astc | textures; everything worth keeping goes into the folder lab.
set -uo pipefail
mkdir -p lab
bundle=com.cuven.hamburger
limit() { perl -e 'alarm shift; exec @ARGV' "$@"; }
find_device() { xcrun simctl list devices available | grep -F "    $1 (" | tail -1 | grep -oE '[0-9A-F-]{36}' | head -1; }

# The real app with a real finger: AppUITests on one simulator. The list of what was done, the picture of every step and what the game printed lie in lab.
flow() { fingers "iPhone Duo" duo zh 1; }
flow17e() { fingers "iPhone 17e" iphone en 0; }
fingers() {                                                              # device, short name, language, 1 = the match is played to its end
  id=$(find_device "$1"); (limit 400 xcrun simctl boot "$id"; limit 400 xcrun simctl bootstatus "$id") >/dev/null 2>&1 &
  [ "$2" = duo ] && .github/hinge.sh build
  xcodebuild build-for-testing -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -destination 'generic/platform=iOS Simulator' -derivedDataPath build ONLY_ACTIVE_ARCH=YES ARCHS=arm64 SWIFT_OPTIMIZATION_LEVEL=-O CODE_SIGN_IDENTITY=- CODE_SIGN_STYLE=Manual DEVELOPMENT_TEAM= 2>&1 | grep -E "error|warning: .*(AppUITests|App)/" | sort -u | head -40
  run=$(ls build/Build/Products/*.xctestrun 2>/dev/null | head -1); [ -n "$run" ] || { echo "the tests were not built"; exit 1; }
  wait; echo "built and booted after $SECONDS s"
  [ "$2" = duo ] && .github/hinge.sh "$id" 180                           # it starts closed; the game is played on the inner display
  sysctl -n machdep.cpu.brand_string hw.ncpu | tr '\n' ' '; echo
  TEST_RUNNER_LAB="$PWD/lab" TEST_RUNNER_DEVICE=$2 TEST_RUNNER_SPEAK=$3 TEST_RUNNER_WHOLE=$4 limit $((870 - SECONDS)) xcodebuild test-without-building -xctestrun "$run" -destination "id=$id" -resultBundlePath fingers.xcresult \
    -parallel-testing-enabled NO -test-timeouts-enabled YES -default-test-execution-time-allowance 420 -maximum-test-execution-time-allowance 420 > lab/xcodebuild.txt 2>&1
  echo "xcodebuild says $?, after $SECONDS s"
  grep -hE "STEP|FAILED|started|closes|displays|on top" "lab/$2-steps.txt" | cut -c1-240; grep -hE "^Test Case.*(passed|failed)|error: -|crashed" lab/xcodebuild.txt | cut -c1-260 | sort -u | tail -40
  find ~/Library/Logs/DiagnosticReports -name "CuvenHamburger*" -newer .github/lab.sh -exec cp {} lab/ \; 2>/dev/null; ls lab | grep -i "ips$"
  [ -s "lab/$2-steps.txt" ] || tail -60 lab/xcodebuild.txt
  ! grep -q FAILED "lab/$2-steps.txt" && grep -q "TEST.* SUCCEEDED" lab/xcodebuild.txt || exit 1
}
# A whole practice match on the inner display of the iPhone Duo, from the start of the app to the result, cooked by the player inside the game (AutoPlayer). In the middle the phone is closed and opened again.
film() {
  id=$(find_device "iPhone Duo"); bundle_log=$PWD/lab/film-game.txt; (limit 400 xcrun simctl boot "$id"; limit 400 xcrun simctl bootstatus "$id") >/dev/null 2>&1 &
  .github/hinge.sh build; xcrun swiftc -O -swift-version 5 .github/film.swift -o build-film 2>&1 | grep error
  xcodebuild build -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -destination 'generic/platform=iOS Simulator' -derivedDataPath build ONLY_ACTIVE_ARCH=YES ARCHS=arm64 SWIFT_OPTIMIZATION_LEVEL=-O CODE_SIGNING_ALLOWED=NO || exit 1
  wait; limit 120 xcrun simctl install "$id" build/Build/Products/Debug-iphonesimulator/CuvenHamburger.app || exit 1; echo "ready after $SECONDS s"
  .github/hinge.sh "$id" 180; sleep 3
  record() { (limit 420 xcrun simctl io "$id" recordVideo --display=$1 --codec=h264 --force "lab/$2.mov" > "lab/$2.txt" 2>&1) & for _ in $(seq 40); do grep -q "Recording started" "lab/$2.txt" 2>/dev/null && break; sleep 0.25; done; echo "$2: $(head -1 "lab/$2.txt"), $(perl -MTime::HiRes=time -e 'printf "%.1f", time')"; }
  until_said() { for _ in $(seq $(($2 * 2))); do grep -q "$1" "$bundle_log" 2>/dev/null && return 0; sleep 0.5; done; echo "never heard: $1"; return 1; }
  record 3 film
  limit 60 xcrun simctl launch --stdout="$bundle_log" "$id" $bundle -AppleLanguages "(zh-Hans)" -fresh -frames -goon -debug "played;wait 8;practice;wait 3;practise normal;wait 4;bot .8 3"
  until_said "SCENE cooking" 60; sleep 45; record 1 film-closed
  echo "closes $(perl -MTime::HiRes=time -e 'printf "%.1f", time')"; .github/hinge.sh "$id" 0; sleep 6; limit 40 xcrun simctl io "$id" screenshot --display=1 lab/film-closed.png >/dev/null 2>&1
  echo "opens $(perl -MTime::HiRes=time -e 'printf "%.1f", time')"; .github/hinge.sh "$id" 180; sleep 3; pkill -INT -f "recordVideo --display=1"; limit 40 xcrun simctl io "$id" screenshot --display=3 lab/film-opened.png >/dev/null 2>&1
  until_said "SCENE ResultScreen" 200; sleep 12; pkill -INT -f "recordVideo --display=3"; sleep 6
  grep -E "^(WATCH|SCENE|HITCH|LATE)" "$bundle_log" | tr -d '\r'; echo "the last line of every part:"; awk '/^SCENE/ { if (l) print l; l = "" } /^FRAMES/ { l = $0 } END { print l }' "$bundle_log"
  ls -la lab; for f in film film-closed; do [ -s lab/$f.mov ] && limit 200 ./build-film lab/$f.mov lab 1.5; done
  for p in 1280x720 640x480; do limit 200 avconvert --preset Preset$p --source lab/film.mov --output lab/film-$p.mp4 --replace 2>&1 | tail -1; done
  [ "$(du -sm lab/film.mov | cut -f1)" -gt 150 ] && [ -s lab/film-1280x720.mp4 ] && rm lab/film.mov; ls -la lab | grep -i film; echo "done after $SECONDS s"
  find ~/Library/Logs/DiagnosticReports -name "CuvenHamburger*" -newer .github/lab.sh -exec cp {} lab/ \; 2>/dev/null; grep -q "SCENE ResultScreen" "$bundle_log" || exit 1
}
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
# The iPhone Duo of the simulator starts closed. Opens it, starts the game, closes and opens it again while the game runs.
fold() {
  ls -d /Applications/Xcode*; find /Applications/Xcode*/Contents/Developer/Platforms/iPhoneSimulator.platform/Developer/Library/Frameworks -name "XCUIHinge*" 2>/dev/null | head -3
  id=$(find_device "iPhone Duo"); (limit 400 xcrun simctl boot "$id"; limit 400 xcrun simctl bootstatus "$id") >/dev/null 2>&1 &
  .github/hinge.sh build
  xcodebuild build -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -destination 'generic/platform=iOS Simulator' -derivedDataPath build ONLY_ACTIVE_ARCH=YES ARCHS=arm64 SWIFT_OPTIMIZATION_LEVEL=-O CODE_SIGNING_ALLOWED=NO || exit 1
  wait; app=build/Build/Products/Debug-iphonesimulator/CuvenHamburger.app; limit 120 xcrun simctl install "$id" $app || exit 1; echo "ready after $SECONDS s"
  shot() { for d in 1 3; do limit 40 xcrun simctl io "$id" screenshot --display=$d "lab/$1-$d.png" >/dev/null 2>&1; done; echo "$1 after $SECONDS s"; }
  .github/hinge.sh "$id" 180; sleep 2; shot open-home
  limit 60 xcrun simctl launch "$id" $bundle -AppleLanguages "(zh-Hans)" -debug "practise normal"; sleep 14; shot open-match
  (limit 60 xcrun simctl io "$id" recordVideo --display=3 --codec=h264 --force lab/fold-3.mov 2>/dev/null) & sleep 2
  .github/hinge.sh "$id" 0; sleep 3; shot closed-match
  .github/hinge.sh "$id" 180; sleep 3; shot again-match
  pkill -INT -f "recordVideo --display=3"; wait
  limit 60 xcrun simctl launch --terminate-running-process "$id" $bundle -AppleLanguages "(zh-Hans)" -debug title; sleep 8; shot open-title
  ls ~/Library/Logs/DiagnosticReports | grep -i -E "cuven|springboard" | head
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
# The whole game with the pictures as they are and as compressed textures: memory, loading time, looks
astc() {
  id=$(find_device "iPhone 17e"); (limit 400 xcrun simctl boot "$id"; limit 400 xcrun simctl bootstatus "$id") >/dev/null 2>&1 &
  xcodebuild build -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -destination 'generic/platform=iOS Simulator' -derivedDataPath build ONLY_ACTIVE_ARCH=YES ARCHS=arm64 SWIFT_OPTIMIZATION_LEVEL=-O CODE_SIGNING_ALLOWED=NO || exit 1
  app=build/Build/Products/Debug-iphonesimulator/CuvenHamburger.app; echo "built after $SECONDS s"
  for how in plain gpu-optimized-best; do
    if [ $how != plain ]; then
      cp -R App/Art.xcassets t.xcassets; python3 - $how <<'PY'
import glob, json, sys
for f in glob.glob('t.xcassets/**/*.spriteatlas/Contents.json', recursive=True) + glob.glob('t.xcassets/backgrounds/*.imageset/Contents.json'):
    d = json.load(open(f)); d.setdefault('properties', {})['compression-type'] = sys.argv[1]; json.dump(d, open(f, 'w'))
PY
      mkdir -p out; t=$SECONDS; limit 500 xcrun actool t.xcassets App/Assets.xcassets --compile out --platform iphonesimulator --minimum-deployment-target 17.0 --target-device iphone --target-device ipad --app-icon AppIcon --output-partial-info-plist out/p.plist --output-format human-readable-text 2>&1 | grep -iE "error|warning" | head -5
      echo "compiled in $((SECONDS - t)) s"; cp out/Assets.car $app/Assets.car; codesign -s - -f --deep $app 2>&1 | tail -1
    fi
    wait; echo "== $how: $(du -sm $app/Assets.car | cut -f1) MB"; limit 120 xcrun simctl install "$id" $app || exit 1
    while IFS='|' read -r shot words wait; do
      (limit $((wait + 4)) xcrun simctl launch --console-pty --terminate-running-process "$id" $bundle -AppleLanguages "(zh-Hans)" -debug "$words" > "lab/$how-$shot.txt" 2>&1) & sleep "$wait"
      pid=$(pgrep -f 'CuvenHamburger.app/CuvenHamburger' | head -1)
      echo "$shot: $(footprint "$pid" 2>/dev/null | grep -m1 -oE 'Footprint: [0-9.]+ [KMG]B'); $(grep LOAD "lab/$how-$shot.txt" | tr -d '\r' | tr '\n' ';')"
      limit 60 xcrun simctl io "$id" screenshot "lab/$how-$shot.png" >/dev/null 2>&1; wait $!
    done <<< $'title|title|8\nroom|room|8\nmatch|practise normal|16\nresult|result win|9'
  done
}
# How the pictures are loaded best: time, the most memory ever used and what is used afterwards, for every way of Textures.prepare
loads() {
  id=$(find_device "iPhone 17e"); (limit 400 xcrun simctl boot "$id"; limit 400 xcrun simctl bootstatus "$id") >/dev/null 2>&1 &
  xcodebuild build -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -destination 'generic/platform=iOS Simulator' -derivedDataPath build ONLY_ACTIVE_ARCH=YES ARCHS=arm64 SWIFT_OPTIMIZATION_LEVEL=-O CODE_SIGNING_ALLOWED=NO || exit 1
  app=build/Build/Products/Debug-iphonesimulator/CuvenHamburger.app; wait; echo "built after $SECONDS s"; limit 120 xcrun simctl install "$id" $app || exit 1
  for way in 2 1 3 0; do
    echo "== way $way"
    while IFS='|' read -r shot words wait; do
      (limit $((wait + 5)) xcrun simctl launch --console-pty --terminate-running-process "$id" $bundle -AppleLanguages "(zh-Hans)" -way $way -debug "$words" > "lab/$way-$shot.txt" 2>&1) & sleep "$wait"
      pid=$(pgrep -f 'CuvenHamburger.app/CuvenHamburger' | head -1); footprint "$pid" > lab/f.txt 2>/dev/null
      echo "$shot: $(grep -m1 -oE 'Footprint: [0-9.]+ [KMG]B' lab/f.txt), $(grep -m1 -oE 'phys_footprint_peak: [0-9.]+ [KMG]B' lab/f.txt); $(grep LOAD "lab/$way-$shot.txt" | tr -d '\r' | tr '\n' ';')"
      limit 60 xcrun simctl io "$id" screenshot "lab/$way-$shot.png" >/dev/null 2>&1; wait $!
    done <<< $'title|title|7\nroster|roster|9\nroom|room|9\nmatch|practise normal|14\nresult|result win|9'
  done
  cat lab/f.txt | tail -25
}
# The real SoundBox with the real sounds in a little app of its own (.github/sound.swift): files, mixer, limiter, clocks, transitions
sound() {
  id=$(find_device "iPhone 17e"); (limit 400 xcrun simctl boot "$id"; limit 400 xcrun simctl bootstatus "$id") >/dev/null 2>&1 &
  app=build/SoundTest.app; mkdir -p $app; cp App/Sounds/* $app/
  sed -E 's/(^|[ @a-z]) ?private (nonisolated |final |static |struct |enum |class |let |var |func )/\1 \2/' App/SoundBox.swift > build/SoundBox.swift          # every door open, so that the test can look inside
  cat > $app/Info.plist <<'X'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>com.example.soundtest</string><key>CFBundleExecutable</key><string>SoundTest</string><key>CFBundleName</key><string>SoundTest</string>
<key>CFBundlePackageType</key><string>APPL</string><key>CFBundleVersion</key><string>1</string><key>CFBundleShortVersionString</key><string>1.0</string>
<key>CFBundleSupportedPlatforms</key><array><string>iPhoneSimulator</string></array><key>MinimumOSVersion</key><string>17.0</string><key>UIDeviceFamily</key><array><integer>1</integer></array>
<key>UILaunchScreen</key><dict/><key>UIApplicationSceneManifest</key><dict><key>UIApplicationSupportsMultipleScenes</key><false/></dict>
</dict></plist>
X
  xcrun --sdk iphonesimulator swiftc -parse-as-library -O -module-name SoundTest -target arm64-apple-ios17.0-simulator -swift-version 6 -default-isolation MainActor -enable-upcoming-feature NonisolatedNonsendingByDefault \
    -o $app/SoundTest build/SoundBox.swift .github/sound.swift 2>&1 | grep -E "error|warning" | sort -u | tee lab/sound-compiler.txt
  codesign -s - -f $app 2>&1 | tail -1; wait; echo "built after $SECONDS s"; limit 120 xcrun simctl install "$id" $app || exit 1
  (sleep 12; echo "memory: $(footprint "$(pgrep -f 'SoundTest.app/SoundTest' | head -1)" 2>/dev/null | grep -m1 -oE 'Footprint: [0-9.]+ [KMG]B')") &
  limit 150 xcrun simctl launch --console-pty --terminate-running-process "$id" com.example.soundtest 2>&1 | tr -d '\r' | tee lab/sound-all.txt | grep SOUND
}
"$1"
exit 0
