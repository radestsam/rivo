import { parseTask, type Task } from "../../domain/task";
import type { StorageArea } from "../../platform/storage/storage-area";
import { isTaskKey, taskKey } from "../../platform/storage/storage-keys";

export interface TaskRepository {
    listTasks(): Promise<Task[]>;
    /** Adds or overwrites one task. */
    saveTask(task: Task): Promise<void>;
    /** Adds or overwrites several tasks in one write. */
    saveTasks(tasks: readonly Task[]): Promise<void>;
    deleteTask(id: string): Promise<void>;
    /** Makes the stored tasks exactly `tasks`. Used by import. */
    replaceAll(tasks: readonly Task[]): Promise<void>;
    /** Calls `listener` with the full list whenever any page changes a task. */
    subscribe(listener: (tasks: Task[]) => void): () => void;
}

export function tasksFromRecords(records: Record<string, unknown>): Task[] {
    const tasks: Task[] = [];
    for (const [key, value] of Object.entries(records)) {
        if (!isTaskKey(key)) continue;
        // A broken record is skipped, not deleted: the data stays for recovery.
        const task = parseTask(value);
        if (task && taskKey(task.id) === key) tasks.push(task);
    }
    return tasks;
}

export function createTaskRepository(area: StorageArea): TaskRepository {
    const listTasks = async () => tasksFromRecords(await area.getAll());

    return {
        listTasks,
        saveTask: (task) => area.set({ [taskKey(task.id)]: task }),
        saveTasks: (tasks) => area.set(Object.fromEntries(tasks.map((t) => [taskKey(t.id), t]))),
        deleteTask: (id) => area.remove([taskKey(id)]),
        async replaceAll(tasks) {
            const existing = Object.keys(await area.getAll()).filter(isTaskKey);
            const next = Object.fromEntries(tasks.map((t) => [taskKey(t.id), t]));
            // Write the new records first. If that fails, nothing was removed.
            await area.set(next);
            const stale = existing.filter((key) => !(key in next));
            if (stale.length > 0) await area.remove(stale);
        },
        subscribe(listener) {
            let active = true;
            const unsubscribe = area.onChanged((changes) => {
                if (!Object.keys(changes).some(isTaskKey)) return;
                void listTasks().then((tasks) => {
                    if (active) listener(tasks);
                });
            });
            return () => {
                active = false;
                unsubscribe();
            };
        },
    };
}
