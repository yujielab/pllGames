#!/bin/bash
# Builds the browser preview. Give a name to get a build folder of your own when several people build at once: build.sh kitchen
# Without optimising: about 40 seconds of one processor. For films that judge the smoothness and for the published preview use CONFIG=release build.sh (three times as long).
# Both put the result into the same place: .build[-name]/out/Products/Release-webassembly-wasm32/PreviewHost.wasm
cd "$(dirname "$0")"; export PATH=/opt/swift/usr/bin:$PATH
dir=.build${1:+-$1}; config=${CONFIG:-quick}
# At most three builds at a time on one computer, first come first served: with ten people on four cores everybody has the result sooner that way.
lock=${BUILD_LOCK:-/tmp/cuven-$config}; exec 8>"$lock.queue"; flock 8
while :; do for i in $(seq "${BUILDS:-3}"); do exec 9>"$lock.$i"; flock -n 9 && break 2; done; sleep 0.2; done; exec 8>&-
[ $config = quick ] && options=(-Xswiftc -Onone -Xswiftc -DDEBUG) || options=(-Xswiftc -Osize)
out=$(nice -n -10 swift build --swift-sdk "$(swift sdk list | grep wasm | grep -v embedded | head -1)" --scratch-path "$dir" -c release "${options[@]}" 2>&1 9>&-); code=$?
echo "$out" | sed 's/\x1b\[[0-9;]*m//g; s/\x1b\]8;;[^\\]*\\//g' | grep -E "error:|warning:" | grep -v "^ *|\|^error: SwiftCompile\|^error: Build\|-rdynamic" | sort -u | head -${LINES_MAX:-40}
[ $code = 0 ] && echo "ok: SCRATCH=$dir ($config)" || echo "FAILED"
exit $code
