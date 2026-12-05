export type Language = "en" | "fa";
export type ThemePreference = "system" | "light" | "dark";

export interface AppSettings {
    language: Language;
    theme: ThemePreference;
    /** Shows the Completed section under the active tasks. */
    showCompleted: boolean;
}

export const LANGUAGES: readonly Language[] = ["en", "fa"];
export const THEMES: readonly ThemePreference[] = ["system", "light", "dark"];

/** English is the default language; the user can switch to Persian. */
export const DEFAULT_SETTINGS: AppSettings = {
    language: "en",
    theme: "system",
    showCompleted: true,
};

export function isLanguage(value: unknown): value is Language {
    return LANGUAGES.includes(value as Language);
}

export function isThemePreference(value: unknown): value is ThemePreference {
    return THEMES.includes(value as ThemePreference);
}

/**
 * Strict check, for backups: every field must be valid. `showCompleted` can be
 * missing, because backups from Rivo 0.1.2 and earlier do not have it.
 */
export function parseSettings(value: unknown): AppSettings | null {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
    const v = value as Record<string, unknown>;
    if (!isLanguage(v.language) || !isThemePreference(v.theme)) return null;
    const showCompleted = v.showCompleted ?? DEFAULT_SETTINGS.showCompleted;
    if (typeof showCompleted !== "boolean") return null;
    return { language: v.language, theme: v.theme, showCompleted };
}

/** Lenient read, for storage: a missing or broken field falls back to its default. */
export function settingsWithDefaults(value: unknown): AppSettings {
    const v = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
    return {
        language: isLanguage(v.language) ? v.language : DEFAULT_SETTINGS.language,
        theme: isThemePreference(v.theme) ? v.theme : DEFAULT_SETTINGS.theme,
        showCompleted:
            typeof v.showCompleted === "boolean" ? v.showCompleted : DEFAULT_SETTINGS.showCompleted,
    };
}

export function directionOf(language: Language): "ltr" | "rtl" {
    return language === "fa" ? "rtl" : "ltr";
}
