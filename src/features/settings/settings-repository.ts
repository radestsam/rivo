import { settingsWithDefaults, type AppSettings } from "../../domain/settings";
import type { StorageArea } from "../../platform/storage/storage-area";
import { SETTINGS_KEY } from "../../platform/storage/storage-keys";

export interface SettingsRepository {
    getSettings(): Promise<AppSettings>;
    saveSettings(settings: AppSettings): Promise<void>;
    /** Calls `listener` when any page changes the settings. */
    subscribe(listener: (settings: AppSettings) => void): () => void;
}

export function createSettingsRepository(area: StorageArea): SettingsRepository {
    return {
        async getSettings() {
            return settingsWithDefaults(await area.get(SETTINGS_KEY));
        },
        saveSettings: (settings) => area.set({ [SETTINGS_KEY]: settings }),
        subscribe(listener) {
            return area.onChanged((changes) => {
                const change = changes[SETTINGS_KEY];
                if (change) listener(settingsWithDefaults(change.newValue));
            });
        },
    };
}
