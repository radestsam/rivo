import { useEffect, useMemo, useState } from "preact/hooks";
import { SettingsDialog } from "../components/SettingsDialog";
import { TaskInput } from "../components/TaskInput";
import { TaskList } from "../components/TaskList";
import { UndoToast } from "../components/UndoToast";
import type { AppSettings } from "../domain/settings";
import { formatNumber, messagesFor } from "../i18n";
import { applyDocumentSettings } from "./document-settings";
import { I18nContext, type I18n } from "./i18n-context";
import type { AppServices } from "./services";
import { textId, useAppController } from "./use-app-controller";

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

    useEffect(() => applyDocumentSettings(app.settings), [app.settings]);

    useEffect(() => {
        if (app.focusRequest) document.getElementById(app.focusRequest.id)?.focus();
    }, [app.focusRequest]);

    const activeCount = app.tasks.filter((task) => !task.completed).length;

    return (
        <I18nContext.Provider value={i18n}>
            <div class="page">
                <header class="masthead">
                    <h1 class="wordmark">{t.wordmark}</h1>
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
                            />
                        </>
                    )}
                </main>

                <footer class="footer">
                    <span class="counter" aria-live="polite">
                        {app.status === "ready" && app.tasks.length > 0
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
