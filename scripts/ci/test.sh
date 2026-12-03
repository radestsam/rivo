#!/usr/bin/env bash
# ==============================================================
# Unit and component tests
#
#   scripts/ci/test.sh
#
# Vitest with jsdom. No browser needed.
# ==============================================================
# shellcheck source=scripts/ci/lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

group "Run the unit and component tests"
pnpm exec vitest run
endgroup
