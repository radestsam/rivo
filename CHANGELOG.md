# Changelog

All notable changes to Rivo. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.3.1] - 2026-12-08

First listed release on Firefox Add-ons. No code changes. Version 0.3.0 was signed as an
unlisted build, so Firefox Add-ons cannot list it.

## [0.3.0] - 2026-12-07

Signed on Firefox Add-ons as an unlisted build. Use 0.3.1 instead.

### Added

- Drag active tasks by their handle to set their order. On the keyboard, focus the handle and
  press Arrow Up or Arrow Down. Escape cancels a drag.
- A Completed tasks setting that shows or hides the Completed section.

### Changed

- Stored data moves to schema 2. The migration keeps the current task order and shows
  completed tasks. Backups keep `schemaVersion: 1`, so old and new backups both import.
- New Persian placeholder for the new-task field, and simpler wording in the Persian store
  description.

### Fixed

- In Persian, the empty new-task field now starts the caret on the right.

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
