#!/usr/bin/env bash
# Disposable hosted runners only. Never replace an existing application.
set -euo pipefail
test "${GITHUB_ACTIONS:-}" = true
target=${1:?missing arch}
case "$target" in arm64|x64) ;; *) exit 1 ;; esac
bundle=/Applications/观络.app
exe="$bundle/Contents/MacOS/观络"
test ! -e "$bundle"
installers=( release/darwin-"$target"/*.pkg )
test "${#installers[@]}" -eq 1
for stage in before after; do
 sudo installer -pkg "${installers[0]}" -target /
 codesign --verify --deep --strict "$bundle"
 node desktop/test-installed.mjs "$bundle/Contents" "$target"
 # Hosted Intel VMs lack Metal. A required downstream job installs the
 # identical x64 PKG under Rosetta on an Apple Silicon VM for WebGL tests.
 if [[ "$(uname -m)" == arm64 ]]; then
   "$exe" --smoke-test
   node desktop/test-profile.mjs "$exe" "$stage"
 fi
done
if lsof -nP -iTCP:4187 -sTCP:LISTEN; then exit 1; fi
