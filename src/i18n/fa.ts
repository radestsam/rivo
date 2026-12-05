import type { Messages } from "./en";

/**
 * Persian strings. Drafted for review by a fluent reader: keep ZWNJ (U+200C)
 * in compounds such as «باقی‌مانده» and «انجام‌شده».
 */
export const fa: Messages = {
    wordmark: "ریوو",
    newTaskLabel: "کار جدید",
    newTaskPlaceholder: "چی در ذهن داری؟",
    tooLong: (max) => `هر کار حداکثر ${max} نویسه می‌تواند داشته باشد.`,
    emptyState: "هنوز کاری اضافه نکرده‌اید. یک کار بنویسید.",
    remaining: (_count, n) => `${n} کار باقی‌مانده`,
    allDone: "همه انجام شد.",
    noOpenTasks: "کاری باقی نمانده",
    completedHeading: "انجام‌شده",
    completeTask: (text) => `انجام شد: ${text}`,
    editTask: (text) => `ویرایش: ${text}`,
    editTaskLabel: "ویرایش کار",
    deleteTask: (text) => `حذف: ${text}`,
    moveTask: (text) => `جابه‌جایی: ${text}`,
    moveHint: "برای جابه‌جایی بکشید، یا کلیدهای جهت‌نمای بالا و پایین را بزنید.",
    taskDeleted: "کار حذف شد.",
    undo: "بازگردانی",
    settings: "تنظیمات",
    close: "بستن",
    language: "زبان",
    theme: "پوسته",
    themeSystem: "سیستم",
    themeLight: "روشن",
    themeDark: "تیره",
    completedTasks: "کارهای انجام‌شده",
    show: "نمایش",
    hide: "پنهان",
    dataHeading: "پشتیبان",
    dataHint:
        "ریوو همگام‌سازی نمی‌کند. برای نگه‌داشتن نسخه پشتیبان یا انتقال کارها به مرورگری دیگر، از داده‌ها خروجی بگیرید.",
    exportData: "خروجی گرفتن از داده‌ها",
    importData: "وارد کردن داده‌ها",
    importSummary: (n) => `این فایل ${n} کار و تنظیمات شما را دارد.`,
    importWarning:
        "وارد کردن، همه کارها و تنظیمات این مرورگر را جایگزین می‌کند. این کار برگشت‌پذیر نیست.",
    importConfirm: "جایگزین کن",
    cancel: "انصراف",
    importDone: (n) => `${n} کار وارد شد.`,
    importErrors: {
        "read-failed": "فایل خوانده نشد.",
        "too-large": "این فایل برای پشتیبان ریوو بیش از حد بزرگ است.",
        "invalid-json": "این فایل JSON معتبر نیست.",
        "wrong-format": "این فایل پشتیبان ریوو نیست.",
        "unsupported-version": "این پشتیبان از نسخه دیگری از ریوو است و وارد نمی‌شود.",
        "invalid-data": "این پشتیبان آسیب دیده است. چیزی وارد نشد.",
    },
    privacyHeading: "حریم خصوصی",
    privacyBody:
        "ریوو حساب کاربری، سرور یا ابزار آمارگیری ندارد و هیچ درخواست شبکه‌ای نمی‌فرستد. کارهای شما در همین نمایه مرورگر می‌مانند و رمزگذاری نمی‌شوند. حذف ریوو یا پاک کردن داده‌های مرورگر ممکن است آن‌ها را پاک کند.",
    privacyLink: "خواندن بیانیه حریم خصوصی",
    version: (v) => `نسخه ${v}`,
    loadFailed: "کارهای شما بارگیری نشد.",
    newerData:
        "کارهای شما با نسخه جدیدتری از ریوو ذخیره شده‌اند. برای دیدن آن‌ها ریوو را به‌روز کنید.",
    saveFailed: "ذخیره نشد. آخرین تغییر شما اعمال نشد.",
};
