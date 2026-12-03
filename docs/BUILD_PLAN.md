# Rivo — Build Plan

**Document status:** Implementation plan  
**Date:** 2026-12-03  
**Product name:** Rivo (Persian: ریوو)  
**Repository:** https://github.com/radestsam/rivo  
**Product type:** Local-first browser extension that replaces the New Tab page  
**License recommendation:** MIT  
**Backend:** None  
**Data synchronization:** None by design

---

## 1. Executive summary

Build a very small, bilingual (English and Persian), open-source task list that appears whenever the user opens a new browser tab. Users can add a task, cross it off, edit it, or delete it. The interface should stay quiet and fast rather than becoming a productivity dashboard.

The extension must store its data locally in the browser profile. It must not require an account, connect to a server, send analytics, load remote assets, or synchronize tasks between browsers. Users can move their own data between browsers or devices using an explicit backup and restore file.

The first release should solve this narrow problem exceptionally well. Additional features should be evaluated against the product's central rule:

> A new tab should make it easier to remember and finish a task, not give the user another thing to manage.

## 2. Product definition

### 2.1 Product vision

A private, distraction-free checklist that lives in the browser and supports English and Persian as equally important languages.

### 2.2 Target users

- People who want a persistent checklist visible throughout their browsing day.
- People who prefer a small task list over a full productivity suite.
- English- and Persian-speaking users, including users who write mixed-language tasks.
- Users who do not want their task data stored in a cloud service.
- Users who prefer open-source software and inspectable permissions.

### 2.3 Product principles

1. **Minimal by default:** the checklist is the product; settings and secondary features stay out of the way.
2. **Local by default:** task data remains in the current browser profile on the current device.
3. **Private by architecture:** no account, backend, telemetry, remote content, or unnecessary browser permissions.
4. **Bilingual by design:** Persian is not an afterthought; RTL layout and mixed-direction task text are core requirements.
5. **Fast and predictable:** opening a new tab should display the list quickly, and interactions should not require multiple screens.
6. **Portable data:** users can export and import their own data without relying on a vendor.
7. **Open source:** the source, build instructions, privacy model, and dependency licenses are public.

### 2.4 Non-goals

The following are intentionally outside the MVP:

- User accounts or cloud synchronization.
- Shared lists, collaboration, or social features.
- AI task generation or task recommendations.
- Projects, workspaces, folders, tags, or complex categories.
- Kanban boards, calendars, Gantt charts, or project-management views.
- Notifications, reminders, or background scheduling.
- Pomodoro timers, habit streaks, points, badges, or gamification.
- Weather, bookmarks, news, search widgets, motivational quotes, and background feeds.
- A backend, database server, analytics service, or subscription system.

These are not missing requirements. They are deliberate exclusions that protect the product's simplicity and privacy.

---

## 3. MVP definition

The MVP is the smallest release that a person can install and use as their regular New Tab page without losing confidence in the data.

### 3.1 MVP feature scope

| Area            | MVP requirement                                                    | Acceptance condition                                                     |
| --------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| New Tab         | Replace the browser's New Tab page with the bundled task interface | Opening a new tab loads the extension page without a network request     |
| Add task        | Add a task through one input field                                 | Enter creates one non-empty task; whitespace-only input is ignored       |
| Complete task   | Cross off a task with a checkbox                                   | The task visibly changes to a completed state and remains recoverable    |
| Undo completion | Toggle a completed task back to active                             | Its active state and normal text styling return                          |
| Edit task       | Edit task text inline                                              | Enter saves; Escape cancels; empty edits are rejected                    |
| Delete task     | Delete an individual task                                          | The task is removed and a short-lived Undo action is offered             |
| Task count      | Show how many active tasks remain                                  | Count updates immediately after add, complete, restore, or delete        |
| Completed tasks | Keep completed tasks visible in a subdued, crossed-off style       | Completing a task does not silently erase it                             |
| Language        | English, Persian, and automatic language selection                 | All interface text has English and Persian translations                  |
| Text direction  | Use correct page direction and independent task direction          | Persian UI is RTL; each task's text direction is detected independently  |
| Theme           | System, light, and dark                                            | System follows the operating-system/browser color preference             |
| Storage         | Persist locally using the browser extension's local storage area   | Data survives tab closure and browser restart                            |
| Export          | Export tasks and settings to a JSON file                           | Exported file contains a schema version and can be validated on import   |
| Import          | Restore a previously exported JSON file                            | Invalid or unsupported files are rejected without changing existing data |
| Privacy         | No remote requests, tracking, account, or unnecessary permissions  | Runtime network inspection shows no third-party requests                 |
| Accessibility   | Keyboard-usable controls, visible focus, and semantic markup       | Core task actions can be completed without a mouse                       |

### 3.2 MVP screen structure

The default New Tab page should contain only:

1. A small product mark or wordmark.
2. A task input field.
3. The task list.
4. A compact remaining-task count.
5. A small settings control.

The settings control opens a small panel or dialog containing:

- Language: English / فارسی. English is the default (decision 2026-12-03: no Automatic mode).
- Theme: System / Light / Dark.
- Export data.
- Import data.
- A short privacy statement and project version.

Do not put a greeting, clock, calendar, quote, weather widget, search box, or background image on the default screen. These can be reconsidered only if real user feedback shows a clear need.

### 3.3 MVP task lifecycle

- A task is created as active.
- Active tasks are displayed before completed tasks.
- When completed, a task moves into the completed portion of the list and receives a strikethrough and muted styling.
- A completed task can be restored by toggling its checkbox.
- A task can be edited while active or completed.
- Deletion is permanent after the Undo opportunity expires; export is the user's backup mechanism.
- The MVP does not automatically clear tasks at midnight or delete completed tasks.

### 3.4 MVP exclusions

Do not include these in the initial release:

- Manual drag-and-drop ordering.
- Due dates, recurring tasks, or reminders.
- Today / Later sections.
- Pinned tasks.
- Notes or scratchpad.
- Search and archive.
- Daily reset or automatic carry-over.
- Custom backgrounds, theme galleries, or user-configurable layouts.
- Cross-device or cross-browser sync.

### 3.5 MVP release gate

The MVP is ready for public release only when:

- Core task actions work reliably in supported target browsers.
- English and Persian layouts have passed the same functional test cases.
- Task data persists across browser restarts.
- Export and import have been tested with valid, invalid, old-version, and large files.
- The extension makes no remote requests during normal operation.
- The manifest requests no permissions beyond those required for the implemented functionality.
- The privacy limitations are clearly explained in the README and settings.
- The source repository can reproduce the published build using documented commands.

---

## 4. UX and interaction specification

### 4.1 Layout

Recommended initial layout:

- A centered content column with a maximum width of approximately 520–600 px.
- A comfortable but not excessive top margin.
- A single task input above the list.
- Rows with a checkbox, task text, and a delete affordance.
- No cards around every task; use spacing and subtle dividers instead.
- A compact footer containing the remaining-task count and settings icon.

The layout must work on narrow browser windows and high zoom levels. It should not depend on a full-screen viewport or a fixed pixel height.

### 4.2 Adding a task

1. The user clicks or focuses the task input.
2. They type a task.
3. Pressing Enter creates the task.
4. The input clears after successful persistence.
5. The new task appears in the active list.
6. Empty or whitespace-only text is ignored.

Recommended validation:

- Trim leading and trailing whitespace for validation.
- Preserve meaningful internal spaces and punctuation.
- Use a generous but finite limit, such as 500 Unicode code points, to prevent unreasonable input size.
- Do not strip Persian ZWNJ (zero-width non-joiner), Arabic/Persian characters, emoji, or punctuation.
- If the limit is exceeded, show a small inline message rather than silently truncating the user's text.

A single-line input is sufficient for the MVP. Multiline task descriptions are not required.

### 4.3 Completing a task

- Use a real checkbox or an equivalent accessible control.
- Clicking the checkbox toggles `completed`.
- Completed text receives a strikethrough and reduced visual emphasis.
- The task is retained in local storage.
- The active task count decreases or increases accordingly.
- The checkbox must have an accessible name tied to the task text.

Do not use color alone to communicate completion.

### 4.4 Editing a task

- Clicking or activating the task text enters inline edit mode.
- Enter saves the edit.
- Escape cancels the edit and restores the original text.
- Blur may save only if this behavior is consistent and does not accidentally discard input; choose one behavior and document it in the UI tests.
- An empty or whitespace-only value cannot replace an existing task.
- Editing must preserve the task ID, creation time, and completion state.

### 4.5 Deleting a task

- Show a small delete control when a row is hovered or keyboard-focused.
- Do not make the delete control inaccessible on touch devices; it must also be reachable by keyboard and touch.
- After deletion, show a short-lived Undo action.
- Undo restores the original task ID and data.
- Do not add a confirmation dialog for every individual deletion; the Undo action is less disruptive.

### 4.6 Empty states

When there are no tasks, show a restrained prompt such as:

- English: `Nothing here yet. Add a task.`
- Persian: `هنوز کاری اضافه نکرده‌اید. یک کار بنویسید.`

Do not use illustrations, motivational copy, or large onboarding screens in the MVP.

### 4.7 Keyboard behavior

MVP keyboard support:

| Key                       | Behavior                                     |
| ------------------------- | -------------------------------------------- |
| Enter in task input       | Add task                                     |
| Enter while editing       | Save edit                                    |
| Escape while editing      | Cancel edit                                  |
| Space on focused checkbox | Toggle completion (native checkbox behavior) |
| Tab / Shift+Tab           | Move through controls in logical order       |

Do not assume the task input can automatically take focus when a new tab opens. Browsers commonly give initial focus to the address bar. The user should be able to click the input normally. A configurable global shortcut can be considered after the MVP.

### 4.8 Responsive behavior

- Use a fluid width and a sensible maximum content width.
- Keep task text readable at 200% zoom.
- Long task text must wrap without overlapping checkboxes or controls.
- Ensure RTL wrapping and punctuation look correct.
- Avoid horizontal scrolling at common viewport widths.
- Maintain a usable interface in compact windows and split-screen layouts.

---

## 5. English, Persian, and bidirectional text

Bilingual support is a core product feature and must be implemented in the first version, not added later.

### 5.1 Interface language

Supported language modes:

- `system`: select English or Persian based on the browser's preferred language.
- `en`: force English.
- `fa`: force Persian.

Suggested language detection:

1. If the user has selected a language manually, use that preference.
2. Otherwise inspect the browser's preferred language list.
3. Select Persian for `fa` or a Persian locale; otherwise use English.
4. Do not repeatedly change the user's chosen language when browser preferences change.

### 5.2 Page direction

When the interface language is English:

```html
<html lang="en" dir="ltr"></html>
```

When the interface language is Persian:

```html
<html lang="fa" dir="rtl"></html>
```

Use logical CSS properties such as `margin-inline-start`, `padding-inline-end`, `inset-inline-start`, and `text-align: start` rather than hardcoding left/right values throughout the stylesheet.

### 5.3 Per-task direction

A Persian interface may contain English tasks and an English interface may contain Persian tasks. Do not force every task into the page direction.

- Use `dir="auto"` for the task text and editable text field.
- Use CSS `unicode-bidi: plaintext` where it improves mixed-direction rendering.
- Keep checkbox placement tied to the layout direction, not to the detected direction of an individual task.
- Do not reverse punctuation or manually reorder characters.
- Test mixed strings such as `ارسال API به سرور`, `Review گزارش مالی`, URLs, file paths, numbers, and parentheses.

### 5.4 Persian typography

For the MVP:

- Use a robust local system-font stack that supports Persian.
- Do not fetch fonts from Google Fonts, a CDN, or any remote font service.
- If a bundled font is selected later, verify its license and include the font files and license notice in the repository.
- Evaluate Estedad, Vazirmatn, and the platform's native Persian-capable fonts before selecting a bundled font.

### 5.5 Numbers and dates

The MVP does not need dates, so do not build a calendar layer prematurely.

If dates are added later:

- Use `Intl.DateTimeFormat` with explicit locale handling.
- Make Persian digit display an optional preference rather than silently converting task text.
- Treat Persian calendar support as a separate feature with its own tests.
- Keep stored timestamps as a locale-independent numeric or ISO representation; format only at display time.

### 5.6 Localization implementation

Keep UI strings in typed dictionaries, for example:

```ts
export type AppLanguage = 'en' | 'fa';

export const messages = {
  en: {
    addTask: 'Add a task',
    remaining: 'remaining',
    completed: 'Completed',
    settings: 'Settings',
    exportData: 'Export data',
    importData: 'Import data',
  },
  fa: {
    addTask: 'افزودن کار',
    remaining: 'باقی‌مانده',
    completed: 'انجام‌شده',
    settings: 'تنظیمات',
    exportData: 'خروجی گرفتن از داده‌ها',
    importData: 'وارد کردن داده‌ها',
  },
} as const;
```

The actual Persian translations should be reviewed by a fluent Persian reader. Avoid concatenating sentence fragments where grammar or word order differs between languages.

---

## 6. Technical architecture

### 6.1 Recommended stack

| Layer                | Choice                                                     | Reason                                                            |
| -------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------- |
| Extension framework  | WXT                                                        | Purpose-built WebExtension tooling with browser-specific builds   |
| Language             | TypeScript                                                 | Typed domain model, storage adapter, and UI                       |
| UI                   | Preact                                                     | Small component model without the weight of a larger UI framework |
| Build tool           | Vite through WXT                                           | Bundling, development server, and build pipeline                  |
| Styling              | Plain CSS with custom properties                           | Small output, full layout control, and easy RTL support           |
| Browser APIs         | WebExtensions API through WXT's browser abstraction        | Shared API access where supported                                 |
| Persistence          | `browser.storage.local` through a small repository adapter | Local extension storage; no backend or account                    |
| Unit tests           | Vitest                                                     | Fast tests for domain rules and storage behavior                  |
| UI tests             | Testing Library for Preact                                 | Test observable UI behavior                                       |
| Browser tests        | Playwright plus manual extension testing                   | Validate built extension behavior in target browsers              |
| Package manager      | pnpm                                                       | Reproducible dependency installation and lockfile                 |
| Formatting / linting | ESLint + Prettier                                          | Consistent code and static checks                                 |

Keep dependencies intentionally small. Do not add a state-management framework, date library, CSS framework, icon suite, analytics package, or general-purpose utility library unless a concrete requirement justifies it.

### 6.2 Architecture layers

Keep the code divided into four layers:

1. **UI layer:** Preact components and view state.
2. **Domain layer:** task types, validation, sorting, and pure task operations.
3. **Application layer:** commands such as add, edit, complete, delete, export, and import.
4. **Infrastructure layer:** browser storage and browser-specific behavior.

The task domain must not import WXT or browser APIs. That keeps task behavior easy to test outside an extension runtime.

### 6.3 Extension entrypoint

Use WXT's `newtab` entrypoint. WXT recognizes a `newtab` entrypoint and generates the appropriate New Tab override in the manifest.

Suggested entrypoint:

```text
entrypoints/
└── newtab/
    ├── index.html
    ├── main.tsx
    └── style.css
```

The HTML and JavaScript must be bundled with the extension. Do not point the New Tab override at a remote website.

### 6.4 No background process in the MVP

The MVP does not need:

- A background service worker.
- A content script.
- A popup.
- Host permissions.
- Website access.
- Tabs or browsing-history permissions.

The New Tab page can read and write extension local storage directly. Add a background process only if a later feature genuinely requires it.

### 6.5 Permissions

Expected MVP permission set:

```json
{
  "permissions": ["storage"],
  "chrome_url_overrides": {
    "newtab": "newtab.html"
  }
}
```

This is an illustrative manifest fragment; WXT should generate the final manifest. Confirm that the generated manifest contains only what the selected browser requires.

Do not request:

- `tabs`
- `history`
- `bookmarks`
- `activeTab`
- `scripting`
- host permissions such as `<all_urls>`
- `unlimitedStorage` unless real data volume demonstrates that it is needed

### 6.6 Storage choice

Use the extension storage API's `local` area, not `sync`.

Reasons:

- It is designed for extension data.
- It is local to the installed browser profile.
- It avoids dependence on an account's browser synchronization service.
- It is available to the extension across supported WebExtension implementations.
- It can be observed for changes from other extension pages.

Do not use `storage.sync`; it would contradict the product's no-sync promise. Do not use page `localStorage` as the primary extension database.

WXT provides a storage wrapper. Put it behind a project-owned adapter so that application code does not become coupled to a framework-specific storage API.

### 6.7 Storage data model

Use small, versioned records. A practical initial model is:

```ts
export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
}

export type LanguagePreference = 'system' | 'en' | 'fa';
export type ThemePreference = 'system' | 'light' | 'dark';

export interface AppSettings {
  language: LanguagePreference;
  theme: ThemePreference;
}
```

Suggested storage keys:

```text
meta:schemaVersion  -> number
settings:v1         -> AppSettings
task:<uuid>         -> Task
```

Store individual task records under distinct keys rather than rewriting one large task-array value for every change. This reduces the chance that two open New Tab pages overwrite each other's unrelated task changes. Subscribe to the storage change event so that multiple open New Tab pages can update their visible lists when another page changes data.

For simultaneous edits to the exact same task, use a documented last-write-wins policy in the MVP. If future requirements demand stronger concurrent editing guarantees, introduce a serialized mutation layer and migration tests rather than silently claiming that local storage provides database transactions.

### 6.8 Task ordering

For the MVP, avoid drag-and-drop ordering.

Suggested deterministic display order:

1. Active tasks first, oldest first.
2. Completed tasks after active tasks, most recently completed first.
3. Use task ID as a stable tie-breaker when timestamps match.

This avoids storing a manually maintained rank in the first version. Reordering can be introduced later with an explicit ordering model.

### 6.9 Storage adapter contract

Create a repository interface similar to:

```ts
export interface TaskRepository {
  listTasks(): Promise<Task[]>;
  addTask(task: Task): Promise<void>;
  updateTask(task: Task): Promise<void>;
  deleteTask(id: string): Promise<void>;
  subscribe(listener: (tasks: Task[]) => void): () => void;
}

export interface SettingsRepository {
  getSettings(): Promise<AppSettings>;
  saveSettings(settings: AppSettings): Promise<void>;
}
```

Responsibilities:

- Validate data read from storage.
- Apply default settings when no settings are present.
- Catch and expose quota or storage errors.
- Listen for external storage changes.
- Keep domain code independent of browser APIs.
- Avoid writing the entire dataset unnecessarily.

### 6.10 State and persistence behavior

- Load settings and tasks when the New Tab page initializes.
- Render a stable shell immediately; show a subtle loading state only if storage loading is noticeable.
- Keep the interface responsive while writes are pending.
- Do not clear the input until the add operation succeeds.
- If persistence fails, restore the previous visible state and show a useful error.
- Debounce text editing only if needed; task creation and completion should persist promptly.
- Subscribe to storage changes and reconcile updates from other open New Tab pages.
- Avoid assuming an extension page will remain alive indefinitely.

---

## 7. Data portability and backup

Local-only storage has a trade-off: data does not automatically follow the user to another browser or device. Manual export and import are therefore part of the MVP, not an optional cloud substitute.

### 7.1 Export format

Use JSON as the canonical backup format.

Example structure:

```json
{
  "format": "rivo-backup",
  "schemaVersion": 1,
  "exportedAt": "2026-12-03T08:00:00.000Z",
  "settings": {
    "language": "fa",
    "theme": "system"
  },
  "tasks": [
    {
      "id": "example-uuid",
      "text": "بررسی مستندات پروژه",
      "completed": false,
      "createdAt": 1796284800000,
      "updatedAt": 1796284800000,
      "completedAt": null
    }
  ]
}
```

The example is illustrative. Generate real IDs and timestamps at runtime.

### 7.2 Export behavior

- Export all tasks, including completed tasks.
- Export the current language and theme preferences.
- Include a format identifier and schema version.
- Use a filename such as `rivo-backup-2026-12-03.json`.
- Generate the file locally; do not upload it anywhere.

### 7.3 Import behavior

The MVP import flow should:

1. Let the user select a local JSON file.
2. Parse the file locally.
3. Validate format identifier and schema version.
4. Validate every task field and type.
5. Reject malformed or unsupported data without changing existing storage.
6. Show a short summary of how many tasks and settings will be imported.
7. Clearly state that import will replace the current local dataset.
8. Require explicit confirmation before replacement.
9. Write the new data and verify the resulting task list.

Do not use `JSON.parse` success as proof that a file is valid. Validate shape, field types, string length, IDs, timestamps, and allowed enum values.

### 7.4 Future backup enhancements

Not MVP:

- Markdown and plain-text export.
- Merge import mode.
- Automatic scheduled local backup.
- Backup history.
- Optional encrypted export with a user-supplied password.

Do not introduce a cloud backup service.

---

## 8. Privacy and security requirements

Privacy claims must match what the code actually does.

### 8.1 Data handling promise

The product can accurately promise:

- No user account.
- No backend or database server.
- No analytics or telemetry.
- No advertising SDK.
- No remote fonts, scripts, images, or stylesheets.
- No host permissions or access to visited websites.
- No use of browser sync storage.
- Task records stored in the browser's local extension storage area.
- User-controlled JSON export and import.

### 8.2 Important privacy limitations to disclose

Do not claim that local storage is encrypted or that it protects data from other people who already have access to the user's operating-system account or browser profile.

Also disclose:

- Data is stored separately in each browser profile.
- Chrome data does not automatically appear in Firefox or Safari.
- Uninstalling an extension may clear its associated local storage.
- Clearing browser/extension data may remove tasks.
- Export files are ordinary files and must be protected by the user.
- The extension does not provide synchronization or recovery if a device is lost.

### 8.3 Network restrictions

Runtime code must not make network requests.

- No `fetch` or XHR to external origins.
- No WebSocket connections.
- No remote module imports.
- No remotely hosted fonts or icons.
- No telemetry endpoints.
- No external error-reporting service.
- No dynamic code fetched from the internet.

All required assets must be bundled with the extension.

### 8.4 Security practices

- Render task text as text, never as trusted HTML.
- Do not use `dangerouslySetInnerHTML` for task content.
- Validate imported JSON before writing.
- Use generated UUIDs rather than user-provided IDs for newly created tasks.
- Keep dependencies minimal and review updates before merging.
- Run dependency and license audits before releases.
- Commit the lockfile.
- Do not store secrets; the application should not need any.
- Ensure the extension page uses the browser's extension content security policy and does not add unsafe script execution.

### 8.5 Privacy verification

Add a release checklist item to inspect runtime network activity in each target browser. The acceptable number of third-party requests during ordinary use is zero.

A privacy statement should live in `PRIVACY.md` and be linked from the settings panel and repository README.

---

## 9. Cross-browser strategy

“Works in all browsers” should be interpreted as a set of tested browser targets, not a promise that every browser or mobile browser supports the same extension APIs.

### 9.1 Target matrix

| Browser                | Release priority | Strategy                                                    | Important caveat                                                                                           |
| ---------------------- | ---------------: | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Chrome desktop         |               P0 | WXT Chromium build and Chrome Web Store package             | New Tab override is not available in Chrome Incognito windows                                              |
| Microsoft Edge desktop |               P0 | Reuse the Chromium-compatible build and validate in Edge    | Test store packaging and New Tab behavior separately                                                       |
| Firefox desktop        |               P0 | Dedicated WXT Firefox build                                 | Verify the generated manifest and local storage behavior for the supported Firefox release                 |
| Safari macOS           |               P1 | WXT Safari build, then Apple Safari Web Extension packaging | Requires Apple's packaging workflow and user configuration to select the extension as the New Tab override |
| Brave desktop          |               P1 | Test the Chromium build                                     | Treat as a compatibility target; do not assume store or policy behavior without testing                    |
| Vivaldi desktop        |               P2 | Test the Chromium build                                     | Validate New Tab override and extension installation behavior                                              |
| Opera desktop          |               P2 | Investigate before promising support                        | Confirm current New Tab override support; do not infer support solely from Chromium ancestry               |
| Safari on iOS          |               P2 | Separate Safari Web Extension packaging and device testing  | Requires iOS packaging and extension enablement; not part of desktop MVP                                   |
| Firefox Android        |          Not MVP | Reassess separately                                         | The desktop New Tab override behavior is not a universal mobile capability                                 |
| Chrome on Android      |          Not MVP | No standard desktop-style extension rollout assumed         | Browser extension availability differs from desktop Chrome                                                 |

### 9.2 Browser release phases

**Phase A — desktop MVP:** Chrome, Edge, and Firefox.

**Phase B — Safari macOS:** create and test the Safari package using Apple's tools. Safari supports WebExtensions, but distribution requires an app wrapper and Xcode workflow. Users may need to select the extension for New Tab behavior in Safari settings.

**Phase C — additional browsers:** Brave and Vivaldi, followed by Opera only after compatibility verification.

**Phase D — mobile:** separately evaluate Safari on iOS and Firefox for Android. Do not advertise mobile support until a real device test confirms the exact behavior.

### 9.3 WXT build commands

Typical project scripts:

```json
{
  "scripts": {
    "dev": "wxt",
    "dev:firefox": "wxt -b firefox",
    "build": "wxt build",
    "build:firefox": "wxt build -b firefox",
    "build:safari": "wxt build -b safari",
    "zip": "wxt zip",
    "zip:firefox": "wxt zip -b firefox",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "format:check": "prettier --check .",
    "test": "vitest run"
  }
}
```

Check the current WXT documentation before locking build commands or manifest versions. WXT defaults can differ by browser target and release version. Inspect the generated manifest as part of CI.

### 9.4 Safari packaging

A practical Safari packaging sequence is:

```bash
pnpm wxt build -b safari
xcrun safari-web-extension-packager .output/safari-mv2
```

Use the actual output directory generated by the selected WXT version. Review all manifest compatibility warnings from Apple's packager. Build and test the resulting Xcode project on macOS.

Safari can also be tested temporarily by enabling Safari's developer features and loading the extension folder. This is useful during development, but it does not replace the packaged distribution workflow.

### 9.5 Browser-specific code policy

Keep browser-specific differences in a very small adapter layer. Do not scatter checks for browser names through the task UI.

Use feature detection when an API may not exist. Avoid browser-specific behavior unless it is required to make the New Tab override or local persistence work.

---

## 10. Repository structure

Suggested layout:

```text
rivo/
├── entrypoints/
│   └── newtab/
│       ├── index.html
│       ├── main.tsx
│       └── style.css
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── app-state.ts
│   │   └── app-controller.ts
│   ├── components/
│   │   ├── TaskInput.tsx
│   │   ├── TaskList.tsx
│   │   ├── TaskItem.tsx
│   │   ├── TaskCounter.tsx
│   │   ├── SettingsPanel.tsx
│   │   └── UndoMessage.tsx
│   ├── domain/
│   │   ├── task.ts
│   │   ├── task-validation.ts
│   │   ├── task-sorting.ts
│   │   └── task-operations.ts
│   ├── features/
│   │   ├── tasks/
│   │   │   ├── task-service.ts
│   │   │   └── task-repository.ts
│   │   ├── settings/
│   │   │   └── settings-service.ts
│   │   └── backup/
│   │       ├── export.ts
│   │       ├── import.ts
│   │       └── backup-schema.ts
│   ├── platform/
│   │   └── storage/
│   │       ├── browser-storage.ts
│   │       └── storage-keys.ts
│   ├── i18n/
│   │   ├── index.ts
│   │   ├── en.ts
│   │   └── fa.ts
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── base.css
│   │   ├── layout.css
│   │   └── components.css
│   └── types/
│       └── index.ts
├── public/
│   └── icons/
├── tests/
│   ├── unit/
│   ├── components/
│   └── e2e/
├── docs/
│   ├── MVP.md
│   ├── BROWSER-COMPATIBILITY.md
│   └── RELEASE-CHECKLIST.md
├── .github/
│   └── workflows/
│       └── ci.yml
├── LICENSE
├── README.md
├── PRIVACY.md
├── CONTRIBUTING.md
├── SECURITY.md
├── CHANGELOG.md
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── wxt.config.ts
└── .gitignore
```

This is a guide, not a requirement to create every file on day one. Start with the smallest structure and add directories when the corresponding code exists.

---

## 11. Implementation phases

### Phase 0 — Product and technical decisions

**Goal:** remove ambiguity before implementation.

Tasks:

- Confirm product name and repository name.
- Confirm that the initial product is a browser New Tab extension, not a hosted web application.
- Lock the MVP feature list in this document.
- Decide whether the default language is selected from browser language or defaults to English when the preference is unknown.
- Decide the basic visual direction: monochrome, restrained, no background image.
- Confirm the first release browsers: Chrome, Edge, and Firefox; Safari macOS follows as a separate target.
- Confirm the storage promise: local to each browser profile, no sync.
- Confirm MIT as the initial source license, subject to dependency-license review.

**Deliverables:** approved product scope, repository created, MVP acceptance criteria agreed.

**Exit criteria:** no unresolved feature decisions that would change the storage model or extension architecture.

### Phase 1 — Extension skeleton

**Goal:** get a minimal New Tab replacement running before building the task UI.

Tasks:

1. Create a WXT project with TypeScript.
2. Select the Preact starter or add Preact to the minimal starter.
3. Create the `newtab` entrypoint.
4. Configure the `storage` permission only.
5. Build the default Chromium extension.
6. Load it unpacked in Chrome.
7. Verify that opening a new tab displays the bundled page.
8. Build and load the Firefox target.
9. Inspect the generated manifests for both targets.
10. Verify the New Tab page works without an external network connection.

**Deliverables:** empty New Tab extension running locally in Chrome and Firefox.

**Exit criteria:** browser override works, page title is set, no unnecessary permissions appear, and the page loads offline.

### Phase 2 — Static UI and design system

**Goal:** finish the basic interface before adding persistence.

Tasks:

- Build the page shell, input, task row, checkbox, task counter, settings control, and empty state.
- Create CSS variables for background, surface, text, muted text, border, focus, and completed states.
- Implement light, dark, and system theme classes.
- Use CSS logical properties throughout.
- Implement English and Persian UI dictionaries.
- Implement page-level `lang` and `dir` updates.
- Implement per-task `dir="auto"` behavior.
- Add responsive layout and visible focus states.
- Support reduced-motion preferences.

**Deliverables:** static bilingual interface with representative sample tasks.

**Exit criteria:** UI is readable and correctly aligned in both languages and both themes; no task data is persisted yet.

### Phase 3 — Domain model and local storage

**Goal:** implement reliable task operations without tying the domain to the browser.

Tasks:

- Implement the `Task` and `AppSettings` TypeScript types.
- Implement task text validation.
- Implement task creation, edit, completion, restoration, and deletion as pure domain operations where possible.
- Implement deterministic sorting.
- Implement schema versioning and storage key helpers.
- Implement the browser storage adapter.
- Implement default settings.
- Implement initial data loading and storage change subscriptions.
- Add tests for malformed storage values and failed writes.

**Deliverables:** tested domain layer and local repository.

**Exit criteria:** unit tests pass; tasks persist after refresh and browser restart; multiple open New Tab pages observe storage changes.

### Phase 4 — MVP task interactions

**Goal:** connect the UI to the repository.

Tasks:

- Add a task from the input field.
- Toggle completion.
- Restore completed tasks.
- Edit tasks inline.
- Delete a task and offer Undo.
- Update active task count.
- Handle loading, empty, and storage-error states.
- Ensure text is rendered safely as text.
- Preserve the input value when a write fails.

**Deliverables:** fully usable task list.

**Exit criteria:** every core interaction passes component tests and manual browser tests in English and Persian.

### Phase 5 — Settings and data portability

**Goal:** give users control without adding a cloud service.

Tasks:

- Add language setting: system, English, Persian.
- Add theme setting: system, light, dark.
- Persist settings locally.
- Add JSON export.
- Define the versioned backup schema.
- Add JSON import with validation and explicit replacement confirmation.
- Add error messages for corrupt or unsupported backups.
- Add a privacy explanation in the settings panel.

**Deliverables:** MVP settings and local backup/restore.

**Exit criteria:** a backup exported from one browser can be imported into another supported browser and recreates the tasks and settings.

### Phase 6 — Cross-browser hardening

**Goal:** verify real browser behavior rather than relying only on a shared build.

Tasks:

- Test Chrome stable and Edge stable.
- Build and test Firefox separately.
- Verify local storage persistence and change events in each browser.
- Verify the New Tab override in each browser.
- Verify the extension does not make external requests.
- Check browser console errors and manifest warnings.
- Confirm the generated build contains all local assets.
- Document browser-specific caveats.
- Start Safari macOS packaging and test the Safari New Tab selection flow.

**Deliverables:** browser compatibility matrix with pass/fail results and known limitations.

**Exit criteria:** all P0 browsers pass the same core acceptance tests; Safari status is accurately documented.

### Phase 7 — Release preparation

**Goal:** make the project understandable, reproducible, and safe to install.

Tasks:

- Write README with screenshots, features, installation, permissions, and limitations.
- Write `PRIVACY.md` in plain language.
- Add MIT license and third-party notices.
- Add contribution and security reporting instructions.
- Add versioning and changelog process.
- Add CI for formatting, linting, type checking, unit tests, and production builds.
- Test a clean clone from scratch using the lockfile.
- Produce Chrome/Edge and Firefox distribution packages.
- Prepare Safari packaging separately.

**Deliverables:** public repository and reproducible release artifacts.

**Exit criteria:** a new contributor can build the extension from the README; public privacy claims match the code and manifest.

### Phase 8 — Post-release maintenance

**Goal:** fix real issues before expanding the feature set.

Tasks:

- Triage bugs and browser compatibility reports.
- Review accessibility feedback.
- Review Persian typography and bidi edge cases.
- Monitor dependency security advisories.
- Keep browser compatibility documentation current.
- Collect feedback without adding analytics or telemetry.
- Prioritize features only when they solve a demonstrated user problem.

**Deliverables:** stable releases and a reviewed backlog.

---

## 12. Testing strategy

### 12.1 Domain unit tests

Test:

- Empty task rejection.
- Whitespace-only task rejection.
- Maximum length validation.
- Persian and Arabic-script text preservation.
- ZWNJ preservation.
- Emoji and punctuation preservation.
- New task defaults.
- Completion and restoration timestamps.
- Editing preserves ID and creation time.
- Sorting active tasks before completed tasks.
- Stable tie-breaking for identical timestamps.
- Backup serialization and parsing.
- Rejection of unsupported backup schema versions.
- Rejection of invalid field types and malformed IDs.

### 12.2 Component tests

Test:

- Input creates a task on Enter.
- Input clears only after a successful save.
- Clicking a checkbox completes a task.
- Completed tasks have the correct accessible state.
- Editing saves on Enter and cancels on Escape.
- Delete displays Undo.
- Undo restores the same task.
- Task counter updates correctly.
- Settings switch language and theme.
- Persian interface updates the page direction.
- Mixed English/Persian task text renders with automatic direction.

### 12.3 Browser end-to-end tests

Run in the P0 browsers where the test framework can load the extension reliably; supplement with manual testing where automation is limited.

Core scenarios:

1. Install/load the unpacked extension.
2. Open a new tab and confirm the local task UI appears.
3. Add a task in English.
4. Add a task in Persian.
5. Add a mixed-language task.
6. Complete and restore tasks.
7. Edit task text.
8. Delete and undo.
9. Close and reopen the browser; verify persistence.
10. Open two New Tab pages and verify each sees changes from the other.
11. Change language and theme; verify settings persist.
12. Export a backup and import it into a clean browser profile.
13. Attempt to import malformed JSON; verify existing data is unchanged.
14. Disconnect the network and verify the extension remains fully usable.
15. Inspect runtime network activity; verify no third-party request occurs.

### 12.4 RTL and language test matrix

| Interface | Task text                | Expected result                                                |
| --------- | ------------------------ | -------------------------------------------------------------- |
| English   | English                  | LTR page and task                                              |
| Persian   | Persian                  | RTL page and task                                              |
| English   | Persian                  | LTR interface; RTL task text                                   |
| Persian   | English                  | RTL interface; LTR task text                                   |
| English   | Mixed Persian/English    | LTR interface; task direction auto-detected                    |
| Persian   | Mixed English/Persian    | RTL interface; task direction auto-detected                    |
| Either    | URL, code, path, numbers | Text remains readable and punctuation is not manually reversed |

### 12.5 Accessibility checks

- All controls have accessible names.
- Checkbox state is announced correctly.
- Keyboard focus is visible.
- Logical tab order works in LTR and RTL.
- Focus is not lost after add, edit, delete, or Undo.
- Text contrast meets WCAG AA targets for normal text where applicable.
- Controls have a comfortable hit area.
- The interface remains usable at 200% zoom.
- Reduced-motion preference is respected.

### 12.6 Performance targets

These are project targets, not guarantees about every device:

- Keep the New Tab interface visually usable as soon as local settings and tasks are loaded.
- Avoid large UI frameworks and unnecessary dependencies.
- Keep the production JavaScript bundle small; set a CI budget after the first stable build.
- Do not perform network requests during page initialization.
- Avoid expensive synchronous work and large DOM trees.
- Keep rendering responsive with at least several hundred tasks in a local test fixture.

---

## 13. CI and quality gates

A pull request should run:

1. Dependency installation from the lockfile.
2. Formatting check.
3. ESLint.
4. TypeScript type check.
5. Unit tests.
6. Component tests.
7. Production Chrome build.
8. Production Firefox build.
9. Manifest validation for generated targets.
10. Optional browser E2E tests where the runner supports extension loading.

A release should additionally:

- Build cleanly from a fresh checkout.
- Produce the expected extension archives.
- Include source and license notices.
- Include no `.env` secrets or local development files.
- Confirm no external network requests.
- Confirm requested permissions against the privacy statement.
- Test the actual packaged artifacts, not just the development build.

---

## 14. Licensing and open-source governance

### 14.1 Project license

Use MIT as the default project license if the goal is broad reuse, modification, and redistribution with minimal obligations.

Before release:

- Verify the license of every runtime and development dependency.
- Verify the license of any bundled font, icon, illustration, or other asset.
- Include required copyright and license notices.
- Do not include assets copied from proprietary dashboards or commercial templates.

### 14.2 Repository files

Required:

- `LICENSE` — MIT text.
- `README.md` — purpose, screenshots, features, installation, development, and supported browsers.
- `PRIVACY.md` — exact data handling, limitations, and permissions.
- `CONTRIBUTING.md` — setup, scripts, conventions, and pull request expectations.
- `SECURITY.md` — supported versions and private vulnerability reporting route.
- `CHANGELOG.md` — release changes.

### 14.3 Versioning

Use semantic versioning:

- `0.x` while the data model and UX are still changing.
- `1.0.0` once the MVP is stable and the backup schema has a documented compatibility policy.
- Increase the major version only when a breaking data or public behavior change requires it.

Never silently change or discard user task data during an update. Add a migration for any future storage schema change.

---

## 15. Post-MVP roadmap

Only move features into development after the MVP has been used and tested. Keep the default interface minimal even when optional features are introduced.

| Feature                               | Value                                           | Priority | Notes                                                                   |
| ------------------------------------- | ----------------------------------------------- | -------: | ----------------------------------------------------------------------- |
| Keyboard shortcut to focus task input | Faster capture                                  |     High | Must not conflict with browser shortcuts; make configurable if possible |
| Manual task ordering                  | User control                                    |   Medium | Requires an ordering model and multi-tab conflict tests                 |
| Pinned tasks                          | Keep a few important tasks visible              |   Medium | Limit the concept; avoid turning it into priority management            |
| Today / Later sections                | Separate immediate tasks from reminders         |   Medium | Consider only if users request a second bucket                          |
| Daily reset                           | Start a new daily checklist                     |      Low | Must never delete unfinished tasks automatically                        |
| Completed-task collapse               | Reduce visual clutter                           |   Medium | Preserve the ability to review or restore completed tasks               |
| Markdown / plain-text export          | Portability                                     |   Medium | JSON remains the canonical full-fidelity backup                         |
| Search                                | Find older tasks                                |      Low | Relevant only after an archive exists                                   |
| Local archive                         | Keep historical tasks out of the main list      |      Low | Keep all data local                                                     |
| Optional local notes                  | Capture non-actionable thoughts                 |      Low | Must not dominate the task interface                                    |
| Bundled Persian font option           | More consistent typography                      |   Medium | Bundle only after checking font licensing and package size              |
| Safari iOS                            | Broader device coverage                         |   Medium | Separate packaging and real-device validation                           |
| Static standalone fallback            | Use where extension installation is unavailable |      Low | Must remain local-first; do not quietly introduce hosting or accounts   |

### Feature admission rule

Before adding a feature, answer:

1. Does it solve a frequent and specific user problem?
2. Can it remain optional?
3. Does it require more permissions or external services?
4. Does it complicate the data model or backup format?
5. Does it make the first screen busier?

Reject features that make the product less private or more distracting without a strong benefit.

---

## 16. Risks and mitigations

| Risk                         | Why it matters                                                      | Mitigation                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Browser API differences      | New Tab override and extension packaging vary                       | Separate builds, explicit compatibility matrix, real-browser tests                                          |
| Safari packaging friction    | Safari Web Extensions require an Apple app wrapper for distribution | Keep Safari as a dedicated release phase; document Xcode workflow                                           |
| Mobile limitations           | Desktop extension behavior does not map to every mobile browser     | Do not promise universal mobile support; test each platform separately                                      |
| Data loss on uninstall       | Local extension data may be removed with the extension              | Make JSON export easy and explain the limitation before users rely on it                                    |
| No automatic synchronization | Different browsers and devices have separate storage                | Provide explicit export/import; describe the trade-off honestly                                             |
| Multiple New Tab pages open  | Separate extension pages can update concurrently                    | Use separate task records, storage change listeners, and tests; document same-task last-write-wins behavior |
| Local storage quota          | Browser storage limits differ                                       | Store only compact task data; handle quota errors; avoid requesting unlimited storage prematurely           |
| RTL edge cases               | Mixed scripts, punctuation, and numbers can render incorrectly      | Use automatic text direction and a dedicated bidi test matrix                                               |
| Scope creep                  | Extra widgets dilute the core product                               | Keep a strict non-goals list and feature admission rule                                                     |
| Privacy overclaim            | Local storage is not equivalent to encryption or guaranteed backup  | Use precise privacy language and disclose uninstall/profile limitations                                     |
| Extension conflicts          | Another extension may also override New Tab                         | Explain that only one extension can control the New Tab page at a time in a given browser configuration     |

---

## 17. Recommended first implementation backlog

Use this as the initial issue list in the repository.

### Epic 1 — Foundation

- [ ] Create repository and initialize WXT + TypeScript + Preact.
- [ ] Configure pnpm and commit the lockfile.
- [ ] Create New Tab entrypoint.
- [ ] Configure minimal manifest and `storage` permission.
- [ ] Add Chrome development build.
- [ ] Add Firefox development build.
- [ ] Add lint, format, type-check, and test scripts.
- [ ] Add CI workflow.

### Epic 2 — Interface

- [ ] Build minimal task-list layout.
- [ ] Add task input component.
- [ ] Add task row component.
- [ ] Add active and completed states.
- [ ] Add remaining-task counter.
- [ ] Add empty state.
- [ ] Add settings panel.
- [ ] Add light, dark, and system themes.
- [ ] Add responsive CSS and accessibility states.

### Epic 3 — Bilingual support

- [ ] Add English dictionary.
- [ ] Add Persian dictionary.
- [ ] Add automatic language selection.
- [ ] Add page `lang` and `dir` handling.
- [ ] Add per-task automatic direction.
- [ ] Replace physical left/right CSS with logical properties.
- [ ] Test mixed Persian/English task content.
- [ ] Review Persian copy and typography.

### Epic 4 — Task domain and persistence

- [ ] Define task and settings types.
- [ ] Add task validation.
- [ ] Add task creation operation.
- [ ] Add completion and restoration operations.
- [ ] Add inline edit operation.
- [ ] Add deletion and Undo operation.
- [ ] Add deterministic sorting.
- [ ] Implement local storage adapter.
- [ ] Add storage change subscription.
- [ ] Add schema version and default settings.
- [ ] Add storage failure handling.
- [ ] Add unit tests for task operations and repository behavior.

### Epic 5 — Backup and privacy

- [ ] Define backup JSON schema.
- [ ] Implement JSON export.
- [ ] Implement local JSON import validation.
- [ ] Add explicit replacement confirmation.
- [ ] Add malformed/unsupported import tests.
- [ ] Add `PRIVACY.md`.
- [ ] Add privacy summary to settings.
- [ ] Verify no remote runtime requests.
- [ ] Verify no unnecessary manifest permissions.

### Epic 6 — Browser compatibility and release

- [ ] Test Chrome stable.
- [ ] Test Microsoft Edge stable.
- [ ] Test Firefox desktop.
- [ ] Test two simultaneous New Tab pages.
- [ ] Test data persistence after browser restart.
- [ ] Test package artifacts, not only development mode.
- [ ] Generate Safari build.
- [ ] Package Safari extension with Apple's tooling.
- [ ] Document Safari setup and known limitations.
- [ ] Add screenshots and installation instructions to README.
- [ ] Publish first release candidate.

---

## 18. Definition of done

The project is considered complete for its first public MVP when all of the following are true:

- [ ] The user can open a new tab and see the task list.
- [ ] The user can add, edit, complete, restore, and delete tasks.
- [ ] Completed tasks remain visible and clearly crossed off.
- [ ] English and Persian are both fully supported.
- [ ] RTL layout and mixed-direction task text work correctly.
- [ ] Light, dark, and system themes work.
- [ ] Task data persists locally in the current browser profile.
- [ ] JSON export and import work and are documented.
- [ ] No server, account, telemetry, or remote runtime asset is required.
- [ ] Manifest permissions are minimal and explained.
- [ ] The repository includes source, build instructions, license, privacy statement, and contribution guidance.
- [ ] Chrome, Edge, and Firefox pass the P0 test suite.
- [ ] Safari support is either packaged and tested or clearly marked as a separate supported follow-up—not falsely advertised as complete.
- [ ] Known data-loss and cross-device limitations are disclosed.

---

## 19. Official technical references

These sources should be checked again when implementation begins because browser APIs, extension policies, framework behavior, and packaging requirements can change.

### WXT

- [WXT introduction](https://wxt.dev/guide/introduction.html) — framework overview.
- [WXT installation](https://wxt.dev/guide/installation) — project creation and starter templates.
- [WXT entrypoints](https://wxt.dev/guide/essentials/entrypoints) — New Tab entrypoint naming and generated manifest behavior.
- [WXT targeting different browsers](https://wxt.dev/guide/essentials/target-different-browsers) — browser-specific builds and manifest-version behavior.
- [WXT extension APIs](https://wxt.dev/guide/essentials/extension-apis) — unified browser API access and feature detection.
- [WXT storage](https://wxt.dev/guide/essentials/storage) — storage wrapper options.
- [WXT manifest configuration](https://wxt.dev/guide/essentials/config/manifest) — permissions and manifest configuration.
- [WXT publishing](https://wxt.dev/guide/essentials/publishing) — browser packaging and Safari publishing notes.

### Browser extension APIs

- [Chrome: Override browser pages](https://developer.chrome.com/docs/extensions/develop/ui/override-chrome-pages) — New Tab override behavior and limitations.
- [Chrome: Storage API](https://developer.chrome.com/docs/extensions/reference/api/storage) — local, sync, and session storage behavior and quotas.
- [MDN: `chrome_url_overrides`](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/chrome_url_overrides) — WebExtension New Tab override manifest key.
- [MDN: `storage.local`](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/storage/local) — local storage scope and uninstall behavior.

### Safari

- [Apple: Safari Web Extensions](https://developer.apple.com/documentation/safariservices/safari-web-extensions) — Safari WebExtension model and supported platforms.
- [Apple: Assessing Safari Web Extension browser compatibility](https://developer.apple.com/documentation/safariservices/assessing-your-safari-web-extension-s-browser-compatibility) — manifest and API compatibility.
- [Apple: Packaging a web extension for Safari](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari) — Xcode project and packaging workflow.
- [Apple: Running a Safari Web Extension](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension) — temporary installation and device testing.

**Reference review date:** 2026-12-03.

---

## 20. Final implementation recommendation

Build the MVP first and keep it intentionally narrow:

- WXT + TypeScript + Preact.
- One New Tab page.
- One task input.
- One checklist.
- English and Persian from the beginning.
- System/light/dark themes.
- Browser-local storage only.
- JSON backup and restore.
- No server, accounts, remote assets, analytics, or synchronization.

The most important quality bar is not the number of features. It is that the page opens quickly, the task list is pleasant to use in both languages, completed tasks are satisfying to cross off, and users can trust that their data stays on their device.
