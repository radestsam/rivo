# Rivo · ریوو

A private, minimal to-do list on your browser's New Tab page, in English and Persian.

Website: https://radestsam.github.io/rivo/

Open a new tab, write a task, cross it off. That is the whole product. Rivo has no
account, no server, no analytics and no sync: your tasks stay in your browser.

## Features

- Add, edit, complete, restore and delete tasks. Delete has a 5-second Undo, also on
  Ctrl+Z or Cmd+Z.
- Press `/` to start typing a task. The tab title shows how many tasks are left.
- Drag tasks up and down to put them in your own order. On the keyboard, focus a task's
  move handle and press the Up or Down arrow key. New tasks go to the end.
- Completed tasks stay visible, crossed off, under their own heading. To hide them, open
  Settings and set Completed tasks to Hide.
- English and Persian interface. Persian uses a right-to-left layout, and each task
  picks its own direction, so `Review گزارش مالی` reads correctly in either language.
- System, light and dark themes.
- Bundled Estedad and Noto Sans fonts. Nothing is downloaded.
- Export a JSON backup and import it in another browser.
- Works with the keyboard: Enter adds and saves, Escape cancels an edit, Tab moves
  through every control.

## Install

**Firefox:** install Rivo from [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/rivo/).

Rivo is not in the Chrome or Edge stores yet. To build it and load it unpacked:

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

### Chrome Without the Store

Rivo is not in the Chrome Web Store or the Edge Add-ons store yet. To use it in Chrome or Edge:

1. Download `rivo-<version>-chrome.zip` from the latest
   [GitHub Release](https://github.com/radestsam/rivo/releases) and unzip it.
2. Move the folder to a place where it can stay. Chrome loads Rivo from this folder.
3. Open `chrome://extensions` (or `edge://extensions` in Edge) and turn on **Developer mode**.
4. Choose **Load unpacked** and select the folder.

Chrome does not update a Rivo that you load this way. To update, replace the folder
contents with a newer release and choose the reload button on the Rivo card. If you
move or delete the folder, Chrome removes Rivo and its tasks. Export a backup first.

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

The website is plain HTML and CSS in `site/`, in English (`site/index.html`) and Persian
(`site/fa/index.html`). `make site-serve` builds it with the bundled fonts and serves it
locally. The build fills in the version and the FAQ structured data from the page text.
`make og` renders the social card images again after a change to their text. A push to
`main` that changes the site publishes it to GitHub Pages.

See [CONTRIBUTING.md](CONTRIBUTING.md). Design and decisions:
[docs/architecture.md](docs/architecture.md), [docs/decisions.md](docs/decisions.md) and
the full [build plan](docs/BUILD_PLAN.md).

## License

[MIT](LICENSE) © 2026 Hesam Rad. Fonts are under the SIL Open Font License 1.1; see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
