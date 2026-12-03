#!/usr/bin/env bash
# Unit and component tests (Vitest, jsdom).
source "$(dirname "$0")/lib.sh"

step "Vitest"
pnpm run test
