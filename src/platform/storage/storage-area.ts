/**
 * The small slice of `storage.local` that Rivo uses. The browser version lives
 * in browser-storage.ts; tests use the in-memory version below.
 */
export interface StorageChange {
    oldValue?: unknown;
    newValue?: unknown;
}

export interface StorageArea {
    /** Every stored key and value. */
    getAll(): Promise<Record<string, unknown>>;
    get(key: string): Promise<unknown>;
    set(items: Record<string, unknown>): Promise<void>;
    remove(keys: string[]): Promise<void>;
    /** Fires for changes from any open Rivo page, this one included. */
    onChanged(listener: (changes: Record<string, StorageChange>) => void): () => void;
}

/** In-memory area for tests. Events fire asynchronously, like the browser's. */
export function createMemoryStorageArea(initial: Record<string, unknown> = {}): StorageArea & {
    data: Map<string, unknown>;
    failNextWrite: (error?: Error) => void;
} {
    const data = new Map<string, unknown>(Object.entries(structuredClone(initial)));
    const listeners = new Set<(changes: Record<string, StorageChange>) => void>();
    let pendingFailure: Error | null = null;

    const emit = (changes: Record<string, StorageChange>) => {
        if (Object.keys(changes).length === 0) return;
        queueMicrotask(() => listeners.forEach((l) => l(changes)));
    };
    const takeFailure = () => {
        const failure = pendingFailure;
        pendingFailure = null;
        if (failure) throw failure;
    };

    return {
        data,
        failNextWrite(error = new Error("Write failed")) {
            pendingFailure = error;
        },
        async getAll() {
            return structuredClone(Object.fromEntries(data));
        },
        async get(key) {
            return structuredClone(data.get(key));
        },
        async set(items) {
            takeFailure();
            const changes: Record<string, StorageChange> = {};
            for (const [key, value] of Object.entries(items)) {
                changes[key] = { oldValue: data.get(key), newValue: structuredClone(value) };
                data.set(key, structuredClone(value));
            }
            emit(changes);
        },
        async remove(keys) {
            takeFailure();
            const changes: Record<string, StorageChange> = {};
            for (const key of keys) {
                if (!data.has(key)) continue;
                changes[key] = { oldValue: data.get(key) };
                data.delete(key);
            }
            emit(changes);
        },
        onChanged(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
    };
}
