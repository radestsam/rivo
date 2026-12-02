/**
 * Storage layout, schema version 1:
 *
 *   meta:schemaVersion -> number
 *   settings:v1        -> AppSettings
 *   task:<uuid>        -> Task
 *
 * Each task has its own key, so two open New Tab pages that change different
 * tasks never overwrite each other. Two pages that change the same task: the
 * last write wins.
 */
export const SCHEMA_VERSION = 1;
export const SCHEMA_VERSION_KEY = "meta:schemaVersion";
export const SETTINGS_KEY = "settings:v1";
export const TASK_KEY_PREFIX = "task:";

export function taskKey(id: string): string {
    return `${TASK_KEY_PREFIX}${id}`;
}

export function isTaskKey(key: string): boolean {
    return key.startsWith(TASK_KEY_PREFIX);
}
