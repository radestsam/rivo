#!/usr/bin/env bash
# Production builds for Chrome/Edge and Firefox, then the manifest check.
source "$(dirname "$0")/lib.sh"

step "Build chrome-mv3"
pnpm run build

step "Build firefox-mv3"
pnpm run build:firefox

step "Check manifests"
node scripts/check-manifest.mjs .output/chrome-mv3 .output/firefox-mv3
