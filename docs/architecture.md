# Architecture

> **Read this when:** You change how tasks are stored, add a component or a string, or touch the build.  
> **Files:** `src/`, `entrypoints/newtab/`, `wxt.config.ts`, `public/`  
> **Related:** [decisions.md](decisions.md), [BUILD_PLAN.md](BUILD_PLAN.md)

## Layers

| Layer    | Folder            | May import                                                                    |
| -------- | ----------------- | ----------------------------------------------------------------------------- |
| Domain   | `src/domain/`     | Nothing outside the domain. No `wxt`, no browser APIs (ESLint enforces this). |
| Features | `src/features/`   | Domain, and the `StorageArea` interface.                                      |
| Platform | `src/platform/`   | Browser APIs, through `wxt/browser`.                                          |
| App      | `src/app/`        | Everything above. `use-app-controller.ts` runs every command.                 |
| UI       | `src/components/` | App context and domain types.                                                 |

`entrypoints/newtab/main.tsx` is the only place that builds the real services
(`storage.local`, `crypto.randomUUID`, `Date.now`). Tests pass in an in-memory
`StorageArea` instead.

## Storage

All data lives in `storage.local`:

```text
meta:schemaVersion  -> 2
settings:v1         -> { language: 'en' | 'fa', theme: 'system' | 'light' | 'dark', showCompleted: boolean }
task:<uuid>         -> { id, text, completed, createdAt, updatedAt, completedAt, order }
```

- One key per task: two New Tab pages that change different tasks never overwrite each
  other. On the same task, the last write wins.
- Every page listens to `storage.onChanged` and reloads the list, so open pages stay in step.
- Records that fail validation are skipped, not deleted.
- `ensureSchema` refuses to load data from a newer schema rather than risk damaging it.
  A future schema change adds its migration there, with a test.
- Schema 2 added `order`. The migration from schema 1 sets `order` to `createdAt`, so the
  list keeps its old order. A record or backup task without `order` still loads, with
  `order` equal to `createdAt`.
- Schema 2 also added `showCompleted` to the settings. The migration sets it to `true`.
  Settings or a backup without it load with `showCompleted: true`.

## Task Order

- Active tasks show by `order`, lowest first. Completed tasks show most recently
  completed first, and their `order` is kept for when they are restored.
- A new task gets an `order` after every other task, so it goes last.
- A move writes only the moved task, with an `order` between its new neighbors. Two
  pages that move different tasks do not overwrite each other. When the neighbors have
  the same `order`, or no number fits between them, every active task gets a new
  `order` in one write.
- `moveTask` in `src/domain/task.ts` holds this logic. `TaskList` owns the drag state
  and calls the controller only when the user drops the task.
- `localStorage` holds only a cache of language and theme (`rivo:display`), read before
  the first render to avoid a flash. It is never the source of truth.

## Writes

The UI changes at once, then writes. If a write fails, the previous state comes back and
an error shows. Adding a task is the exception: the input clears only after the save
succeeds, so text is never lost.

## Direction and language

- `<html lang dir>` follows the UI language. CSS uses logical properties only.
- Task text and the edit field use `dir="auto"` and `unicode-bidi: plaintext`, so each
  task picks its own direction. The checkbox side follows the page, not the task.
- The empty new-task field takes the page direction, so in Persian the caret and the
  placeholder start on the right. Once the user types, it follows the text.
- Strings with a number or task name are functions in `src/i18n/*.ts`, so each language
  orders its own words.

## Fonts

The fonts are files in `public/fonts/`, never fetched. The Noto Sans subset was made with
fontTools from the upstream `NotoSans[wdth,wght].ttf` (google/fonts):

```bash
fonttools varLib.instancer NotoSans[wdth,wght].ttf wdth=100 wght=300:700 -o NotoSans-wght.ttf
pyftsubset NotoSans-wght.ttf --flavor=woff2 --layout-features='*' \
  --unicodes='U+0000-024F,U+0259,U+02B0-02FF,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+20A0-20CF,U+2100-214F,U+2190-21FF,U+2212,U+2215,U+FEFF,U+FFFD' \
  --output-file=NotoSans-wght-latin.woff2
```

Estedad is the upstream `fonts/webfonts/Estedad[wght].woff2`, unchanged.

## Icons

`assets/icon.svg` is the source. `node scripts/render-icons.mjs` renders it to
`public/icon/{16,32,48,128}.png`, which WXT adds to the manifest.
