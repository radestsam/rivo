import { createContext } from "preact";
import { useContext } from "preact/hooks";
import type { Language } from "../domain/settings";
import { en, type Messages } from "../i18n/en";

export interface I18n {
    language: Language;
    t: Messages;
    /** Formats a number for the UI language. */
    n: (value: number) => string;
}

export const I18nContext = createContext<I18n>({ language: "en", t: en, n: String });

export const useI18n = () => useContext(I18nContext);
