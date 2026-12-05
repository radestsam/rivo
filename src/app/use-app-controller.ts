import { useCallback, useEffect, useMemo, useRef, useState } from "preact/hooks";
import { DEFAULT_SETTINGS, type AppSettings } from "../domain/settings";
import {
    createTask,
    editTask,
    moveTask as moveTaskTo,
    nextOrder,
    setTaskCompleted,
    sortTasks,
    validateTaskText,
    type Task,
} from "../domain/task";
import {
    backupFilename,
    createBackup,
    serializeBackup,
    type Backup,
} from "../features/backup/backup";
import { createSettingsRepository } from "../features/settings/settings-repository";
import { createTaskRepository } from "../features/tasks/task-repository";
import { ensureSchema, NewerSchemaError } from "../platform/storage/schema";
import type { AppServices } from "./services";

export type LoadStatus = "loading" | "ready" | "load-failed" | "newer-data";

/** An element to focus after the next render, by its DOM id. */
export type FocusRequest = { id: string; seq: number } | null;

export const checkboxId = (taskId: string) => `check-${taskId}`;
export const textId = (taskId: string) => `text-${taskId}`;
export const handleId = (taskId: string) => `move-${taskId}`;
export const TASK_INPUT_ID = "task-input";
export const UNDO_BUTTON_ID = "undo-button";

function replaceTask(tasks: Task[], task: Task): Task[] {
    return tasks.some((t) => t.id === task.id)
        ? tasks.map((t) => (t.id === task.id ? task : t))
        : [...tasks, task];
}

/**
 * The application layer: loads data, runs commands and keeps the view in step
 * with storage. Changes show at once; a failed write puts back the previous
 * state and reports the error.
 */
export function useAppController(services: AppServices, initialSettings: AppSettings | null) {
    const taskRepo = useMemo(() => createTaskRepository(services.storage), [services.storage]);
    const settingsRepo = useMemo(
        () => createSettingsRepository(services.storage),
        [services.storage],
    );

    const [status, setStatus] = useState<LoadStatus>("loading");
    const [tasks, setTasks] = useState<Task[]>([]);
    const [settings, setSettings] = useState<AppSettings>(initialSettings ?? DEFAULT_SETTINGS);
    const [saveFailed, setSaveFailed] = useState(false);
    const [deleted, setDeleted] = useState<Task | null>(null);
    const [focusRequest, setFocusRequest] = useState<FocusRequest>(null);
    const focusSeq = useRef(0);

    const requestFocus = useCallback((id: string) => {
        focusSeq.current += 1;
        setFocusRequest({ id, seq: focusSeq.current });
    }, []);

    useEffect(() => {
        let active = true;
        const unsubscribeTasks = taskRepo.subscribe((next) => active && setTasks(next));
        const unsubscribeSettings = settingsRepo.subscribe((next) => active && setSettings(next));
        (async () => {
            try {
                await ensureSchema(services.storage);
                const [loadedTasks, loadedSettings] = await Promise.all([
                    taskRepo.listTasks(),
                    settingsRepo.getSettings(),
                ]);
                if (!active) return;
                setTasks(loadedTasks);
                setSettings(loadedSettings);
                setStatus("ready");
            } catch (error) {
                if (active)
                    setStatus(error instanceof NewerSchemaError ? "newer-data" : "load-failed");
            }
        })();
        return () => {
            active = false;
            unsubscribeTasks();
            unsubscribeSettings();
        };
    }, [services.storage, taskRepo, settingsRepo]);

    /** Shows `next` now, writes it, and restores `previous` if the write fails. */
    const commitTask = useCallback(
        async (previous: Task | null, next: Task | null, write: () => Promise<void>) => {
            setSaveFailed(false);
            setTasks((list) =>
                next ? replaceTask(list, next) : list.filter((t) => t.id !== previous?.id),
            );
            try {
                await write();
                return true;
            } catch {
                setTasks((list) =>
                    previous ? replaceTask(list, previous) : list.filter((t) => t.id !== next?.id),
                );
                setSaveFailed(true);
                return false;
            }
        },
        [],
    );

    const findTask = (id: string) => tasks.find((t) => t.id === id) ?? null;

    const addTask = async (raw: string): Promise<boolean> => {
        const validation = validateTaskText(raw);
        if (!validation.ok) return false;
        const now = services.now();
        const task = createTask(validation.text, services.newId(), now, nextOrder(tasks, now));
        setSaveFailed(false);
        try {
            await taskRepo.saveTask(task);
        } catch {
            setSaveFailed(true);
            return false;
        }
        setTasks((list) => replaceTask(list, task));
        return true;
    };

    const toggleTask = async (id: string, completed: boolean) => {
        const task = findTask(id);
        if (!task) return;
        const next = setTaskCompleted(task, completed, services.now());
        // A task completed while completed tasks are hidden leaves the list,
        // so focus goes to the new-task field instead of its checkbox.
        requestFocus(completed && !settings.showCompleted ? TASK_INPUT_ID : checkboxId(id));
        await commitTask(task, next, () => taskRepo.saveTask(next));
    };

    const editTaskText = async (id: string, raw: string): Promise<boolean> => {
        const task = findTask(id);
        const validation = validateTaskText(raw);
        if (!task || !validation.ok) return false;
        if (validation.text === task.text) return true;
        const next = editTask(task, validation.text, services.now());
        return commitTask(task, next, () => taskRepo.saveTask(next));
    };

    const deleteTask = async (id: string) => {
        const task = findTask(id);
        if (!task) return;
        if (await commitTask(task, null, () => taskRepo.deleteTask(id))) {
            setDeleted(task);
            requestFocus(UNDO_BUTTON_ID);
        }
    };

    /**
     * Moves an active task to `toIndex` among the active tasks. Shows the new
     * order at once and puts the old order back if the write fails.
     */
    const moveTask = async (id: string, toIndex: number) => {
        const active = sortTasks(tasks).filter((t) => !t.completed);
        const changed = moveTaskTo(active, id, toIndex, services.now());
        if (changed.length === 0) return;
        const previous = changed.map((t) => findTask(t.id)).filter((t) => t !== null);
        const put = (list: Task[], items: Task[]) => items.reduce(replaceTask, list);
        setSaveFailed(false);
        setTasks((list) => put(list, changed));
        requestFocus(handleId(id));
        try {
            await taskRepo.saveTasks(changed);
        } catch {
            setTasks((list) => put(list, previous));
            setSaveFailed(true);
        }
    };

    /** Restores the last deleted task with its original ID and fields. */
    const undoDelete = async () => {
        const task = deleted;
        if (!task) return;
        setDeleted(null);
        requestFocus(checkboxId(task.id));
        await commitTask(null, task, () => taskRepo.saveTask(task));
    };

    const dismissUndo = useCallback(() => setDeleted(null), []);

    const updateSettings = async (patch: Partial<AppSettings>) => {
        const previous = settings;
        const next = { ...settings, ...patch };
        setSettings(next);
        setSaveFailed(false);
        try {
            await settingsRepo.saveSettings(next);
        } catch {
            setSettings(previous);
            setSaveFailed(true);
        }
    };

    const exportData = () => {
        const now = new Date(services.now());
        const backup = createBackup(sortTasks(tasks), settings, now);
        services.download(backupFilename(now), serializeBackup(backup));
    };

    /** Replaces all local data with a validated backup, then reads it back. */
    const importBackup = async (backup: Backup): Promise<boolean> => {
        setSaveFailed(false);
        try {
            await taskRepo.replaceAll(backup.tasks);
            await settingsRepo.saveSettings(backup.settings);
            const [storedTasks, storedSettings] = await Promise.all([
                taskRepo.listTasks(),
                settingsRepo.getSettings(),
            ]);
            setTasks(storedTasks);
            setSettings(storedSettings);
            setDeleted(null);
            return storedTasks.length === backup.tasks.length;
        } catch {
            setTasks(await taskRepo.listTasks().catch(() => tasks));
            setSaveFailed(true);
            return false;
        }
    };

    return {
        status,
        tasks: useMemo(() => sortTasks(tasks), [tasks]),
        settings,
        saveFailed,
        deleted,
        focusRequest,
        addTask,
        toggleTask,
        editTaskText,
        deleteTask,
        moveTask,
        undoDelete,
        dismissUndo,
        updateSettings,
        exportData,
        importBackup,
        requestFocus,
    };
}

export type AppController = ReturnType<typeof useAppController>;
