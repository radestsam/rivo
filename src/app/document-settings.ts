import { directionOf, settingsWithDefaults, type AppSettings } from "../domain/settings";
import { messagesFor } from "../i18n";

/**
 * A copy of the display settings in page `localStorage`, read before the first
 * render so a Persian or dark-theme user sees no flash of the defaults. It is
 * only a cache: `storage.local` holds the real settings.
 */
const DISPLAY_CACHE_KEY = "rivo:display";

export function readCachedSettings(): AppSettings | null {
    try {
        const raw = localStorage.getItem(DISPLAY_CACHE_KEY);
        return raw ? settingsWithDefaults(JSON.parse(raw)) : null;
    } catch {
        return null;
    }
}

export function applyDocumentSettings(
    settings: AppSettings,
    root = document.documentElement,
): void {
    root.lang = settings.language;
    root.dir = directionOf(settings.language);
    if (settings.theme === "system") delete root.dataset.theme;
    else root.dataset.theme = settings.theme;
    document.title = messagesFor(settings.language).wordmark;
    try {
        localStorage.setItem(DISPLAY_CACHE_KEY, JSON.stringify(settings));
    } catch {
        // The cache is optional.
    }
}
