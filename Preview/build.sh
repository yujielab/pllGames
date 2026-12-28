#!/bin/bash
# Builds the browser preview. Give a name to get a build folder of your own when several people build at once: build.sh kitchen
cd "$(dirname "$0")"; export PATH=/opt/swift/usr/bin:$PATH
dir=.build${1:+-$1}
out=$(swift build --swift-sdk "$(swift sdk list | grep wasm | grep -v embedded | head -1)" --scratch-path "$dir" -c "${CONFIG:-release}" ${CONFIG:+} -Xswiftc -Osize 2>&1); code=$?
echo "$out" | grep -E "error:|warning:" | sed 's/\x1b\[[0-9;]*m//g; s/\x1b\]8;;[^\\]*\\//g' | grep -v "^ *|\|^error: SwiftCompile\|^error: Build" | sort -u | head -${LINES_MAX:-40}
[ $code = 0 ] && echo "ok: SCRATCH=$dir" || echo "FAILED"
exit $code
