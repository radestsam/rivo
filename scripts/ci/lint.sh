#!/usr/bin/env bash
# Formatting, ESLint and the TypeScript type check.
source "$(dirname "$0")/lib.sh"

step "Prettier"
pnpm run format:check

step "ESLint"
pnpm run lint

step "TypeScript"
pnpm run typecheck
