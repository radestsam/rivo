import { parseSettings, type AppSettings } from "../../domain/settings";
import { parseTask, type Task } from "../../domain/task";

export const BACKUP_FORMAT = "rivo-backup";
export const BACKUP_SCHEMA_VERSION = 1;
/** Larger than any real list: Chrome's whole `storage.local` quota is 10 MB. */
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

export interface Backup {
    format: typeof BACKUP_FORMAT;
    schemaVersion: typeof BACKUP_SCHEMA_VERSION;
    exportedAt: string;
    settings: AppSettings;
    tasks: Task[];
}

export type BackupError =
    "too-large" | "invalid-json" | "wrong-format" | "unsupported-version" | "invalid-data";

export type ParseBackupResult = { ok: true; backup: Backup } | { ok: false; error: BackupError };

export function createBackup(tasks: readonly Task[], settings: AppSettings, now: Date): Backup {
    return {
        format: BACKUP_FORMAT,
        schemaVersion: BACKUP_SCHEMA_VERSION,
        exportedAt: now.toISOString(),
        settings: { ...settings },
        tasks: [...tasks],
    };
}

export function serializeBackup(backup: Backup): string {
    return `${JSON.stringify(backup, null, 2)}\n`;
}

/** `rivo-backup-2026-12-03.json`, using the local date. */
export function backupFilename(now: Date): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `rivo-backup-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}

/**
 * Validates a backup file completely before anything is written. A file that
 * parses as JSON is not trusted: every field, type, ID and length is checked,
 * and one bad task rejects the whole file.
 */
export function parseBackup(text: string): ParseBackupResult {
    if (new Blob([text]).size > MAX_BACKUP_BYTES) return { ok: false, error: "too-large" };

    let data: unknown;
    try {
        data = JSON.parse(text);
    } catch {
        return { ok: false, error: "invalid-json" };
    }
    if (typeof data !== "object" || data === null || Array.isArray(data)) {
        return { ok: false, error: "wrong-format" };
    }
    const v = data as Record<string, unknown>;
    if (v.format !== BACKUP_FORMAT) return { ok: false, error: "wrong-format" };
    if (v.schemaVersion !== BACKUP_SCHEMA_VERSION)
        return { ok: false, error: "unsupported-version" };

    if (typeof v.exportedAt !== "string" || Number.isNaN(Date.parse(v.exportedAt))) {
        return { ok: false, error: "invalid-data" };
    }
    const settings = parseSettings(v.settings);
    if (!settings || !Array.isArray(v.tasks)) return { ok: false, error: "invalid-data" };

    const tasks: Task[] = [];
    const ids = new Set<string>();
    for (const entry of v.tasks) {
        const task = parseTask(entry);
        if (!task || ids.has(task.id)) return { ok: false, error: "invalid-data" };
        ids.add(task.id);
        tasks.push(task);
    }

    return {
        ok: true,
        backup: {
            format: BACKUP_FORMAT,
            schemaVersion: BACKUP_SCHEMA_VERSION,
            exportedAt: v.exportedAt,
            settings,
            tasks,
        },
    };
}
