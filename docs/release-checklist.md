# Release Checklist

> **Read this when:** You publish a version.  
> **Files:** `package.json`, `CHANGELOG.md`, `.github/workflows/release.yml`  
> **Related:** [ci-cd.md](ci-cd.md), [browser-compatibility.md](browser-compatibility.md)

## Before the tag

- [ ] CI is green on `main`.
- [ ] `CHANGELOG.md` and `package.json` show the new version.
- [ ] The Persian text in `src/i18n/fa.ts` and `public/_locales/fa/` was reviewed.
- [ ] `PRIVACY.md` still matches the code and the manifest.

## Manual tests (Chrome, Edge and Firefox)

Use the zips from the GitHub Release, not a dev build. In each browser, in English and
in Persian:

- [ ] A new tab shows Rivo.
- [ ] Add an English, a Persian and a mixed task (`Review گزارش مالی`).
- [ ] Complete, restore, edit (Enter, Escape, click away) and delete with Undo.
- [ ] Two New Tab pages see each other's changes.
- [ ] Close and reopen the browser: tasks and settings are still there.
- [ ] Light, dark and system themes.
- [ ] Export, then import into a clean profile; tasks and settings match.
- [ ] Import a broken JSON file: nothing changes.
- [ ] Network panel: no request leaves the extension. Repeat offline.
- [ ] Keyboard only: every action works; focus is always visible.
- [ ] 200% zoom and a narrow window: no overlap, no horizontal scroll.
- [ ] No errors in the console or on the extensions page.

Record the results in [browser-compatibility.md](browser-compatibility.md).

## Store uploads (manual)

- [ ] Edge Add-ons: upload `rivo-<version>-chrome.zip`.
- [ ] Chrome Web Store: deferred, see [decisions.md](decisions.md). Chrome users load the
      Chrome zip unpacked, as `README.md` tells them.
- [ ] Firefox AMO: upload `rivo-<version>-firefox.zip` and `rivo-<version>-sources.zip`.
- [ ] Store listings name the single permission and link to `PRIVACY.md`. The text, reviewer
      notes and screenshots are in [store-listing.md](store-listing.md).
