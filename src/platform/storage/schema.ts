import type { StorageArea } from "./storage-area";
import { SCHEMA_VERSION, SCHEMA_VERSION_KEY } from "./storage-keys";

export class NewerSchemaError extends Error {
    constructor(readonly storedVersion: number) {
        super(`Stored data uses schema ${storedVersion}; this build knows ${SCHEMA_VERSION}.`);
    }
}

/**
 * Records the schema version on first run. Data written by a newer Rivo is
 * left untouched: this build refuses to load it rather than risk damaging it.
 * Future schema changes add their migrations here.
 */
export async function ensureSchema(area: StorageArea): Promise<void> {
    const stored = await area.get(SCHEMA_VERSION_KEY);
    if (typeof stored === "number" && stored > SCHEMA_VERSION) throw new NewerSchemaError(stored);
    if (stored !== SCHEMA_VERSION) await area.set({ [SCHEMA_VERSION_KEY]: SCHEMA_VERSION });
}
