#!/usr/bin/env bash
# Shared helpers for the CI scripts. The workflows call these scripts and hold
# no logic of their own, so a local run checks exactly what CI checks.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

# Workflow linters, pinned. Dependabot does not track these: bump them by hand.
ZIZMOR_VERSION="1.33.1"
ACTIONLINT_PY_VERSION="1.7.12.25"

step() {
  printf '\n\033[1m==> %s\033[0m\n' "$*"
}

fail() {
  printf '\033[31mError:\033[0m %s\n' "$*" >&2
  exit 1
}
