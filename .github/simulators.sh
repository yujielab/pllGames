#!/bin/bash
# Boots three simulators side by side, installs the app and takes pictures of every screen in .github/screens.txt.
# iPhone Duo is the foldable phone the game was designed on: its inner display is almost square.
set -u
DEVICES=("iPhone Duo" "iPhone 17e" "iPad Air 11-inch (M4)")
SHORT=(duo iphone ipad)
udid() { xcrun simctl list devices available | grep -F "    $1 (" | tail -1 | grep -oE '[0-9A-F-]{36}' | head -1; }
if [ "$1" = boot ]; then
  for name in "${DEVICES[@]}"; do (xcrun simctl boot "$(udid "$name")" && echo "started $name") & done; wait; exit 0
fi
APP=$2; ID=com.cuven.hamburger; mkdir -p shots
run() { # name short
  local id; id=$(udid "$1"); xcrun simctl bootstatus "$id" -b >/dev/null 2>&1; echo "$1 ready after ${SECONDS} s"
  xcrun simctl install "$id" "$APP" || return 1
  local displays=(""); if [ "$2" = duo ]; then displays=("--display=3" "--display=1"); fi
  while IFS='|' read -r shot args wait; do
    [ -z "$shot" ] && continue
    xcrun simctl terminate "$id" $ID >/dev/null 2>&1
    xcrun simctl launch "$id" $ID $args >/dev/null || return 1
    sleep "${wait:-5}"
    for d in "${displays[@]}"; do xcrun simctl io "$id" screenshot $d "shots/$2${d#--display=}_$shot.png" >/dev/null 2>&1 || echo "no picture of $shot on $1 $d"; done
  done < .github/screens.txt
}
for i in 0 1 2; do run "${DEVICES[$i]}" "${SHORT[$i]}" & done; wait
ls -la shots; [ "$(ls shots | wc -l)" -ge 3 ]
