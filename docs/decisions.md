# Decisions

> **Read this when:** You plan a change and want to know what is already settled.  
> **Files:** whole repository  
> **Related:** [BUILD_PLAN.md](BUILD_PLAN.md), [architecture.md](architecture.md)

These decisions were settled with the maintainer on 2026-12-03. Where they differ from
[BUILD_PLAN.md](BUILD_PLAN.md), this file wins.

## Product

| Topic        | Decision                                                                                                                                                                                                   |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name         | Rivo. The wordmark is "Rivo" in English and "ریوو" in Persian. The extension name is localized through `_locales`.                                                                                         |
| Languages    | English and فارسی only. **English is the default.** There is no Automatic mode, so the browser language is never read.                                                                                     |
| Theme        | System (default), Light, Dark.                                                                                                                                                                             |
| Visual style | Neutral greys with one teal family: `#00a693`, light `#66c9be`, dark `#006358`. The extension and the website share the palette. Squircle (G2) corners where the browser supports `corner-shape`.          |
| Fonts        | Estedad (Persian) and Noto Sans (Latin), bundled as variable WOFF2. The font that matches the UI language comes first in the stack.                                                                        |
| Icon         | White capital "R" in a teal (`#00a693`) squircle (`assets/icon.svg`).                                                                                                                                      |
| Edit on blur | Leaving the edit field saves valid text. Empty or too-long text keeps the original. Escape always cancels.                                                                                                 |
| Task order   | Active tasks keep the user's order. Drag a task by its handle, or press Arrow Up or Down on the handle. New tasks go last. Completed tasks stay most recent first and cannot be moved. Settled 2026-12-05. |
| Completed    | Settings has Show (default) or Hide for completed tasks. Hide removes the Completed section only; counts stay the same. Settled 2026-12-05.                                                                |
| Undo         | 5 seconds after a delete. Pauses while hovered or focused. Only the latest delete.                                                                                                                         |
| Tab title    | "Rivo - 2 tasks left" while tasks are open; "Rivo - No open tasks" when none are. Persian uses Persian words and digits.                                                                                   |
| Shortcuts    | `/` focuses the new-task field. Ctrl+Z or Cmd+Z restores the last deleted task while Undo shows. Neither acts while the user types.                                                                        |
| Task align   | Task text keeps its own direction (`dir="auto"`) but lines up on the page side, next to its checkbox.                                                                                                      |
| Counts       | The Persian UI shows Persian digits in counts. Task text is never converted.                                                                                                                               |
| Backup       | `"format": "rivo-backup"`, `schemaVersion: 1`, file `rivo-backup-YYYY-MM-DD.json`. Import replaces all data after confirmation. Tasks carry `order`; a backup without it still imports.                    |

## Technology

| Topic       | Decision                                                                                                                                                            |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stack       | WXT, Preact, TypeScript, plain CSS, pnpm.                                                                                                                           |
| Manifest    | MV3 for Chrome and Firefox. Permissions: `storage` only.                                                                                                            |
| Firefox     | Gecko ID `rivo@radestsam.github.io`, minimum version 140, `data_collection_permissions: none`.                                                                      |
| Node / pnpm | Node 26 (`.nvmrc`), pnpm pinned by `packageManager`.                                                                                                                |
| TypeScript  | 6.0, because typescript-eslint does not support 7 yet.                                                                                                              |
| Tests       | Vitest + Testing Library for units and components; one Playwright smoke test in Chromium. Firefox and Edge are tested by hand.                                      |
| CI          | Thin workflows that call `scripts/ci/`. See [ci-cd.md](ci-cd.md).                                                                                                   |
| Release     | A `vX.Y.Z` tag on `main` builds zips and creates a GitHub Release. Store uploads stay manual.                                                                       |
| Stores      | Firefox Add-ons and Edge Add-ons first. The Chrome Web Store is deferred until the maintainer pays its developer fee. The Chrome build stays, because Edge uses it. |
| License     | MIT, © 2026 Hesam Rad.                                                                                                                                              |

## Process

- The first scaffold was pushed straight to `main`. Every later change goes through a
  branch and a pull request.
- The maintainer reviews all Persian text in `src/i18n/fa.ts` before a release.
