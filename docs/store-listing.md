# Store Listing

> **Read this when:** You submit Rivo to a browser store or change a store listing.  
> **Files:** `assets/store/`, `PRIVACY.md`  
> **Related:** [release-checklist.md](release-checklist.md), [decisions.md](decisions.md)

The text and images for the Firefox Add-ons (AMO) and Microsoft Edge Add-ons listings.
Paste the text as written. Keep it in step with the extension: do not describe behavior
that does not exist.

## Basics

| Field             | Value                                                        |
| ----------------- | ------------------------------------------------------------ |
| Name              | Rivo (Persian: ریوو)                                         |
| Categories (AMO)  | Tabs; Productivity                                           |
| Category (Edge)   | Productivity                                                 |
| Homepage          | https://radestsam.github.io/rivo/                            |
| Support site      | https://github.com/radestsam/rivo/issues                     |
| License           | MIT                                                          |
| Privacy policy    | The text of `PRIVACY.md`                                     |
| Price             | Free. No payment and no paid services                        |
| Icon              | `public/icon/128.png`                                        |
| Screenshots       | `assets/store/*.png`, 1280 x 800, in file-name order         |
| Data collection   | None                                                         |
| Permission reason | `storage`: saves the user's tasks and settings on the device |

## English

### Summary

At most 250 characters on AMO.

```text
A short, private to-do list on every new tab page. No account, no cloud sync, no tracking. Works offline, in English and Persian.
```

### Description

```text
Rivo puts a short to-do list where your new tab page used to be. Open a tab, see what is left, add a task, and get back to work.

Private from the start
Rivo asks for one permission: to store your tasks on your device. It has no account, no server and no analytics, and it never connects to the internet. It cannot see the sites you visit.

Easy to use
• Type a task and press Enter. Press / from anywhere on the page to start typing.
• Click a task to edit it. Check it off when it is done.
• Deleted a task by mistake? Undo brings it back, also with Ctrl+Z or Cmd+Z.
• The tab title shows how many tasks are left.

English and Persian
A full right-to-left layout in Persian. Each task picks its own direction, so mixed text reads correctly in either language.

Your data as a file
Rivo does not sync. Export a backup file and import it in another browser. The file is created on your device and goes nowhere else.

Light, dark or system theme. Open source under the MIT license: https://github.com/radestsam/rivo
```

### Release notes

```text
Drag tasks to set their order, with the mouse or the keyboard. A new setting shows or hides completed tasks. In Persian, the empty task field now starts on the right.
```

## Persian

### Summary

```text
فهرست کوتاه و خصوصی کارهایتان در هر صفحه جدید. بدون حساب کاربری، بدون همگام‌سازی ابری و بدون ردیابی. بدون اینترنت کار می‌کند، به فارسی و انگلیسی.
```

### Description

```text
ریوو به جای صفحه جدید، فهرست کوتاه کارهایتان را نشان می‌دهد. یک زبانه باز کنید، کارهای باقی‌مانده را ببینید، کاری اضافه کنید و به کارتان برگردید.

خصوصی از پایه
ریوو تنها یک دسترسی می‌خواهد: نگه‌داشتن کارهای شما روی دستگاه خودتان. حساب کاربری، سرور و ابزار آمارگیری ندارد و هیچ داده‌ای به اینترنت نمی‌فرستد. سایت‌هایی را که باز می‌کنید نمی‌بیند.

استفاده آسان
• کار را بنویسید و Enter بزنید. از هر جای صفحه / را بزنید تا نوشتن شروع شود.
• برای ویرایش، روی کار کلیک کنید و وقتی انجام شد تیکش بزنید.
• کاری را اشتباهی پاک کردید؟ «بازگردانی» یا Ctrl+Z آن را برمی‌گرداند.
• عنوان زبانه نشان می‌دهد چند کار باقی مانده است.

فارسی و انگلیسی
چیدمان کامل راست‌به‌چپ در فارسی. جهت هر کار جداگانه تشخیص داده می‌شود، پس متنی که فارسی و انگلیسی را با هم دارد هم درست خوانده می‌شود.

داده‌هایتان در یک فایل
ریوو همگام‌سازی نمی‌کند. از داده‌ها خروجی بگیرید و در مرورگری دیگر واردشان کنید. فایل روی دستگاه خودتان ساخته می‌شود و به هیچ جای دیگری نمی‌رود.

پوسته روشن، تیره یا هماهنگ با سیستم. متن‌باز با پروانه MIT: https://github.com/radestsam/rivo
```

## Notes to Reviewers (AMO)

Replace `<version>` with the version you upload.

```text
Build from the uploaded source zip:
  Node 26 and pnpm 12.16.1
  pnpm install --frozen-lockfile
  pnpm zip:firefox
Output: .output/rivo-<version>-firefox.zip

The only permission is "storage". Rivo replaces the New Tab page with a local to-do list.
It makes no network requests and loads no remote code. The bundle is built with WXT and Vite.
Source: https://github.com/radestsam/rivo (tag v<version>)
```

## Screenshots

`assets/store/` holds four screenshots at 1280 x 800, rendered from the built extension in
Chromium:

1. `1-tasks-light.png`: tasks and completed tasks, light theme.
2. `2-tasks-dark.png`: the same list, dark theme.
3. `3-persian.png`: the Persian right-to-left layout with a mixed-language list.
4. `4-settings.png`: the settings dialog.

Chromium shows squircle corners; Firefox shows normal rounded corners. Everything else
looks the same.
