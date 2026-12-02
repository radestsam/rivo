# Browser Compatibility

> **Read this when:** You test a release in a browser, or add a browser target.  
> **Files:** `wxt.config.ts`, `scripts/check-manifest.mjs`  
> **Related:** [release-checklist.md](release-checklist.md), [BUILD_PLAN.md](BUILD_PLAN.md#9-cross-browser-strategy)

Update the table after each manual test run, with the browser version and date.

| Browser         | Priority | Build         | Status                                             | Last tested | Notes                                                                                                                                       |
| --------------- | -------- | ------------- | -------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Chrome desktop  | P0       | `chrome-mv3`  | Automated smoke test passes in Playwright Chromium | None        | No New Tab override in Incognito windows.                                                                                                   |
| Edge desktop    | P0       | `chrome-mv3`  | Not yet tested by hand                             | None        |                                                                                                                                             |
| Firefox desktop | P0       | `firefox-mv3` | Builds; not yet tested by hand                     | None        | Needs Firefox 140+. Temporary add-ons are removed when Firefox closes, so test persistence with a signed build or Developer Edition.        |
| Safari macOS    | P1       | None          | Not started                                        | None        | Needs `wxt build -b safari` and `xcrun safari-web-extension-packager`; the user picks the extension as the New Tab page in Safari settings. |
| Brave           | P1       | `chrome-mv3`  | Not tested                                         | None        |                                                                                                                                             |
| Vivaldi         | P2       | `chrome-mv3`  | Not tested                                         | None        |                                                                                                                                             |
| Opera           | P2       | None          | Not investigated                                   | None        | Do not claim support from Chromium ancestry alone.                                                                                          |
| Mobile          | None     | None          | Not supported                                      | None        |                                                                                                                                             |

## Known behaviour

- Only one extension can control the New Tab page. If another one is installed, the
  browser asks the user which to keep, or uses the latest.
- Browsers put focus in the address bar on a new tab, so Rivo cannot focus its input
  automatically. Click the input or press Tab.
