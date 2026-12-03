/**
 * The task domain: types, validation, pure operations and ordering.
 * Nothing here imports browser or WXT APIs, so it runs anywhere.
 */

export interface Task {
    id: string;
    text: string;
    completed: boolean;
    createdAt: number;
    updatedAt: number;
    completedAt: number | null;
}

/** Longest task text, counted in Unicode code points, not UTF-16 units. */
export const MAX_TASK_LENGTH = 500;

export type TextValidation =
    { ok: true; text: string } | { ok: false; reason: "empty" | "too-long" };

/** Counts code points, so an emoji or a Persian letter counts as one. */
export function textLength(text: string): number {
    return Array.from(text).length;
}

/**
 * Trims the ends and checks the result. Internal spaces, ZWNJ (U+200C),
 * emoji and punctuation are kept as typed: `String.prototype.trim` does not
 * treat ZWNJ as whitespace.
 */
export function validateTaskText(raw: string): TextValidation {
    const text = raw.trim();
    if (text.length === 0) return { ok: false, reason: "empty" };
    if (textLength(text) > MAX_TASK_LENGTH) return { ok: false, reason: "too-long" };
    return { ok: true, text };
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidTaskId(id: unknown): id is string {
    return typeof id === "string" && UUID_PATTERN.test(id);
}

/** Expects text that already passed `validateTaskText`. */
export function createTask(text: string, id: string, now: number): Task {
    return { id, text, completed: false, createdAt: now, updatedAt: now, completedAt: null };
}

/** Changes only the text. The ID, creation time and completion state stay. */
export function editTask(task: Task, text: string, now: number): Task {
    return { ...task, text, updatedAt: now };
}

export function setTaskCompleted(task: Task, completed: boolean, now: number): Task {
    if (task.completed === completed) return task;
    return { ...task, completed, completedAt: completed ? now : null, updatedAt: now };
}

function compareIds(a: Task, b: Task): number {
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * Display order: active tasks oldest first, then completed tasks most
 * recently completed first. The ID breaks ties so the order never flickers.
 */
export function sortTasks(tasks: readonly Task[]): Task[] {
    return [...tasks].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (!a.completed) return a.createdAt - b.createdAt || compareIds(a, b);
        return (b.completedAt ?? 0) - (a.completedAt ?? 0) || compareIds(a, b);
    });
}

function isTimestamp(value: unknown): value is number {
    return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

/**
 * Checks an untrusted value, such as a stored record or a backup entry, and
 * returns it as a `Task` only when every field is valid. Extra fields are
 * dropped.
 */
export function parseTask(value: unknown): Task | null {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
    const v = value as Record<string, unknown>;
    if (!isValidTaskId(v.id)) return null;
    if (typeof v.text !== "string") return null;
    const validation = validateTaskText(v.text);
    if (!validation.ok || validation.text !== v.text) return null;
    if (typeof v.completed !== "boolean") return null;
    if (!isTimestamp(v.createdAt) || !isTimestamp(v.updatedAt)) return null;
    if (v.completed) {
        if (!isTimestamp(v.completedAt)) return null;
    } else if (v.completedAt !== null) {
        return null;
    }
    return {
        id: v.id,
        text: v.text,
        completed: v.completed,
        createdAt: v.createdAt,
        updatedAt: v.updatedAt,
        completedAt: v.completedAt as number | null,
    };
}
