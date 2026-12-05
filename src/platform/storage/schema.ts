import type { StorageArea } from "./storage-area";
import { isTaskKey, SCHEMA_VERSION, SCHEMA_VERSION_KEY, SETTINGS_KEY } from "./storage-keys";

export class NewerSchemaError extends Error {
    constructor(readonly storedVersion: number) {
        super(`Stored data uses schema ${storedVersion}; this build knows ${SCHEMA_VERSION}.`);
    }
}

/**
 * Schema 1 to 2: each task record gets `order`, equal to its `createdAt`, so
 * the list keeps the old oldest-first order. Records without a numeric
 * `createdAt` are broken: they stay as they are, and the loader skips them.
 * The settings record gets `showCompleted: true`, the old behavior.
 */
async function migrate1to2(area: StorageArea): Promise<void> {
    const updates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(await area.getAll())) {
        if (!isTaskKey(key) || typeof value !== "object" || value === null) continue;
        const record = value as Record<string, unknown>;
        if (record.order === undefined && typeof record.createdAt === "number") {
            updates[key] = { ...record, order: record.createdAt };
        }
    }
    const settings = await area.get(SETTINGS_KEY);
    if (typeof settings === "object" && settings !== null && !Array.isArray(settings)) {
        const record = settings as Record<string, unknown>;
        if (record.showCompleted === undefined) {
            updates[SETTINGS_KEY] = { ...record, showCompleted: true };
        }
    }
    if (Object.keys(updates).length > 0) await area.set(updates);
}

/**
 * Records the schema version on first run and migrates older data. Data
 * written by a newer Rivo is left untouched: this build refuses to load it
 * rather than risk damaging it. The version is written only after the
 * migration succeeds, so a failed migration runs again on the next load.
 */
export async function ensureSchema(area: StorageArea): Promise<void> {
    const stored = await area.get(SCHEMA_VERSION_KEY);
    if (typeof stored === "number" && stored > SCHEMA_VERSION) throw new NewerSchemaError(stored);
    if (stored === SCHEMA_VERSION) return;
    // No version means a first run: every Rivo build records the version on
    // its first load, so there is no data to migrate. Should a stray task
    // record exist, the loader still reads it: a missing `order` becomes
    // `createdAt`.
    if (stored === 1) await migrate1to2(area);
    await area.set({ [SCHEMA_VERSION_KEY]: SCHEMA_VERSION });
}
