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
    /**
     * Position among active tasks: a lower value shows higher. Any finite
     * number. A move writes only the moved task, which gets a value between
     * its new neighbors.
     */
    order: number;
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

/**
 * Expects text that already passed `validateTaskText`. Use `nextOrder` for
 * `order` to put the task at the end of the list.
 */
export function createTask(text: string, id: string, now: number, order: number = now): Task {
    return { id, text, completed: false, createdAt: now, updatedAt: now, completedAt: null, order };
}

/** An order value after every task in `tasks`, so a new task goes last. */
export function nextOrder(tasks: readonly Task[], now: number): number {
    return tasks.reduce((max, t) => Math.max(max, t.order + 1), now);
}

/**
 * Moves the task `id` to index `toIndex` in `active`, which must be the active
 * tasks in display order. Returns the tasks to save: usually only the moved
 * task. When no number fits between the new neighbors, every active task gets
 * a new order and all of them are returned. Returns an empty list when nothing
 * moves.
 */
export function moveTask(
    active: readonly Task[],
    id: string,
    toIndex: number,
    now: number,
): Task[] {
    const from = active.findIndex((t) => t.id === id);
    const task = active[from];
    if (!task) return [];
    const rest = active.filter((t) => t.id !== id);
    const to = Math.min(Math.max(Math.trunc(toIndex), 0), rest.length);
    if (to === from) return [];
    const before = rest[to - 1]?.order;
    const after = rest[to]?.order;

    let order: number;
    if (before === undefined) order = after === undefined ? task.order : after - 1;
    else if (after === undefined) order = before + 1;
    else order = before + (after - before) / 2;

    const fits =
        Number.isFinite(order) &&
        (before === undefined || order > before) &&
        (after === undefined || order < after);
    if (fits) return [{ ...task, order, updatedAt: now }];

    // Equal neighbors or no room left between them: number the list again.
    const list = [...rest.slice(0, to), task, ...rest.slice(to)];
    return list.flatMap((t, i) => (t.order === i ? [] : [{ ...t, order: i, updatedAt: now }]));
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
 * Display order: active tasks by their `order` (the user's order; new tasks
 * last), then completed tasks most recently completed first. The creation
 * time and then the ID break ties so the order never flickers.
 */
export function sortTasks(tasks: readonly Task[]): Task[] {
    return [...tasks].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (!a.completed) return a.order - b.order || a.createdAt - b.createdAt || compareIds(a, b);
        return (b.completedAt ?? 0) - (a.completedAt ?? 0) || compareIds(a, b);
    });
}

function isTimestamp(value: unknown): value is number {
    return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

/**
 * Checks an untrusted value, such as a stored record or a backup entry, and
 * returns it as a `Task` only when every field is valid. Extra fields are
 * dropped. A missing `order` becomes `createdAt`: schema 1 records and
 * backups from Rivo 0.1.2 and earlier have no `order`.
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
    const order = v.order === undefined ? v.createdAt : v.order;
    if (typeof order !== "number" || !Number.isFinite(order)) return null;
    return {
        id: v.id,
        text: v.text,
        completed: v.completed,
        createdAt: v.createdAt,
        updatedAt: v.updatedAt,
        completedAt: v.completedAt as number | null,
        order,
    };
}
