#!/usr/bin/env bash
# Run only on blank GitHub-hosted VMs. Keep the application defaults intact.
set -euo pipefail
test "${GITHUB_ACTIONS:-}" = true
bundle=/Applications/观络.app
exe="$bundle/Contents/MacOS/观络"
test ! -e "$bundle"
installers=( release/darwin-*/*.pkg )
test "${#installers[@]}" -eq 1
for stage in before after; do
 sudo installer -pkg "${installers[0]}" -target /
 codesign --verify --deep --strict "$bundle"
 if [[ "$(uname -m)" == x86_64 ]]; then
   # Intel VMs expose no Metal device. Ask ANGLE for the system GL renderer.
   export GUANLUO_TEST_GL=gl
   "$exe" --smoke-test --use-gl=angle --use-angle=gl --ignore-gpu-blocklist
 else
   "$exe" --smoke-test
 fi
 node desktop/test-profile.mjs "$exe" "$stage"
done
if lsof -nP -iTCP:4187 -sTCP:LISTEN; then exit 1; fi
