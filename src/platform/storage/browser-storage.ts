import { browser } from "wxt/browser";
import type { StorageArea, StorageChange } from "./storage-area";

/** `storage.local` of the extension. Never `storage.sync`: Rivo does not sync. */
export function createBrowserStorageArea(): StorageArea {
    const local = browser.storage.local;
    return {
        getAll: () => local.get(null),
        async get(key) {
            const result = await local.get(key);
            return result[key];
        },
        set: (items) => local.set(items),
        remove: (keys) => local.remove(keys),
        onChanged(listener) {
            const handler = (changes: Record<string, StorageChange>) => listener(changes);
            local.onChanged.addListener(handler);
            return () => local.onChanged.removeListener(handler);
        },
    };
}
