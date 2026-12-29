#!/bin/bash
# One simulator per job: simulator.sh boot "<device>" starts it, simulator.sh shoot "<device>" <short name> <app> takes the pictures of .github/screens.txt.
# iPhone Duo is the foldable phone the game was designed on: its inner display is almost square, the outer one a small phone.
# screens.txt: name | arguments for the game | seconds until the picture | most memory in MB when it is taken. The highest value since the start may be PEAK. The job fails above either: a phone would close the game.
PEAK=${PEAK:-1300}
set -u
id=$(xcrun simctl list devices available | grep -F "    $2 (" | tail -1 | grep -oE '[0-9A-F-]{36}' | head -1)
[ -n "$id" ] || { echo "no simulator called $2"; xcrun simctl list devices available; exit 1; }
if [ "$1" = boot ]; then xcrun simctl boot "$id"; exit 0; fi
short=$3 app=$4 bundle=com.cuven.hamburger.dev; mkdir -p shots
limit() { perl -e 'alarm shift; exec @ARGV' "$@"; }                       # macOS has no timeout command
# Memory of the game in MB, "now highest". The highest is counted by the system itself since the start of the process, so nothing is missed between two looks.
memory() {
  footprint "$1" 2>/dev/null | perl -ne 'sub mb { $_[0] * ({ KB => 1 / 1024, MB => 1, GB => 1024 }->{$_[1]} // 1 / 1048576) }
    $now = mb($1, $2) if !defined $now && /Footprint: ([\d.]+) (\w+)/; $top = mb($1, $2) if /phys_footprint_peak: ([\d.]+) (\w+)/; END { printf "%.0f %.0f\n", $now // 0, $top // 0 }'
}
# Every half second one line "seconds since the start, now, highest", until the game or the script ends.
follow() { local t; t=$(perl -MTime::HiRes=time -e 'print time'); while kill -0 "$1" 2>/dev/null; do echo "$(perl -MTime::HiRes=time -e "printf '%.1f', time - $t") $(memory "$1")"; sleep 0.5; done; }
limit 600 xcrun simctl bootstatus "$id" -b | tail -3; echo "$2 is ready after $SECONDS s"
# An iPad turns the game with itself, and a simulator stands upright. For the pictures in landscape a copy of the app is told that it cannot do anything else; the real one shows itself upright at the end.
first=$app; turned='["UIInterfaceOrientationLandscapeLeft","UIInterfaceOrientationLandscapeRight"]'
[ "$short" = ipad ] && { first=landscape.app; rm -rf $first; cp -R "$app" $first; plutil -replace 'UISupportedInterfaceOrientations~ipad' -json "$turned" $first/Info.plist && plutil -replace UIRequiresFullScreen -bool YES $first/Info.plist || first=$app; }
echo "in the app: host $(plutil -extract CuvenHost raw "$app/Info.plist"), privacy file $([ -f "$app/PrivacyInfo.xcprivacy" ] && echo there || echo MISSING), entitlements lying in it: $(ls "$app" | grep -c entitlements)"
limit 120 xcrun simctl install "$id" "$first" || exit 1; echo "installed after $SECONDS s"
displays=(""); folds=""
if [ "$short" = duo ]; then                                             # it starts folded; pictures of both displays, each while it is the lit one
  displays=("--display=3" "--display=1"); "$(dirname "$0")/hinge.sh" build && folds=1 || echo "no hinge: only the outer display will show the game"
fi
heavy=""
# A picture that is missing or black proves nothing. On a slow Mac the hinge or the camera needs more than its minute: three tries, and if there is still nothing to see the job is red.
lit=""
snap() {                                                                 # display, file
  for _ in 1 2 3; do                                                     # folding takes half a minute: only when the other display is lit, or when there was nothing to see
    [ -n "$folds" ] && [ "$lit" != "$1" ] && { case $1 in *3) angle=180;; *) angle=0;; esac; "$(dirname "$0")/hinge.sh" "$id" $angle </dev/null | tail -1; lit=$1; sleep 2; }
    limit 90 xcrun simctl io "$id" screenshot $1 "$2" </dev/null 2>&1 | tail -1
    [ -s "$2" ] && [ "$(wc -c < "$2")" -gt 250000 ] && return
    echo "  $2 is missing or black, once more"; lit=""
  done
  heavy+="$2: nothing to see in three tries"$'\n'
}
look() {                                                                 # takes the pictures of the lines it reads; $1 stands before their names
while IFS='|' read -r shot args wait most; do
  [ -z "$shot" ] && continue
  xcrun simctl terminate "$id" $bundle >/dev/null 2>&1
  # First the title, as on a phone, then the wanted screen: only a title that has all its pictures can give them back, and what is measured is the wanted screen alone.
  case $args in *"-debug "*) args="${args%%-debug *}-debug wait 4;${args#*-debug }"; wait=$((${wait:-5} + 3));; esac
  said="$PWD/shots/$short$1$shot.log"; started=$(limit 90 xcrun simctl launch --stdout="$said" "$id" $bundle $args </dev/null || { sleep 5; limit 90 xcrun simctl launch --stdout="$said" "$id" $bundle $args </dev/null; }) || { echo "launch failed: $shot"; continue; }; shot=$1$shot
  pid=${started##* }; follow "$pid" > "shots/$short$shot.mem" & follower=$!
  sleep "${wait:-5}"
  for d in "${displays[@]}"; do snap "$d" "shots/$short${d#--display=}_$shot.png"; done
  [ -n "$folds" ] && displays=("${displays[1]}" "${displays[0]}")        # the next one begins where this one ended: every other start is on the folded phone, which is then opened
  kill $follower 2>/dev/null; wait $follower 2>/dev/null
  read -r now top <<< "$(memory "$pid")"; busy=$(ps -o %cpu= -p "$pid"); line="$shot: memory $now MB"
  [ "${top:-0}" -gt 0 ] || top=$(awk '$2 > m { m = $2 } END { print m + 0 }' "shots/$short$shot.mem")
  echo "$line, highest $top MB, processor $busy %, after $SECONDS s; $(awk '{ printf "%s s %s, ", $1, $2 }' "shots/$short$shot.mem")"
  # After a whole evening the title stands alone. Whatever else is still alive is held by somebody, stays for ever and piles up with every match.
  if [ "$shot" = evening ]; then
    left=$(limit 60 heap "$pid" 2>/dev/null | awk '$4 ~ /^(MatchScreen|ResultScreen|RoomScreen|TitleScreen|Table|World|SKSpriteNode|SKTextureAtlas)$/ { printf "%s %s, ", $1, $4 }'); echo "  still alive: $left"
    case $left in *Match*|*Result*|*Room*|*Table*|*World*) heavy+="evening: never freed: $left"$'\n';; esac
  fi
  # Which groups of pictures were loaded, with the milliseconds since the start; LATE = asked for in the middle of the game although no list names them.
  echo "  loaded: $(grep -a '^LOAD' "$said" 2>/dev/null | cut -d' ' -f2- | tr '\r\n' '  ')"; grep -a '^LATE' "$said" 2>/dev/null | sed 's/^/  /'
  # Where the upper row begins below the window buttons of an iPad, as the system said it when the window had come to rest; and whether the picture is held during a match.
  grep -a '^ROW the system' "$said" 2>/dev/null | head -3 | sed 's/^/  /'; row=$(grep -a '^ROW.*begins at' "$said" 2>/dev/null | tail -1 | tr -d '\r'); [ "$short" = ipad ] && { echo "  ${row:-ROW never told}"; echo "$shot: $(echo "$row" | sed -E 's/.*(begins at [0-9.]+).*/\1/')" >> "shots/rows$1.txt"; }
  grep -a '^HOLD' "$said" 2>/dev/null | uniq | head -4 | sed 's/^/  /'
  [ "${now:-0}" -gt "${most:-9999}" ] && heavy+="$line, allowed are $most"$'\n'
  [ "$top" -gt "$PEAK" ] && heavy+="$shot: highest $top MB, allowed are $PEAK"$'\n'
done
}
look "" < .github/screens.txt
[ "$short" = ipad ] && limit 120 xcrun simctl install "$id" "$app" && look up < <(grep -E '^(title|roster|room|match|result)[|]' .github/screens.txt)
# The upper row stands at the same height after every start.
for f in shots/rows*.txt; do [ -s "$f" ] && [ "$(sed 's/.*: //' "$f" | sort -u | wc -l)" -ne 1 ] && heavy+="the upper row is not at the same height after every start: $(tr '\n' ',' < "$f")"$'\n'; done
xcrun simctl terminate "$id" $bundle >/dev/null 2>&1; sleep 2                                  # the icon and the name below it on the home screen
for d in "${displays[@]}"; do snap "$d" "shots/$short${d#--display=}_home.png"; done
crash=$(find ~/Library/Logs/DiagnosticReports -name "CuvenHamburger*" -newer .github/screens.txt 2>/dev/null | head -1)
[ -n "$crash" ] && { cp "$crash" shots/; echo "CRASHED: $crash"; head -c 3000 "$crash"; }
ls -la shots; [ -z "$heavy" ] || printf 'NOT AS IT SHOULD BE\n%s' "$heavy"
[ "$(ls shots/*.png | wc -l)" -ge 1 ] && [ -z "$crash" ] && [ -z "$heavy" ]
