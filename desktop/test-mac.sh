#!/usr/bin/env bash
# Disposable hosted runners only. Never replace an existing application.
set -euo pipefail
test "${GITHUB_ACTIONS:-}" = true
target=${1:?missing arch}
test "$target" = arm64
test "$(uname -m)" = arm64
bundle=/Applications/观络.app
exe="$bundle/Contents/MacOS/观络"
test ! -e "$bundle"
installers=( release/darwin-"$target"/*.pkg )
test "${#installers[@]}" -eq 1
for stage in before after; do
 sudo installer -pkg "${installers[0]}" -target /
 codesign --verify --deep --strict "$bundle"
 node desktop/test-installed.mjs "$bundle/Contents" "$target"
 "$exe" --smoke-test
 node desktop/test-profile.mjs "$exe" "$stage"
done
if lsof -nP -iTCP:4187 -sTCP:LISTEN; then exit 1; fi
