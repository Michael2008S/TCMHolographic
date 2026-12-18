#!/usr/bin/env bash
# Disposable native CI runners only. Never replace an existing installation.
set -euo pipefail
test "${GITHUB_ACTIONS:-}" = true
arch=$(node -p process.arch)
case "$arch" in x64) debarch=amd64 ;; arm64) debarch=arm64 ;; *) exit 1 ;; esac
packages=( "$PWD"/release/linux-"$arch"/*-linux-"$arch".deb )
test "${#packages[@]}" -eq 1
pkg=${packages[0]}
test "$(dpkg-deb -f "$pkg" Architecture)" = "$debarch"
test "$(dpkg-deb -f "$pkg" Package)" = guanluo
if dpkg-query -W guanluo >/dev/null 2>&1 || command -v guanluo >/dev/null 2>&1; then
 echo 'Existing installation found. Use an empty runner.' >&2
 exit 1
fi
for stage in before after; do
 sudo apt-get install -y --reinstall "$pkg"
 app=$(readlink -f "$(command -v guanluo)")
 test -x "$app"
 xvfb-run -a "$app" --smoke-test --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader
 xvfb-run -a node desktop/test-profile.mjs "$app" "$stage"
done
sudo apt-get remove -y guanluo
test ! -e "$app"
if command -v guanluo >/dev/null 2>&1; then exit 1; fi
echo 'Linux install, launch, profile, reinstall and removal passed'
