# Contributing to Rivo

Thank you for helping. Rivo stays small on purpose: read the non-goals and the feature
admission rule in [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md#15-post-mvp-roadmap) before
you propose a feature.

## Setup

You need Node 26 (see `.nvmrc`) and pnpm 12. Node 26 ships without Corepack, so install
pnpm yourself, for example `npm install -g pnpm@12`.

```bash
pnpm install
make hooks          # format on commit, run the checks on push
pnpm dev            # Chrome with Rivo loaded and live reload
pnpm dev:firefox    # The same in Firefox
```

## Scripts

| Command                                              | What it does                                                       |
| ---------------------------------------------------- | ------------------------------------------------------------------ |
| `pnpm build` / `pnpm build:firefox`                  | Production build in `.output/chrome-mv3` or `.output/firefox-mv3`  |
| `pnpm test`                                          | Unit and component tests                                           |
| `pnpm e2e`                                           | Playwright smoke test on the Chrome build (run `pnpm build` first) |
| `pnpm lint` / `pnpm typecheck` / `pnpm format:check` | Static checks                                                      |
| `bash scripts/ci/<name>.sh`                          | Exactly what CI runs. See [docs/ci-cd.md](docs/ci-cd.md)           |

## Rules

- **No network.** No `fetch`, remote fonts, CDNs, analytics or error reporting. ESLint
  blocks the common APIs; reviewers check the rest.
- **No new permissions.** `scripts/check-manifest.mjs` fails the build otherwise.
- **Text is text.** Never render task text as HTML.
- **Both languages.** Every new string goes in `src/i18n/en.ts` and `src/i18n/fa.ts`.
  Use logical CSS properties (`inline-start`, not `left`).
- **Keep the domain pure.** `src/domain/` must not import browser or WXT APIs.
- **Storage changes need a migration.** Never change stored data shapes without one.
  See [docs/architecture.md](docs/architecture.md).
- **Small dependencies.** Ask before adding a runtime dependency.

## Pull requests

Branch from `main`, keep each PR to one change, and make sure `make check` passes.
Update `CHANGELOG.md` under **Unreleased** for anything users will notice.

Commits use [Conventional Commits](https://www.conventionalcommits.org/): a short
imperative subject, such as `fix: keep the input after a failed save`. No body, and no
`Co-authored-by` trailer.
