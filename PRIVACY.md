# Privacy

Rivo is a to-do list on your browser's New Tab page. It is built so that your tasks
never leave your browser.

## What Rivo does not do

- No account and no sign-in.
- No server, database or backend of any kind.
- No analytics, telemetry, crash reporting or advertising.
- No network requests. Fonts, icons, scripts and styles are all inside the extension.
- No access to the websites you visit, your tabs, history or bookmarks.
- No browser sync. Rivo does not use `storage.sync`.

## What Rivo stores, and where

Rivo stores your tasks, your language and your theme in the extension's local storage
area (`storage.local`) in the current browser profile. It also keeps a copy of the
language and theme in the page's `localStorage`, so the page opens in the right language
without a flash.

Each task has its text, whether it is done, and the times it was created, last changed
and completed.

## Permissions

| Permission       | Why                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------- |
| `storage`        | Save your tasks and settings in this browser profile.                                 |
| New Tab override | Show Rivo when you open a new tab. This is a manifest entry, not a permission prompt. |

CI fails the build if any other permission appears in the manifest.

## Limits you should know about

- **Not encrypted.** Anyone who can use your operating-system account or browser profile
  can read your tasks.
- **One browser profile only.** Tasks in Chrome do not appear in Firefox, in another
  profile, or on another device.
- **Uninstalling can delete your tasks.** Browsers usually clear an extension's storage
  when it is removed. Clearing browser or extension data can delete them too.
- **No recovery.** There is no copy anywhere else. If the device is lost, the tasks are lost.
- **Backups are ordinary files.** An exported backup is plain JSON. Keep it somewhere safe.

To keep a copy or move to another browser, open **Settings → Export data**, then use
**Import data** in the other browser. Import replaces the data there after you confirm.

## Links

The settings panel links to this file on GitHub. Opening that link is the only time
Rivo leads your browser to a website, and only when you click it.

## Contact

Questions: open an issue at https://github.com/radestsam/rivo/issues.
