#!/bin/bash
# Questions that only a Mac can answer. lab.sh flow | flow17e | flowpad | click | film | friends | smooth | release | run | pack | sound | facts | fold | loads | astc | textures; everything worth keeping goes into the folder lab.
set -uo pipefail
mkdir -p lab
bundle=com.cuven.hamburger.dev
limit() { perl -e 'alarm shift; exec @ARGV' "$@"; }
find_device() { xcrun simctl list devices available | grep -F "    $1 (" | tail -1 | grep -oE '[0-9A-F-]{36}' | head -1; }

# The app and its tests, built once for all questions that only use them: lab.yml hands app.tar on. On a Mac of your own every question builds them itself.
build() {
  xcodebuild build-for-testing -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -destination 'generic/platform=iOS Simulator' -derivedDataPath build ONLY_ACTIVE_ARCH=YES ARCHS=arm64 SWIFT_OPTIMIZATION_LEVEL=-O CODE_SIGN_IDENTITY=- CODE_SIGN_STYLE=Manual DEVELOPMENT_TEAM= 2>&1 | grep -E "error|warning: .*(AppUITests|App)/" | sort -u | head -40
  (cd build/Build/Products && tar -cf ../../../app.tar *.xctestrun */*.app) && ls -la app.tar || { echo "the app was not built"; exit 1; }
}
app=build/Build/Products/Debug-iphonesimulator/CuvenHamburger.app
devices() { case $1 in flowpad|turnpad) echo "iPad Air 11-inch (M4)";; flow|film|click) echo "iPhone Duo";; friends) printf 'iPad Air 11-inch (M4)\niPhone 17e\n';; *) echo "iPhone 17e";; esac; }
# Turns the simulators of a question on; they start while the app is being fetched.
boot() { devices "$2" | while read -r d; do limit 100 xcrun simctl boot "$(find_device "$d")" </dev/null; done; }
prepare() {                                                              # question: its simulators are awake and have the app
  devices "$1" | while read -r d; do id=$(find_device "$d"); limit 100 xcrun simctl boot "$id" >/dev/null 2>&1 </dev/null; done
  [ -s app.tar ] || build; mkdir -p build/Build/Products; tar -C build/Build/Products -xf app.tar || { echo "the app came broken, start this question again"; exit 1; }
  devices "$1" | while read -r d; do id=$(find_device "$d"); limit 500 xcrun simctl bootstatus "$id" >/dev/null 2>&1 </dev/null; echo "$d is awake after $SECONDS s"; limit 180 xcrun simctl install "$id" $app </dev/null || echo "$d does not take the app"; done
  echo "ready after $SECONDS s, $(sysctl -n machdep.cpu.brand_string hw.ncpu | tr '\n' ' ')cores"
}
# Memory of the game in MB, "now highest", as in simulator.sh; every 3 seconds one line, for a question that asks nothing about frame times.
memory() {
  footprint "$1" 2>/dev/null | perl -ne 'sub mb { $_[0] * ({ KB => 1 / 1024, MB => 1, GB => 1024 }->{$_[1]} // 1 / 1048576) }
    $now = mb($1, $2) if !defined $now && /Footprint: ([\d.]+) (\w+)/; $top = mb($1, $2) if /phys_footprint_peak: ([\d.]+) (\w+)/; END { printf "%.0f %.0f\n", $now // 0, $top // 0 }'
}
weigh() { while sleep 3; do local p; echo "$(date +%H:%M:%S) $(sysctl -n vm.swapusage vm.loadavg | tr '\n' ' ')" >> lab/mac.txt; p=$(pgrep -f 'CuvenHamburger.app/CuvenHamburger' | head -1); [ -n "$p" ] && echo "$(date +%H:%M:%S) $p $(memory "$p")"; done; }
# When the whole Mac stood still: its clock, looked at every three seconds by `weigh`, has jumped. Next to it how much memory it had to put away on its disk, and how many programs wanted its three cores.
stood() {
  awk '{ split($1, t, ":"); s = t[1] * 3600 + t[2] * 60 + t[3]; if (p && s - p > 12) { n++; if (n < 15) printf "%s for %d s, ", q, s - p }; p = s; q = $1
    for (i = 2; i < NF; i++) { if ($i == "used") { u = $(i + 2) + 0; if (u > swap) swap = u }; if ($i == "{") { l = $(i + 1) + 0; if (l > load) load = l } } }
    END { printf "THE MAC stood still %d times; at most %d MB on its disk instead of in its memory, at most %.0f programs waiting for its cores\n", n, swap, load }' lab/mac.txt
}
crashes() { find ~/Library/Logs/DiagnosticReports -name "CuvenHamburger*" -newer .github/lab.sh -exec cp {} lab/ \; 2>/dev/null; ls lab | grep -i "ips$" | sed 's/^/CRASH /'; }

# The real app with a real finger: AppUITests on one simulator. The list of what was done, the picture of every step and what the game printed lie in lab.
flow() { fingers flow duo zh 1; }
flow17e() { fingers flow17e iphone en 0; }
flowpad() { fingers flowpad pad zh 0; }                                  # the real app on an iPad, which is also turned in the middle of a match
turnphone() { fingers turnphone iphone zh 0 FlowTests/test6Turn; }       # only the turning, on the title and in the middle of a match, with a film of it
turnpad() { fingers turnpad pad zh 0 FlowTests/test6Turn; }
fingers() {                                                              # question, short name, language, 1 = the match is played to its end, the tests
  id=$(find_device "$(devices "$1")")                                    # the iPhone Duo starts closed and stays so: no finger of the test tool ever reaches its inner display (that is what `click` is for)
  prepare "$1"; run=$(ls build/Build/Products/*.xctestrun 2>/dev/null | head -1); [ -n "$run" ] || { echo "the tests were not built"; exit 1; }
  weigh > "lab/$2-memory.txt" 2>/dev/null & eyes=$!
  case $1 in turn*) (limit 900 xcrun simctl io "$id" recordVideo --codec=h264 --force "lab/$2.mov" > "lab/$2-film.txt" 2>&1) & ;; esac
  TEST_RUNNER_LAB="$PWD/lab" TEST_RUNNER_DEVICE=$2 TEST_RUNNER_SPEAK=$3 TEST_RUNNER_WHOLE=$4 limit $((1830 - SECONDS)) xcodebuild test-without-building -xctestrun "$run" -destination "id=$id" -resultBundlePath fingers.xcresult -only-testing:"AppUITests/${5:-FlowTests}" \
    -parallel-testing-enabled NO -test-timeouts-enabled YES -default-test-execution-time-allowance 900 -maximum-test-execution-time-allowance 900 > lab/xcodebuild.txt 2>&1
  echo "xcodebuild says $?, after $SECONDS s"; kill $eyes 2>/dev/null; stood; case $1 in turn*) pkill -INT -f recordVideo; sleep 6; ls -la lab/*.mov;; esac
  echo "memory of every start, MB: $(awk '$2 != p { if (p) printf "(highest %d)  ", top; p = $2 } { printf "%s ", $3; top = $4 } END { printf "(highest %d)", top }' "lab/$2-memory.txt" | cut -c1-1800)"
  grep -hE "STEP|FAILED|started|closes|displays|on top|back in the game|LOST|ASTRAY|   (try|away|the (home button|settings|order|Mac|device)|a fresh match)" "lab/$2-steps.txt" | cut -c1-240; echo "fingers that came down: $(grep -ac "^TOUCH" "lab/$2-game.txt")"; grep -aE "^TOUCH" "lab/$2-game.txt" | head -4; grep -aE "^(PHASE|STILL)" "lab/$2-game.txt" | cut -c1-160 | tail -40
  grep -aE "^(ROW|FACING)" "lab/$2-game.txt" | uniq | cut -c1-170 | head -150               # where the upper row begins on an iPad; which way the picture lies, and which way the device
  grep -hE "^Test Case.*(passed|failed)|error: -|crashed" lab/xcodebuild.txt | cut -c1-260 | sort -u | tail -40
  crashes; [ -s "lab/$2-steps.txt" ] || tail -60 lab/xcodebuild.txt
  ! grep -q FAILED "lab/$2-steps.txt" && grep -q "TEST.* SUCCEEDED" lab/xcodebuild.txt || exit 1
}
# The same finger on the inner display of the folding phone: the test tool does not reach it, so the mouse of the Mac presses into the window of the Simulator (.github/click.swift).
click() {
  prepare click; id=$(find_device "iPhone Duo"); .github/hinge.sh build; xcrun swiftc -O -swift-version 5 .github/click.swift -o build-click 2>&1 | grep -E "error" ; [ -x build-click ] || exit 1
  .github/hinge.sh "$id" 0; hub=$(ls -d "${DEVELOPER_DIR%/Developer}"/Applications/Device*Hub.app "$DEVELOPER_DIR"/Applications/Simulator.app 2>/dev/null | head -1); echo "the phone is shown by ${hub:-nobody}"
  open -a "${hub:-DeviceHub}" --args -CurrentDeviceUDID "$id"; sleep 15; open "devices://device/open?id=$id"; sleep 10
  limit 60 xcrun simctl launch --terminate-running-process --stdout="$PWD/lab/click-game.txt" "$id" $bundle -AppleLanguages "(zh-Hans)" -net -probe "$PWD/lab/click-glass.json" -debug played; sleep 12
  (for n in 01 02 03 04 05 06 07 08 09 10 11 12; do limit 20 screencapture -x -t jpg "lab/click-desk-$n.jpg" 2>&1 | head -2; sleep 6; done) & eyes=$!
  limit 200 ./build-click "$PWD/lab/click-glass.json"; said=$?; echo "the mouse says $said after $SECONDS s"
  limit 40 xcrun simctl io "$id" screenshot --display=3 lab/click-inner.png >/dev/null 2>&1; kill $eyes 2>/dev/null; grep -a "^TOUCH" lab/click-game.txt | cut -c1-160 | head -20; crashes; [ $said = 0 ] || exit 1
}
# A whole practice match on the inner display of the iPhone Duo, from the start of the app to the result, cooked by the player inside the game (AutoPlayer). In the middle the phone is closed and opened again.
film() {
  id=$(find_device "iPhone Duo"); said=$PWD/lab/film-game.txt; .github/hinge.sh build; xcrun swiftc -O -swift-version 5 .github/film.swift -o build-film 2>&1 | grep error; prepare film
  .github/hinge.sh "$id" 180; sleep 3
  record() { (limit 420 xcrun simctl io "$id" recordVideo --display=$1 --codec=h264 --force "lab/$2.mov" > "lab/$2.txt" 2>&1) & for _ in $(seq 40); do grep -q "Recording started" "lab/$2.txt" 2>/dev/null && break; sleep 0.25; done; echo "$2: $(head -1 "lab/$2.txt"), $(stamp)"; }
  stamp() { perl -MTime::HiRes=time -e 'printf "%.1f", time'; }
  until_said() { for _ in $(seq $(($2 * 2))); do grep -q "$1" "$said" 2>/dev/null && return 0; sleep 0.5; done; echo "never heard: $1"; return 1; }
  record 3 film
  limit 60 xcrun simctl launch --stdout="$said" "$id" $bundle -AppleLanguages "(zh-Hans)" -fresh -frames -goon -debug "played;wait 8;practice;wait 3;practise normal;wait 4;bot .8 3"
  until_said "SCENE cooking" 60; sleep 45
  echo "closes $(stamp)"; .github/hinge.sh "$id" 0; sleep 6; limit 40 xcrun simctl io "$id" screenshot --display=1 lab/film-closed.png >/dev/null 2>&1
  echo "opens $(stamp)"; .github/hinge.sh "$id" 180; sleep 3; limit 40 xcrun simctl io "$id" screenshot --display=3 lab/film-opened.png >/dev/null 2>&1
  until_said "SCENE ResultScreen" 200; sleep 12; pkill -INT -f "recordVideo --display=3"; sleep 6
  grep -aE "^(WATCH|SCENE|HITCH|LATE|BREAK)" "$said" | tr -d '\r'; echo "the last line of every part:"; awk '/^SCENE/ { if (l) print l; l = "" } /^FRAMES/ { l = $0 } END { print l }' "$said"
  limit 200 ./build-film lab/film.mov lab 1.5
  ls -la lab | grep -i film; echo "done after $SECONDS s"
  crashes; grep -q "SCENE ResultScreen" "$said" || exit 1
}
# Two apps meet over the real server: an iPad opens a room, an iPhone comes with the six digits, both play, the iPhone goes home for six seconds, the iPad gives up, both are back in the room, the iPhone leaves.
# Then the iPad looks for a server that does not exist, and for one that does not answer. The apps write down with the time whatever happens in their room (App/Watch.swift, -net) and do what is written into their files (-orders).
friends() {
  prepare friends; pad=$(find_device "iPad Air 11-inch (M4)"); phone=$(find_device "iPhone 17e"); wrong=0
  tell() { echo "$2" >> "lab/$1-orders.txt"; }
  mark() { for w in pad phone; do eval "seen_$w=$(($(wc -l < lab/$w.txt)))"; done; }
  hear() {                                                               # who, a pattern, seconds: a line that he has written since the last mark
    local n="seen_$1"; for _ in $(seq $(($3 * 5))); do tail -n +$((${!n} + 1)) "lab/$1.txt" | grep -aqE "$2" && return 0; sleep 0.2; done
    echo "NEVER HEARD from the $1 in $3 s: $2"; wrong=1; return 1
  }
  shot() { (limit 60 xcrun simctl io "${!1}" screenshot "lab/$2-$1.png" >/dev/null 2>&1) & }           # made small at the end: now the Mac has better things to do
  both() { shot pad "$1"; shot phone "$1"; wait; }
  for w in pad phone; do : > lab/$w-orders.txt; : > lab/$w.txt; done; mark
  game() { pgrep -f "${!1}/.*CuvenHamburger.app/CuvenHamburger" | head -1; }   # its process on this simulator
  # One after the other. Nobody trusts the tool that starts the game: it may hang for minutes although the game has long begun. The game itself says when it stands on its title.
  begin() {                                                              # who, language
    local n
    for n in 1 2 3; do
      if [ $n = 3 ]; then echo "the $1 is switched off and on again"; limit 120 xcrun simctl shutdown "${!1}"; limit 120 xcrun simctl boot "${!1}"; limit 400 xcrun simctl bootstatus "${!1}" >/dev/null 2>&1; sleep 10; fi
      : > "lab/$1.txt"; mark
      limit 180 xcrun simctl launch --terminate-running-process --stdout="$PWD/lab/$1.txt" "${!1}" $bundle -AppleLanguages "($2)" -fresh -net -frames -orders "$PWD/lab/$1-orders.txt" -debug played >/dev/null 2>&1 </dev/null & disown
      if hear "$1" "^SCENE TitleScreen" 180 >/dev/null; then echo "the $1 stands on its title after $SECONDS s, at try $n"; return 0; fi
      echo "try $n, $SECONDS s: the $1 does not say that it stands on its title. Its process: $(game "$1" | grep . || echo none). Its last words: $(tail -1 "lab/$1.txt" | cut -c1-120)"
    done
    echo "NO MATCH OVER THE LINE: the $1 does not start the game in three tries"; exit 1
  }
  begin phone en; p=$(game phone); [ -n "$p" ] && kill -STOP "$p"        # it holds its breath while the iPad begins: both at once are too much for this Mac
  begin pad zh-Hans; [ -n "$p" ] && { kill -CONT "$p"; sleep 3; kill -0 "$p" 2>/dev/null || begin phone en; }
  wrong=0; sleep 5; grep -ahE "^SERVER" lab/pad.txt lab/phone.txt

  mark; tell pad open; hear pad "^ROOM .* online [1-9][0-9]{5}" 60; code=$(grep -aoE "online [1-9][0-9]{5}" lab/pad.txt | tail -1 | cut -d' ' -f2); sleep 2
  tell phone "code $code"; for w in phone pad; do hear $w "^ROOM .* here[^/ ]*/here" 60; done; sleep 3
  tell pad ready; sleep 4; hear phone "^ROOM .* play " 1 || tell phone ready
  # No picture while they play: with two games on one Mac it takes up to a minute, and by then the match is over
  for w in pad phone; do hear $w "^SCENE cooking" 60; done; tell phone "bot .7 3"; tell pad "bot .7 4"; sleep 15
  mark; tell phone home; hear phone "^PHASE .* asleep" 20; hear pad "^ROOM .*(away|elsewhere)" 20; sleep 2
  limit 180 xcrun simctl launch "$phone" $bundle >/dev/null 2>&1 </dev/null & disown
  hear phone "^PHASE .* awake" 90; hear pad "^ROOM .* online .* play .* here[^/ ]*/here" 20; mark; for w in phone pad; do hear $w "^TIDE" 20; done; sleep 8
  echo "THE PHONE GOES HOME AND COMES BACK"; awk '/^PHASE .* asleep/ { a = $2 } /^PHASE .* awake/ && a { printf "away for %.1f s (after 25 s the match is called off, that is a rule of the game)\n", ($2 - a) / 1000; a = 0 }' lab/phone.txt
  mark; tell pad quit; for w in pad phone; do hear $w "^ROOM .* result " 30; done; for w in pad phone; do hear $w "^SCENE ResultScreen" 40; done; sleep 4; both 1-given-up
  mark; tell pad to-room; tell phone to-room; for w in pad phone; do hear $w "^SCENE RoomScreen" 40; done; sleep 4; both 2-room-again
  mark; tell phone leave; hear pad "^ROOM .* (here[^/ ]*/empty|empty/here)" 40; hear phone "^SCENE TitleScreen" 40; sleep 3; shot pad 3-alone; wait; tell pad leave; sleep 3

  for s in nowhere.invalid 10.255.255.1; do
    mark; tell pad "server https://$s"; tell pad open; hear pad "^ROOM .* closed" 60; sleep 3; tell pad spoken; shot pad "no-server-$s"; wait; tell pad leave; sleep 3
  done
  wait; for f in lab/*-p*.png; do sips -Z 1300 -s format jpeg -s formatOptions 80 "$f" --out "${f%.png}.jpg" >/dev/null 2>&1 && rm "$f"; done
  echo "WHAT BOTH SAW (seconds)"
  for w in pad phone; do grep -aE "^(ORDER|ROOM) " lab/$w.txt | sed "s/^/$w /"; done | sort -s -n -k3 | awk 'NR == 1 { t = $3 } { s = ($3 - t) / 1000; w = $1; k = $2; $1 = $2 = $3 = ""; printf "%8.2f %-6s%-6s%s\n", s, w, k, $0 }' | cut -c1-220 | tee lab/friends-times.txt
  echo "THE TIDE AT THE SAME SECOND OF THE ROOM"                         # TIDE epoch, room time in ms, "tide", tide, "serves", a/b, "trip", ms
  awk '$1 != "TIDE" { next } { s = int($3 / 1000) } FNR == NR { t[s] = $5; v[s] = $7; o[s] = $2 - $3; r[s] = $9; next } s in t { n++; d = $2 - $3 - o[s]; a = d < 0 ? -d : d; sum += a; if (a > max) max = a; same = t[s] == $5 && v[s] == $7; if (!same) odd++
    if (!same || n % 5 == 1) printf "%s: iPad tide %s serves %s trip %s ms, iPhone tide %s serves %s trip %s ms, clocks apart %d ms%s\n", s, t[s], v[s], r[s], $5, $7, $9, d, (same ? "" : "  DIFFERENT") }
    END { printf "%d seconds seen by both, %d different, clocks apart %.0f ms on average, %d at most\n", n, odd, (n ? sum / n : -1), max }' lab/pad.txt lab/phone.txt | tee lab/friends-tide.txt
  read -r n _ < <(tail -1 lab/friends-tide.txt); odd=$(grep -c DIFFERENT lab/friends-tide.txt)         # a burger that is served between two looks may be one second apart
  [ "${n:-0}" -ge 20 ] && [ "$odd" -le 2 ] || { echo "NO MATCH OVER THE LINE: $n seconds seen by both, $odd of them different"; wrong=1; }
  echo "NO SERVER"; grep -aE "^SAYS" lab/pad.txt | tail -30 | cut -c1-200
  for w in pad phone; do grep -aE "^(LATE|HITCH)" lab/$w.txt | sed "s/^/$w /" | head -20; done; crashes; echo "done after $SECONDS s"
  grep -aq "^LATE" lab/pad.txt lab/phone.txt && wrong=1; [ $wrong = 0 ] || exit 1
}
# Does the picture stand still while the pictures of the next screen are loaded? From the title into a match and back; -frames writes down every late picture. (It did, 1.5 s here, as long as the main thread opened the atlases.)
smooth() {
  prepare smooth; id=$(find_device "iPhone 17e"); worst=0
  for n in 1 2 3; do
    f=$PWD/lab/smooth-$n.txt; limit 60 xcrun simctl launch --terminate-running-process --stdout="$f" "$id" $bundle -AppleLanguages "(zh-Hans)" -frames -debug "played;wait 6;practise normal;wait 8;leave" >/dev/null; sleep 25
    echo "== $n: late pictures (ms) in every part"
    awk '/^SCENE wave comes/ { on = 1 } on && /^(SCENE|HITCH|LATE)/' "$f" | tr -d '\r' | sed -E 's/^SCENE (.*) at (.*)$/\n  \2 \1:/; s/^HITCH ([0-9]+) ms.*$/ \1/' | tr '\n' '~' | sed 's/~~/\n/g; s/~//g' | cut -c1-200; echo
    m=$(awk '/^HITCH.*wave comes/ && $2 > m { m = $2 } END { print m + 0 }' "$f"); [ "$m" -gt "$worst" ] && worst=$m
  done
  crashes; echo "longest stop while the wave comes: $worst ms; done after $SECONDS s"; [ "$worst" -lt 200 ] || exit 1
}
# What goes to the App Store: the finished game for a real device, and the same game on a simulator in a start without any arguments. Whom does it talk to?
release() {
  id=$(find_device "iPhone 17e"); bundle=com.cuven.hamburger          # only the finished game carries the name that belongs to the App Store
  make() { xcodebuild build -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -configuration Release -destination "generic/platform=$1" -derivedDataPath build CODE_SIGNING_ALLOWED=NO ${2:-} 2>&1 | grep -E "error|warning: " | sort -u | head -30; echo "$1: built after $SECONDS s"; }
  make "iOS Simulator" "ARCHS=arm64"; b=build/Build/Products/Release-iphonesimulator/CuvenHamburger.app; [ -s $b/CuvenHamburger ] || { echo "no Release for the simulator"; exit 1; }
  boot x release; limit 420 xcrun simctl bootstatus "$id" >/dev/null 2>&1; echo "awake after $SECONDS s"; limit 400 xcrun simctl install "$id" $b || exit 1       # on a slow day two minutes were not enough
  limit 200 xcrun simctl launch "$id" $bundle; sleep 15; limit 40 xcrun simctl io "$id" screenshot lab/release.png >/dev/null 2>&1; sips -r 270 -Z 1300 lab/release.png >/dev/null
  limit 30 xcrun simctl terminate "$id" $bundle; echo "what the game has written down after its first start (hello = the server has answered; long secrets are covered):"
  plutil -p "$(limit 30 xcrun simctl get_app_container "$id" $bundle data)/Library/Preferences/$bundle.plist" | sed -E 's/[A-Za-z0-9_-]{20,}/.../g' | cut -c1-200 | tee lab/release-defaults.txt | head -30
  make iOS; a=build/Build/Products/Release-iphoneos/CuvenHamburger.app; [ -s $a/CuvenHamburger ] || { echo "no Release for a device"; exit 1; }
  echo "host $(plutil -extract CuvenHost raw $a/Info.plist), version $(plutil -extract CFBundleShortVersionString raw $a/Info.plist), system $(plutil -extract MinimumOSVersion raw $a/Info.plist), $(lipo -archs $a/CuvenHamburger), privacy file $([ -f $a/PrivacyInfo.xcprivacy ] && echo there || echo MISSING), test code: $(nm $a/CuvenHamburger 2>/dev/null | grep -c 'CuvenHamburger5Watch') names"
  ditto -c -k --keepParent $a build/game.zip; du -sm $a build/game.zip; du -sm $a/* | sort -rn | head -8
  crashes; echo "done after $SECONDS s"
}
# What the button "Run" of Xcode puts on somebody's own phone: the same finished game, but without the rights that only a paid account can sign. No configuration is named here, just as in Xcode,
# and the newest Xcode of this Mac is taken, because that is the one the App Store gives to people.
run() {
  built=no
  for x in $(ls -d /Applications/Xcode_27*.app | grep -viE "beta|candidate" | sort -rV); do
    export DEVELOPER_DIR=$x/Contents/Developer; echo "$x, $(xcodebuild -version | tr '\n' ' ')"
    if xcodebuild build -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -destination generic/platform=iOS -derivedDataPath build CODE_SIGNING_ALLOWED=NO > lab/run.txt 2>&1; then built=yes; break; fi
    grep -m1 "is not installed" lab/run.txt | cut -c1-240 || break            # an Xcode without its part for iOS: the next older one
  done
  [ $built = yes ] || { grep -E "error:|FAILED" lab/run.txt | sort -u | head -30; exit 1; }
  m=build/Build/Products/MyPhone-iphoneos/CuvenHamburger.app; [ -s $m/CuvenHamburger ] || { echo "Run builds something else: $(ls build/Build/Products)"; exit 1; }
  fast=$(grep -oE -- "-module-name (CuvenCore|CuvenGame|CuvenHamburger) -O( |$)" lab/run.txt | sort -u | wc -l | tr -d ' '); slow=$(grep -c -- "-Onone" lab/run.txt); test=$(nm $m/CuvenHamburger 2>/dev/null | grep -c 'CuvenHamburger5Watch')
  rights=$(xcodebuild -showBuildSettings -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -configuration MyPhone 2>/dev/null | tee lab/run-settings.txt | grep -c "CODE_SIGN_ENTITLEMENTS = ."); name=$(plutil -extract CFBundleIdentifier raw $m/Info.plist)
  echo "Run: $fast of 3 modules with -O, compiled without optimization $slow times, test code $test names, rights that need a paid account $rights, called $name, program $(stat -f %z $m/CuvenHamburger) bytes, after $SECONDS s"
  grep -E "warning: " lab/run.txt | sort -u | head -20; tail -c 300000 lab/run.txt > lab/run-end.txt; rm lab/run.txt
  [ "$fast$slow$test$rights$name" = 3000com.cuven.hamburger.dev ] && [ -s lab/run-settings.txt ] || { echo "the game on somebody's own phone is not the finished one"; exit 1; }
}
# The first half of the way to TestFlight, the half that needs no account: does the game carry its rights into the export?
pack() {
  BUILD=1 .github/testflight.sh pack || exit 1; a=build/store.xcarchive/Products/Applications/CuvenHamburger.app
  codesign -dv --entitlements - $a 2>&1 | tee lab/pack.txt | grep -vE "^(Hashes|CDHash|Sealed|Page|Internal)" | head -30; codesign --verify --strict --verbose=1 $a 2>&1 | tail -3; plutil -p build/store.xcarchive/Info.plist | tee -a lab/pack.txt
  # Apple refuses a game that asks the system for one of these things without saying so in PrivacyInfo.xcprivacy
  nm -u $a/CuvenHamburger | awk '{ print $NF }' > lab/asks.txt; plutil -convert xml1 -o lab/says.txt $a/PrivacyInfo.xcprivacy; silent=""
  [ "$(wc -l < lab/asks.txt)" -gt 100 ] || { echo "nm has read nothing"; exit 1; }
  while read -r what calls; do
    found=$(grep -xE "$calls" lab/asks.txt | tr '\n' ' '); [ -z "$found" ] && continue
    if grep -q "Category$what<" lab/says.txt; then echo "$what, declared: $found"; else echo "$what, NOT DECLARED: $found"; silent=yes; fi
  done <<'LIST'
SystemBootTime _mach_(absolute|continuous)_time
FileTimestamp _[fl]?stat|_fstatat|_f?getattrlist(at|bulk)?|_NSFile(Creation|Modification)Date|_NSURL(Creation|ContentModification)DateKey
DiskSpace _f?statv?fs|_NSFileSystem(Free)?Size|_NSURLVolumeAvailable.*
UserDefaults _OBJC_CLASS_[$]_NSUserDefaults
LIST
  [ -z "$silent" ] || exit 1; echo "done after $SECONDS s"
}
# What SpriteKit really does (Game/Sources/CuvenGame/Facts.swift), as numbers and as a picture, and the screens of the game in Chinese
facts() {
  id=$(find_device "iPhone 17e"); (limit 400 xcrun simctl boot "$id"; limit 400 xcrun simctl bootstatus "$id") >/dev/null 2>&1 &
  xcodebuild build -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -configuration Debug -destination 'generic/platform=iOS Simulator' -derivedDataPath build ONLY_ACTIVE_ARCH=YES ARCHS=arm64 SWIFT_OPTIMIZATION_LEVEL=-O CODE_SIGNING_ALLOWED=NO || exit 1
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
  xcodebuild build -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -configuration Debug -destination 'generic/platform=iOS Simulator' -derivedDataPath build ONLY_ACTIVE_ARCH=YES ARCHS=arm64 SWIFT_OPTIMIZATION_LEVEL=-O CODE_SIGNING_ALLOWED=NO || exit 1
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
  xcodebuild build -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -configuration Debug -destination 'generic/platform=iOS Simulator' -derivedDataPath build ONLY_ACTIVE_ARCH=YES ARCHS=arm64 SWIFT_OPTIMIZATION_LEVEL=-O CODE_SIGNING_ALLOWED=NO || exit 1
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
  xcodebuild build -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -configuration Debug -destination 'generic/platform=iOS Simulator' -derivedDataPath build ONLY_ACTIVE_ARCH=YES ARCHS=arm64 SWIFT_OPTIMIZATION_LEVEL=-O CODE_SIGNING_ALLOWED=NO || exit 1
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
# The real SoundBox with the real sounds in a little app of its own (.github/sound.swift): does the picture ever wait, and is what leaves the engine what the score says?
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
  one() {
    xcrun --sdk iphonesimulator swiftc -parse-as-library $1 -module-name SoundTest -target arm64-apple-ios17.0-simulator -swift-version 6 -default-isolation MainActor -enable-upcoming-feature NonisolatedNonsendingByDefault \
      -o $app/SoundTest build/SoundBox.swift App/Mixer.swift .github/sound.swift 2>&1 | grep -E "error|warning" | sort -u | tee -a lab/sound-compiler.txt
    codesign -s - -f $app 2>&1 | tail -1
  }
  one -O; wait; echo "built after $SECONDS s"; limit 120 xcrun simctl install "$id" $app || exit 1
  (sleep 150; p=$(pgrep -f 'SoundTest.app/SoundTest' | head -1); [ -n "$p" ] && { sudo -n sample "$p" 2 -file lab/sound-stands.txt >/dev/null 2>&1; sudo -n chmod a+r lab/sound-stands.txt; echo "it stands still: lab/sound-stands.txt says where"; }) & w=$!
  limit 180 xcrun simctl launch --console-pty --terminate-running-process "$id" com.example.soundtest 2>&1 | tr -d '\r' | tee lab/sound-all.txt | grep SOUND
  kill $w 2>/dev/null
  find ~/Library/Logs/DiagnosticReports -name "SoundTest*" -newer .github/lab.sh -exec cp {} lab/ \; 2>/dev/null
  one -Onone; limit 120 xcrun simctl install "$id" $app && limit 60 xcrun simctl launch --console-pty --terminate-running-process "$id" com.example.soundtest load 2>&1 | tr -d '\r' | tee -a lab/sound-all.txt | grep SOUND
}
"$1" "$@"
exit 0
