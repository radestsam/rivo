import { useEffect, useMemo, useState } from "preact/hooks";
import { SettingsDialog } from "../components/SettingsDialog";
import { TaskInput } from "../components/TaskInput";
import { TaskList } from "../components/TaskList";
import { UndoToast } from "../components/UndoToast";
import type { AppSettings } from "../domain/settings";
import { formatNumber, messagesFor } from "../i18n";
import { applyDocumentSettings } from "./document-settings";
import { documentTitle } from "./document-title";
import { I18nContext, type I18n } from "./i18n-context";
import type { AppServices } from "./services";
import { TASK_INPUT_ID, textId, useAppController } from "./use-app-controller";

interface Props {
    services: AppServices;
    initialSettings?: AppSettings | null;
}

export function App({ services, initialSettings = null }: Props) {
    const app = useAppController(services, initialSettings);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const { language } = app.settings;

    const i18n = useMemo<I18n>(
        () => ({ language, t: messagesFor(language), n: (v) => formatNumber(language, v) }),
        [language],
    );
    const { t, n } = i18n;

    const activeCount = app.tasks.filter((task) => !task.completed).length;
    const ready = app.status === "ready";

    useEffect(() => applyDocumentSettings(app.settings), [app.settings]);

    // Runs after applyDocumentSettings, which sets the plain wordmark.
    useEffect(() => {
        document.title = ready ? documentTitle(t, n, activeCount) : t.wordmark;
    }, [app.settings, ready, activeCount, t, n]);

    useEffect(() => {
        if (app.focusRequest) document.getElementById(app.focusRequest.id)?.focus();
    }, [app.focusRequest]);

    // Keyboard shortcuts. "/" focuses the new-task field. Ctrl+Z or Cmd+Z
    // restores the last deleted task while Undo is offered. Neither acts while
    // the user types in a field or the settings dialog is open.
    const { deleted, undoDelete } = app;
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (settingsOpen || e.defaultPrevented || isTyping(e.target)) return;
            if ((e.key === "/" || e.code === "Slash") && !e.ctrlKey && !e.metaKey && !e.altKey) {
                e.preventDefault();
                document.getElementById(TASK_INPUT_ID)?.focus();
            } else if (
                deleted &&
                e.key.toLowerCase() === "z" &&
                (e.ctrlKey || e.metaKey) &&
                !e.shiftKey
            ) {
                e.preventDefault();
                void undoDelete();
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [settingsOpen, deleted, undoDelete]);

    return (
        <I18nContext.Provider value={i18n}>
            <div class="page">
                <header class="masthead">
                    <h1 class="wordmark">
                        <img src="/icon/48.png" alt="" width="24" height="24" />
                        {t.wordmark}
                    </h1>
                </header>

                <main class="content" aria-busy={app.status === "loading"}>
                    {app.status === "load-failed" && (
                        <p class="field-error" role="alert">
                            {t.loadFailed}
                        </p>
                    )}
                    {app.status === "newer-data" && (
                        <p class="field-error" role="alert">
                            {t.newerData}
                        </p>
                    )}
                    {app.status === "ready" && (
                        <>
                            <TaskInput onAdd={app.addTask} />
                            {app.saveFailed && (
                                <p class="field-error" role="alert">
                                    {t.saveFailed}
                                </p>
                            )}
                            <TaskList
                                tasks={app.tasks}
                                onToggle={app.toggleTask}
                                onEdit={app.editTaskText}
                                onDelete={app.deleteTask}
                                onEditDone={(id) => app.requestFocus(textId(id))}
                                onMove={app.moveTask}
                                showCompleted={app.settings.showCompleted}
                            />
                        </>
                    )}
                </main>

                <footer class="footer">
                    <span class="counter" aria-live="polite">
                        {ready && app.tasks.length > 0
                            ? activeCount > 0
                                ? t.remaining(activeCount, n(activeCount))
                                : t.allDone
                            : ""}
                    </span>
                    <button
                        type="button"
                        class="icon-button"
                        aria-label={t.settings}
                        title={t.settings}
                        aria-haspopup="dialog"
                        onClick={() => setSettingsOpen(true)}
                    >
                        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                            <path
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.6"
                                stroke-linecap="round"
                                d="M4 7h10M18 7h2M4 17h4M12 17h8"
                            />
                            <circle
                                cx="16"
                                cy="7"
                                r="2"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.6"
                            />
                            <circle
                                cx="10"
                                cy="17"
                                r="2"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.6"
                            />
                        </svg>
                    </button>
                </footer>

                {app.deleted && (
                    <UndoToast
                        key={app.deleted.id}
                        onUndo={app.undoDelete}
                        onExpire={app.dismissUndo}
                    />
                )}

                <SettingsDialog
                    open={settingsOpen}
                    settings={app.settings}
                    version={services.version}
                    onClose={() => setSettingsOpen(false)}
                    onChange={app.updateSettings}
                    onExport={app.exportData}
                    onImport={app.importBackup}
                />
            </div>
        </I18nContext.Provider>
    );
}

function isTyping(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    return target.isContentEditable || target.matches("input, textarea, select");
}
