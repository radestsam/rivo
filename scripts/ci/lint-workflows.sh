#!/usr/bin/env bash
# actionlint and zizmor on .github/, installed into a throwaway virtualenv.
source "$(dirname "$0")/lib.sh"

venv="$(mktemp -d)"
trap 'rm -rf "$venv"' EXIT
python3 -m venv "$venv"
"$venv/bin/pip" install --quiet --disable-pip-version-check \
  "zizmor==${ZIZMOR_VERSION}" "actionlint-py==${ACTIONLINT_PY_VERSION}"

step "actionlint"
"$venv/bin/actionlint"

step "zizmor"
"$venv/bin/zizmor" --offline .github/
