import { useEffect, useRef, useState } from "preact/hooks";
import { useI18n } from "../app/i18n-context";
import { LANGUAGES, THEMES, type AppSettings, type ThemePreference } from "../domain/settings";
import {
    MAX_BACKUP_BYTES,
    parseBackup,
    type Backup,
    type BackupError,
} from "../features/backup/backup";
import { LANGUAGE_NAMES } from "../i18n";

export const PRIVACY_URL = "https://github.com/radestsam/rivo/blob/main/PRIVACY.md";

interface Props {
    open: boolean;
    settings: AppSettings;
    version: string;
    onClose: () => void;
    onChange: (patch: Partial<AppSettings>) => void;
    onExport: () => void;
    onImport: (backup: Backup) => Promise<boolean>;
}

type ImportState =
    | { step: "idle" }
    | { step: "confirm"; backup: Backup }
    | { step: "done"; count: number }
    | { step: "error"; error: BackupError | "read-failed" };

export function SettingsDialog({
    open,
    settings,
    version,
    onClose,
    onChange,
    onExport,
    onImport,
}: Props) {
    const { t, n } = useI18n();
    const dialog = useRef<HTMLDialogElement>(null);
    const fileInput = useRef<HTMLInputElement>(null);
    const [importState, setImportState] = useState<ImportState>({ step: "idle" });
    // Set when a press starts on the backdrop, so a text selection that starts
    // inside the dialog and ends outside it does not close the dialog.
    const pressOnBackdrop = useRef(false);

    useEffect(() => {
        const el = dialog.current;
        if (!el) return;
        if (open && !el.open) {
            setImportState({ step: "idle" });
            el.showModal();
        } else if (!open && el.open) {
            el.close();
        }
    }, [open]);

    const themeLabels: Record<ThemePreference, string> = {
        system: t.themeSystem,
        light: t.themeLight,
        dark: t.themeDark,
    };

    const readFile = async (file: File) => {
        if (file.size > MAX_BACKUP_BYTES) {
            setImportState({ step: "error", error: "too-large" });
            return;
        }
        let text: string;
        try {
            text = await file.text();
        } catch {
            setImportState({ step: "error", error: "read-failed" });
            return;
        }
        const result = parseBackup(text);
        setImportState(
            result.ok
                ? { step: "confirm", backup: result.backup }
                : { step: "error", error: result.error },
        );
    };

    const confirmImport = async (backup: Backup) => {
        const ok = await onImport(backup);
        setImportState(
            ok
                ? { step: "done", count: backup.tasks.length }
                : { step: "error", error: "invalid-data" },
        );
    };

    return (
        <dialog
            ref={dialog}
            class="settings"
            aria-labelledby="settings-title"
            onClose={onClose}
            onMouseDown={(e) => {
                pressOnBackdrop.current = isOnBackdrop(e, dialog.current);
            }}
            onClick={(e) => {
                if (pressOnBackdrop.current && isOnBackdrop(e, dialog.current)) onClose();
                pressOnBackdrop.current = false;
            }}
        >
            <header class="settings-header">
                <h2 id="settings-title">{t.settings}</h2>
                <button
                    type="button"
                    class="icon-button"
                    aria-label={t.close}
                    title={t.close}
                    onClick={onClose}
                >
                    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                        <path
                            d="M4 4l8 8M12 4l-8 8"
                            stroke="currentColor"
                            stroke-width="1.6"
                            stroke-linecap="round"
                        />
                    </svg>
                </button>
            </header>

            <fieldset class="segmented">
                <legend>{t.language}</legend>
                <div class="segmented-track">
                    {LANGUAGES.map((language) => (
                        <label key={language} lang={language} dir="auto">
                            <input
                                type="radio"
                                name="language"
                                value={language}
                                checked={settings.language === language}
                                onChange={() => onChange({ language })}
                            />
                            <span>{LANGUAGE_NAMES[language]}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            <fieldset class="segmented">
                <legend>{t.theme}</legend>
                <div class="segmented-track">
                    {THEMES.map((theme) => (
                        <label key={theme}>
                            <input
                                type="radio"
                                name="theme"
                                value={theme}
                                checked={settings.theme === theme}
                                onChange={() => onChange({ theme })}
                            />
                            <span>{themeLabels[theme]}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            <fieldset class="segmented">
                <legend>{t.completedTasks}</legend>
                <div class="segmented-track">
                    {([true, false] as const).map((show) => (
                        <label key={String(show)}>
                            <input
                                type="radio"
                                name="show-completed"
                                value={show ? "show" : "hide"}
                                checked={settings.showCompleted === show}
                                onChange={() => onChange({ showCompleted: show })}
                            />
                            <span>{show ? t.show : t.hide}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            <section class="settings-section" aria-labelledby="backup-heading">
                <h3 id="backup-heading">{t.dataHeading}</h3>
                <p class="hint">{t.dataHint}</p>
                <div class="button-row">
                    <button type="button" class="button" onClick={onExport}>
                        {t.exportData}
                    </button>
                    <button type="button" class="button" onClick={() => fileInput.current?.click()}>
                        {t.importData}
                    </button>
                    <input
                        ref={fileInput}
                        type="file"
                        accept="application/json,.json"
                        hidden
                        data-testid="import-file"
                        onChange={(e) => {
                            const file = e.currentTarget.files?.[0];
                            e.currentTarget.value = "";
                            if (file) void readFile(file);
                        }}
                    />
                </div>

                {importState.step === "confirm" && (
                    <div class="import-confirm" role="alertdialog" aria-labelledby="import-summary">
                        <p id="import-summary">
                            {t.importSummary(n(importState.backup.tasks.length))}
                        </p>
                        <p class="warning">{t.importWarning}</p>
                        <div class="button-row">
                            <button
                                type="button"
                                class="button button-danger"
                                onClick={() => void confirmImport(importState.backup)}
                            >
                                {t.importConfirm}
                            </button>
                            <button
                                type="button"
                                class="button"
                                onClick={() => setImportState({ step: "idle" })}
                            >
                                {t.cancel}
                            </button>
                        </div>
                    </div>
                )}
                {importState.step === "done" && (
                    <p class="notice" role="status">
                        {t.importDone(n(importState.count))}
                    </p>
                )}
                {importState.step === "error" && (
                    <p class="field-error" role="alert">
                        {t.importErrors[importState.error]}
                    </p>
                )}
            </section>

            <section class="settings-section" aria-labelledby="privacy-heading">
                <h3 id="privacy-heading">{t.privacyHeading}</h3>
                <p class="hint">{t.privacyBody}</p>
                <p class="hint">
                    <a href={PRIVACY_URL} target="_blank" rel="noreferrer">
                        {t.privacyLink}
                    </a>
                </p>
            </section>

            <p class="version">{t.version(version)}</p>
        </dialog>
    );
}

/**
 * True when a pointer event is on the backdrop. The backdrop belongs to the
 * dialog element, so the event target is the dialog and the point is outside
 * its box.
 */
function isOnBackdrop(event: MouseEvent, dialog: HTMLDialogElement | null): boolean {
    if (!dialog || event.target !== dialog) return false;
    const box = dialog.getBoundingClientRect();
    return (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
    );
}
