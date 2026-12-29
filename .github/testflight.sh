#!/bin/bash
# The finished game on its way to TestFlight: testflight.sh ask | pack | send. ipa.yml calls one after the other; `pack` needs no account, so .github/lab.sh can try it.
# `ask` looks whether the four secrets of ipa.yml are there, before anybody waits for the game to be built; `send` uses them. BUILD = the number of the build.
set -uo pipefail
archive=build/store.xcarchive; app=$archive/Products/Applications/CuvenHamburger.app
stop() { echo "::error::$1"; exit 1; }
# Without this right a room link always opens the browser and never the game.
carries() { local r; r=$(codesign -d --entitlements - --xml "$1" 2>/dev/null); [[ $r == *"applinks:$(plutil -extract CuvenHost raw "$1/Info.plist")"* ]] || stop "The game has lost its right to open room links."; }

# Signing an archive means signing for development. That needs a registered iPhone, which a new account does not have, and it leaves one more certificate in the account every time.
# So the archive stays unsigned, and only the export signs, for the App Store. The export keeps no rights but those that the game already carries: here they go in, with a signature that belongs to nobody.
pack() {
  mkdir -p build; xcodebuild archive -quiet -project CuvenHamburger.xcodeproj -scheme CuvenHamburger -configuration Release -destination 'generic/platform=iOS' -archivePath $archive CODE_SIGNING_ALLOWED=NO "CURRENT_PROJECT_VERSION=${BUILD:-1}" || stop "The game was not built."
  sed "s/applinks:[^<]*/applinks:$(plutil -extract CuvenHost raw $app/Info.plist)/" App/CuvenHamburger.entitlements > build/rights.plist
  codesign --force --sign - --entitlements build/rights.plist $app || stop "The game does not take its rights."
  carries $app; echo "$(plutil -extract CFBundleIdentifier raw $app/Info.plist) $(plutil -extract CFBundleShortVersionString raw $app/Info.plist), build $(plutil -extract CFBundleVersion raw $app/Info.plist), carries its rights"
}

# export = a signed file, upload = signed and sent. The answer lies in build/<how>.plist.
export_as() {
  local p=build/$1.plist; plutil -create xml1 "$p"; plutil -insert method -string app-store-connect "$p"; plutil -insert destination -string "$1" "$p"
  plutil -insert signingStyle -string automatic "$p"; plutil -insert teamID -string "$APPLE_TEAM_ID" "$p"; plutil -insert manageAppVersionAndBuildNumber -bool false "$p"
  xcodebuild -exportArchive -archivePath $archive -exportOptionsPlist "$p" -exportPath "build/$1" -allowProvisioningUpdates -authenticationKeyPath "$key" -authenticationKeyID "$ASC_KEY_ID" -authenticationKeyIssuerID "$ASC_ISSUER_ID"
}
ask() {
  local n missing=""; for n in APPLE_TEAM_ID ASC_KEY_ID ASC_ISSUER_ID ASC_KEY_P8; do [ -n "${!n:-}" ] || missing="$missing $n"; done
  [ -z "$missing" ] || stop "没有送上 TestFlight。GitHub 的 Secrets 里缺这几项，或者名字写错了：$missing"
}
send() {
  local look; ask
  # altool looks for the key in this folder, xcodebuild is told the path; it does not stay on the machine
  key="$HOME/.appstoreconnect/private_keys/AuthKey_$ASC_KEY_ID.p8"; trap 'rm -f "$key"' EXIT; (umask 077; mkdir -p "${key%/*}"; printf '%s\n' "$ASC_KEY_P8" > "$key")
  export_as export || stop "没有签上名，原因在上面几行。常见的有：密钥的角色不是「管理」；包名还没有登记。对照 docs/release.md 的第 1 步和第 3 步。"
  look=$(mktemp -d); unzip -q build/export/*.ipa -d "$look"; carries "$look/Payload/CuvenHamburger.app"
  xcrun altool --upload-app -f build/export/*.ipa --platform ios --api-key "$ASC_KEY_ID" --api-issuer "$ASC_ISSUER_ID" 2>&1 | tee build/sent.txt
  # Only this line counts: altool has been seen to end with 0 after a refusal, and that of Xcode 27.2 prints an ERROR line even when everything has arrived
  if ! grep -q "UPLOAD SUCCEEDED" build/sent.txt; then
    echo "altool has not sent it, Xcode itself tries"
    export_as upload 2>&1 | tee -a build/sent.txt || {
      ! grep -qi "previously uploaded" build/sent.txt || stop "苹果那边已经有这个版本号了。先到 TestFlight 里看一眼；要送新的一版，就重新点 Run workflow，不要点 Re-run jobs。"
      stop "签好了，但没有送上去，原因在上面几行。常见的有：App Store Connect 里还没有新建这个 App；有新的协议等着同意。"
    }
  fi
  echo "::notice::已经送到苹果那边。处理好以后苹果会发邮件，一般几分钟到半小时。"
  grep -q "\"TEAM_ID\": *\"$APPLE_TEAM_ID\"" Server/wrangler.jsonc || echo "::warning::Server/wrangler.jsonc 里的 TEAM_ID 还不是这个团队：点房间链接会先打开网页，再点一下才进游戏。"
}
case ${1:-} in ask|pack|send) "$1";; *) echo "testflight.sh ask | pack | send"; exit 2;; esac
