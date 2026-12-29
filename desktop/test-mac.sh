#!/usr/bin/env bash
# Disposable hosted runners only. Never replace an existing application.
set -euo pipefail
test "${GITHUB_ACTIONS:-}" = true
target=${1:?missing arch}
test "$target" = arm64
test "$(uname -m)" = arm64
test "$(id -u)" != 0
bundle=/Applications/观络.app
exe="$bundle/Contents/MacOS/观络"
test ! -e "$bundle"
installers=( release/darwin-"$target"/*.pkg )
test "${#installers[@]}" -eq 1
tested_hash=$(shasum -a 256 "${installers[0]}" | cut -d ' ' -f 1)
for stage in before after; do
 sudo installer -pkg "${installers[0]}" -target /
 test "$tested_hash" = "$(shasum -a 256 "${installers[0]}" | cut -d ' ' -f 1)"
 # Check as the signed-in runner, before starting any part of the app.
 test -x "$bundle" && test -x "$bundle/Contents" || { echo 'App directory is not accessible'; exit 1; }
 test -x "$exe" && test -r "$bundle/Contents/Info.plist" && test -r "$bundle/Contents/Resources/app.asar" || { echo 'App resources are not readable'; exit 1; }
 codesign --verify --deep --strict "$bundle"
 node desktop/test-installed.mjs "$bundle/Contents" "$target"
 "$exe" --smoke-test
 node desktop/test-profile.mjs "$exe" "$stage"
done
if lsof -nP -iTCP:4187 -sTCP:LISTEN; then exit 1; fi
printf '%s\n' "$tested_hash" > "release/darwin-$target/tested.sha256"
