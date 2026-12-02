#!/usr/bin/env bash
# ==============================================================
# Playwright smoke test on the Chrome build
#
#   scripts/ci/e2e.sh
#
# Run scripts/ci/build.sh first. Installs the Playwright Chromium build when it
# is missing.
# ==============================================================
# shellcheck source=scripts/ci/lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

[ -f .output/chrome-mv3/manifest.json ] || fail "No Chrome build. Run scripts/ci/build.sh first."

group "Install Chromium"
if [ "${CI:-}" = "true" ]; then
    pnpm exec playwright install --with-deps chromium
else
    pnpm exec playwright install chromium
fi
endgroup

group "Run the smoke test"
pnpm exec playwright test
endgroup
