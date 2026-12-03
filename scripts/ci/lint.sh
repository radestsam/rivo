#!/usr/bin/env bash
# ==============================================================
# Formatting, linters and the type check
#
#   scripts/ci/lint.sh
#
# Prettier, ESLint and tsc come from package.json, so the hook and CI use the
# same versions. shellcheck and shfmt run from images pinned by digest in
# lib.sh; shellcheck uses the one on the path when there is one. Needs Docker.
#
# The workflow linters (actionlint and zizmor) are not here. The workflow runs
# them; `make lint-workflows` runs them locally.
# ==============================================================
# shellcheck source=scripts/ci/lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

group "Check the web formatting"
pnpm exec prettier --check .
endgroup

group "Lint the TypeScript"
pnpm exec eslint .
endgroup

group "Check the types"
pnpm exec tsc --noEmit
endgroup

group "Lint the shell scripts"
if command -v shellcheck >/dev/null 2>&1; then
    shellcheck --severity=warning -x "${SHELL_FILES[@]}"
else
    docker run --rm -v "$PWD:/mnt" -w /mnt "$SHELLCHECK_IMAGE" \
        --severity=warning -x "${SHELL_FILES[@]}"
fi
endgroup

group "Check the shell formatting"
# The same flags as the pre-commit hook: 4 spaces, indented case items,
# binary operators at the start of a line.
docker run --rm -v "$PWD:/mnt" -w /mnt "$SHFMT_IMAGE" -d -i 4 -ci -bn "${SHELL_FILES[@]}"
endgroup
