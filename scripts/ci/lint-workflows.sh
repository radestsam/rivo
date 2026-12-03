#!/usr/bin/env bash
# ==============================================================
# actionlint and zizmor on .github/, for a local run
#
#   scripts/ci/lint-workflows.sh
#
# The workflow runs the same images in its own steps. Needs Docker.
# ==============================================================
# shellcheck source=scripts/ci/lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

group "Lint the workflows"
docker run --rm -v "$PWD:/repo" -w /repo "$ACTIONLINT_IMAGE" -color=false
endgroup

group "Audit the workflows for security faults"
docker run --rm -v "$PWD:/repo" -w /repo "$ZIZMOR_IMAGE" --offline --no-progress --format plain .github
endgroup
