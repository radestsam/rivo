# Rivo · ریوو

A private, minimal to-do list on your browser's New Tab page, in English and Persian.

Open a new tab, write a task, cross it off. That is the whole product. Rivo has no
account, no server, no analytics and no sync: your tasks stay in your browser.

## Features

- Add, edit, complete, restore and delete tasks. Delete has a 5-second Undo.
- Completed tasks stay visible, crossed off, under their own heading.
- English and Persian interface. Persian uses a right-to-left layout, and each task
  picks its own direction, so `Review گزارش مالی` reads correctly in either language.
- System, light and dark themes.
- Bundled Estedad and Noto Sans fonts. Nothing is downloaded.
- Export a JSON backup and import it in another browser.
- Works with the keyboard: Enter adds and saves, Escape cancels an edit, Tab moves
  through every control.

## Install

Rivo is not in the browser stores yet. Build it, then load it unpacked:

```bash
pnpm install
pnpm build            # Chrome and Edge: .output/chrome-mv3
pnpm build:firefox    # Firefox: .output/firefox-mv3
```

- **Chrome / Edge:** open `chrome://extensions` (or `edge://extensions`), turn on
  **Developer mode**, choose **Load unpacked** and select `.output/chrome-mv3`.
- **Firefox:** open `about:debugging#/runtime/this-firefox`, choose
  **Load Temporary Add-on** and select `.output/firefox-mv3/manifest.json`.

Release zips are attached to each [GitHub Release](https://github.com/radestsam/rivo/releases).

## Supported browsers

| Browser                | Status                                                                      |
| ---------------------- | --------------------------------------------------------------------------- |
| Chrome, Edge (desktop) | Supported                                                                   |
| Firefox desktop 140+   | Supported                                                                   |
| Brave, Vivaldi         | Expected to work, not yet tested                                            |
| Safari macOS           | Planned, see [docs/browser-compatibility.md](docs/browser-compatibility.md) |
| Mobile browsers        | Not supported                                                               |

Only one extension can control the New Tab page at a time. Chrome does not use a New Tab
override in Incognito windows.

## Privacy

Rivo asks for one permission, `storage`, and makes no network requests. Your data is not
encrypted, is separate in each browser profile, and can be deleted when you uninstall
Rivo or clear browser data. Export a backup now and then. Details: [PRIVACY.md](PRIVACY.md).

## Development

Install the git hooks once per clone, then use the Makefile:

```bash
make hooks     # format on commit, run the checks on push
make help      # every command
make check     # what CI runs, except the workflow linters
```

See [CONTRIBUTING.md](CONTRIBUTING.md). Design and decisions:
[docs/architecture.md](docs/architecture.md), [docs/decisions.md](docs/decisions.md) and
the full [build plan](docs/BUILD_PLAN.md).

## Deviations From the Starter Kit

Rivo follows [radestsam/ai-starter-kit](https://github.com/radestsam/ai-starter-kit). The kit is written for a Laravel web service with a server. Rivo is a browser extension with no server, so these parts differ:

| Kit rule                                               | Rivo                                                      | Reason                                                                                                                 |
| ------------------------------------------------------ | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Laravel and Docker stack (`docs/stack-policy.md`)      | WXT, Preact and TypeScript                                | A browser extension runs in the browser. There is no server or image to build.                                         |
| `docs/infrastructure.md`, `docs/offline-operations.md` | Not present                                               | No infrastructure, deploy, mirrors, or outage path exist. Rivo works offline by design.                                |
| `.env.example`, `.env.deploy.example`, `.dockerignore` | Not present                                               | Rivo reads no settings or secrets and builds no image.                                                                 |
| Deploy workflow, deploy gate, rollback                 | Release workflow attaches zips to a GitHub Release        | Users install the extension; nothing is deployed. Store uploads are manual.                                            |
| hadolint, Trivy, ruff, MySQL migration checks          | Not run                                                   | No Dockerfiles, Compose files, Python, or database.                                                                    |
| Prettier runs in a pinned Node image in CI             | Prettier runs from `node_modules` with Node from `.nvmrc` | CI already installs Node 26 and the locked dependencies for the build, so the version still comes from the lockfile.   |
| Package manager Yarn                                   | pnpm                                                      | Chosen in the build plan; pinned by `packageManager` in `package.json`.                                                |
| `INDEX.md` and the **Index** line in each doc header   | Not present                                               | Rivo has six docs. `CLAUDE.md` points to them.                                                                         |
| zizmor runs with every rule                            | `self-repository` is off in `.github/zizmor.yml`          | It asks for the `$/` local-action syntax, which actionlint 1.7.12 rejects. Turn it back on when actionlint accepts it. |
| TypeScript at its latest version                       | Pinned to 6.0                                             | typescript-eslint supports TypeScript below 6.1 only.                                                                  |

## License

[MIT](LICENSE) © 2026 Hesam Rad. Fonts are under the SIL Open Font License 1.1; see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
