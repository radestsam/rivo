#!/usr/bin/env bash
# Playwright smoke test against the built Chrome extension.
source "$(dirname "$0")/lib.sh"

[[ -f .output/chrome-mv3/manifest.json ]] || fail "No Chrome build. Run scripts/ci/build.sh first."

step "Install Chromium"
if [[ "${CI:-}" == "true" ]]; then
  pnpm exec playwright install --with-deps chromium
else
  pnpm exec playwright install chromium
fi

step "Playwright"
pnpm run e2e
