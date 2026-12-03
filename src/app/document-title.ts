import type { Messages } from "../i18n/en";

/**
 * The browser tab title: "Rivo - 2 tasks left" while tasks are open, and only
 * the wordmark when there is nothing left to do.
 */
export function documentTitle(t: Messages, n: (value: number) => string, open: number): string {
    return open > 0 ? `${t.wordmark} - ${t.remaining(open, n(open))}` : t.wordmark;
}
