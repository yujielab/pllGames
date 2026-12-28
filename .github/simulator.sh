#!/bin/bash
# One simulator per job: simulator.sh boot "<device>" starts it, simulator.sh shoot "<device>" <short name> <app> takes the pictures of .github/screens.txt.
# iPhone Duo is the foldable phone the game was designed on: its inner display is almost square, the outer one a small phone.
set -u
id=$(xcrun simctl list devices available | grep -F "    $2 (" | tail -1 | grep -oE '[0-9A-F-]{36}' | head -1)
[ -n "$id" ] || { echo "no simulator called $2"; xcrun simctl list devices available; exit 1; }
if [ "$1" = boot ]; then xcrun simctl boot "$id"; exit 0; fi
short=$3 app=$4 bundle=com.cuven.hamburger; mkdir -p shots
limit() { perl -e 'alarm shift; exec @ARGV' "$@"; }                       # macOS has no timeout command
limit 600 xcrun simctl bootstatus "$id" -b | tail -3; echo "$2 is ready after $SECONDS s"
limit 120 xcrun simctl install "$id" "$app" || exit 1; echo "installed after $SECONDS s"
displays=(""); folds=""
if [ "$short" = duo ]; then                                             # it starts folded; pictures of both displays, each while it is the lit one
  displays=("--display=3" "--display=1"); "$(dirname "$0")/hinge.sh" build && folds=1 || echo "no hinge: only the outer display will show the game"
fi
while IFS='|' read -r shot args wait; do
  [ -z "$shot" ] && continue
  xcrun simctl terminate "$id" $bundle >/dev/null 2>&1
  limit 90 xcrun simctl launch "$id" $bundle $args || { echo "launch failed: $shot"; continue; }
  sleep "${wait:-5}"
  for d in "${displays[@]}"; do
    [ -n "$folds" ] && { case $d in *3) angle=180;; *) angle=0;; esac; "$(dirname "$0")/hinge.sh" "$id" $angle | tail -1; sleep 2; }
    limit 60 xcrun simctl io "$id" screenshot $d "shots/$short${d#--display=}_$shot.png" 2>&1 | tail -1
  done
  pid=$(pgrep -f 'CuvenHamburger.app/CuvenHamburger' | head -1)
  echo "$shot after $SECONDS s, memory $(footprint "$pid" 2>/dev/null | grep -m1 -oE 'Footprint: [0-9.]+ [KMG]B'), processor $(ps -o %cpu= -p "$pid") %"
done < .github/screens.txt
xcrun simctl terminate "$id" $bundle >/dev/null 2>&1; sleep 2                                  # the icon and the name below it on the home screen
for d in "${displays[@]}"; do
  [ -n "$folds" ] && { case $d in *3) angle=180;; *) angle=0;; esac; "$(dirname "$0")/hinge.sh" "$id" $angle >/dev/null; sleep 2; }
  limit 60 xcrun simctl io "$id" screenshot $d "shots/$short${d#--display=}_home.png" >/dev/null 2>&1
done
crash=$(find ~/Library/Logs/DiagnosticReports -name "CuvenHamburger*" -newer .github/screens.txt 2>/dev/null | head -1)
[ -n "$crash" ] && { cp "$crash" shots/; echo "CRASHED: $crash"; head -c 3000 "$crash"; }
ls -la shots; [ "$(ls shots/*.png | wc -l)" -ge 1 ] && [ -z "$crash" ]
