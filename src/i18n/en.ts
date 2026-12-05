import type { BackupError } from "../features/backup/backup";

/**
 * Every interface string. Sentences with a number or a task name are
 * functions, so each language can put words in its own order.
 */
export interface Messages {
    wordmark: string;
    newTaskLabel: string;
    newTaskPlaceholder: string;
    tooLong: (max: string) => string;
    emptyState: string;
    remaining: (count: number, formatted: string) => string;
    allDone: string;
    noOpenTasks: string;
    completedHeading: string;
    completeTask: (text: string) => string;
    editTask: (text: string) => string;
    editTaskLabel: string;
    deleteTask: (text: string) => string;
    moveTask: (text: string) => string;
    moveHint: string;
    taskDeleted: string;
    undo: string;
    settings: string;
    close: string;
    language: string;
    theme: string;
    themeSystem: string;
    themeLight: string;
    themeDark: string;
    completedTasks: string;
    show: string;
    hide: string;
    dataHeading: string;
    dataHint: string;
    exportData: string;
    importData: string;
    importSummary: (tasks: string) => string;
    importWarning: string;
    importConfirm: string;
    cancel: string;
    importDone: (tasks: string) => string;
    importErrors: Record<BackupError | "read-failed", string>;
    privacyHeading: string;
    privacyBody: string;
    privacyLink: string;
    version: (version: string) => string;
    loadFailed: string;
    newerData: string;
    saveFailed: string;
}

export const en: Messages = {
    wordmark: "Rivo",
    newTaskLabel: "New task",
    newTaskPlaceholder: "Add a task",
    tooLong: (max) => `A task can be up to ${max} characters.`,
    emptyState: "Nothing here yet. Add a task.",
    remaining: (count, n) => (count === 1 ? "1 task left" : `${n} tasks left`),
    allDone: "All done.",
    noOpenTasks: "No open tasks",
    completedHeading: "Completed",
    completeTask: (text) => `Done: ${text}`,
    editTask: (text) => `Edit: ${text}`,
    editTaskLabel: "Edit task",
    deleteTask: (text) => `Delete: ${text}`,
    moveTask: (text) => `Move: ${text}`,
    moveHint: "Drag to move. Or press the Up and Down arrow keys.",
    taskDeleted: "Task deleted.",
    undo: "Undo",
    settings: "Settings",
    close: "Close",
    language: "Language",
    theme: "Theme",
    themeSystem: "System",
    themeLight: "Light",
    themeDark: "Dark",
    completedTasks: "Completed tasks",
    show: "Show",
    hide: "Hide",
    dataHeading: "Backup",
    dataHint:
        "Rivo does not sync. Export a file to keep a backup or to move your tasks to another browser.",
    exportData: "Export data",
    importData: "Import data",
    importSummary: (n) => `This file has ${n} tasks and your settings.`,
    importWarning:
        "Importing replaces all tasks and settings in this browser. This cannot be undone.",
    importConfirm: "Replace my data",
    cancel: "Cancel",
    importDone: (n) => `Imported ${n} tasks.`,
    importErrors: {
        "read-failed": "The file could not be read.",
        "too-large": "This file is too large to be a Rivo backup.",
        "invalid-json": "This file is not valid JSON.",
        "wrong-format": "This file is not a Rivo backup.",
        "unsupported-version":
            "This backup comes from a different version of Rivo and cannot be imported.",
        "invalid-data": "This backup is damaged. Nothing was imported.",
    },
    privacyHeading: "Privacy",
    privacyBody:
        "Rivo has no account, server or analytics, and makes no network requests. Your tasks stay in this browser profile and are not encrypted. Uninstalling Rivo or clearing browser data can delete them.",
    privacyLink: "Read the privacy statement",
    version: (v) => `Version ${v}`,
    loadFailed: "Your tasks could not be loaded.",
    newerData: "Your tasks were saved by a newer version of Rivo. Update Rivo to see them.",
    saveFailed: "Could not save. Your last change was not kept.",
};
