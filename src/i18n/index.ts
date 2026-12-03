import type { Language } from "../domain/settings";
import { en, type Messages } from "./en";
import { fa } from "./fa";

export type { Messages };

const dictionaries: Record<Language, Messages> = { en, fa };

export function messagesFor(language: Language): Messages {
    return dictionaries[language];
}

/** Shown in its own language in the picker, whatever the UI language is. */
export const LANGUAGE_NAMES: Record<Language, string> = { en: "English", fa: "فارسی" };

/** Persian UI shows Persian digits for counts. Task text is never converted. */
export function formatNumber(language: Language, n: number): string {
    return new Intl.NumberFormat(language === "fa" ? "fa-IR" : "en-US").format(n);
}
