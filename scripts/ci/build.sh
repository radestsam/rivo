#!/usr/bin/env bash
# ==============================================================
# Production builds and the manifest check
#
#   scripts/ci/build.sh
#
# Builds .output/chrome-mv3 (Chrome and Edge) and .output/firefox-mv3, then
# checks that each manifest asks for `storage` only.
# ==============================================================
# shellcheck source=scripts/ci/lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

group "Build for Chrome and Edge"
pnpm exec wxt build
endgroup

group "Build for Firefox"
pnpm exec wxt build -b firefox
endgroup

group "Check the manifests"
node scripts/check-manifest.mjs .output/chrome-mv3 .output/firefox-mv3
endgroup
