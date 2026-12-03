# Rivo — notes for agents

Rivo is a WXT + Preact + TypeScript browser extension that replaces the New Tab page
with a local, bilingual (English/Persian) to-do list. Read these before changing code:

- [docs/decisions.md](docs/decisions.md): settled product and tech decisions. Do not
  reopen them without the maintainer.
- [docs/architecture.md](docs/architecture.md): layers, storage layout, and where things go.
- [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md): scope, non-goals and the roadmap.

## Hard rules

- No network requests, remote assets, analytics or new permissions. The manifest must
  keep `permissions: ["storage"]` only (`scripts/check-manifest.mjs`).
- `src/domain/` imports nothing from `wxt` or browser APIs.
- Every UI string exists in both `src/i18n/en.ts` and `src/i18n/fa.ts`. Use CSS logical
  properties. Task text uses `dir="auto"`.
- Never render task text as HTML.
- Stored data shape changes need a schema bump and a migration in
  `src/platform/storage/schema.ts`.

## Commands

```bash
pnpm test                    # Vitest unit + component tests
pnpm build && pnpm e2e       # Chrome build + Playwright smoke test
bash scripts/ci/lint.sh      # Prettier, ESLint, tsc
bash scripts/ci/build.sh     # Both builds + manifest check
```
