# Changelog

All notable changes to Rivo. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.2] - 2026-12-03

First release in the Firefox Add-ons store. No code changes. Versions 0.1.0 and 0.1.1
were used by private test builds on addons.mozilla.org.

## [0.1.1] - 2026-12-03

First public release. Version 0.1.0 was a private test build.

### Added

- New Tab page with one task list: add, edit inline, complete, restore and delete with Undo.
- English and Persian interface, with right-to-left layout and automatic direction for each task.
- System, light and dark themes.
- Local storage in `storage.local`, one record per task, kept in step across open New Tab pages.
- JSON backup export and validated import that replaces local data after confirmation.
- Bundled Estedad and Noto Sans fonts. No network requests.
- Website in English and Persian, published to GitHub Pages.
- The tab title shows the number of open tasks.
- `/` focuses the new-task field. Ctrl+Z or Cmd+Z restores the last deleted task.
- Clicking outside the settings dialog closes it.
