import { describe, expect, it } from "vitest";
import {
    createTask,
    editTask,
    isValidTaskId,
    MAX_TASK_LENGTH,
    moveTask,
    nextOrder,
    parseTask,
    setTaskCompleted,
    sortTasks,
    validateTaskText,
    type Task,
} from "../../src/domain/task";

const ID_A = "00000000-0000-4000-8000-00000000000a";
const ID_B = "00000000-0000-4000-8000-00000000000b";
const ID_C = "00000000-0000-4000-8000-00000000000c";

describe("validateTaskText", () => {
    it("rejects empty and whitespace-only text", () => {
        expect(validateTaskText("")).toEqual({ ok: false, reason: "empty" });
        expect(validateTaskText("   \t\n ")).toEqual({ ok: false, reason: "empty" });
    });

    it("trims the ends and keeps internal spaces and punctuation", () => {
        expect(validateTaskText("  call  mom, then (maybe) email!  ")).toEqual({
            ok: true,
            text: "call  mom, then (maybe) email!",
        });
    });

    it("keeps Persian text and ZWNJ", () => {
        const text = "بررسی گزارش‌ها و نامه‌ها";
        expect(text).toContain("\u200c");
        expect(validateTaskText(text)).toEqual({ ok: true, text });
    });

    it("keeps emoji and mixed-direction text", () => {
        for (const text of [
            "🎉 party",
            "ارسال API به سرور",
            "Review گزارش مالی",
            "C:\\temp\\a.txt (2)",
        ]) {
            expect(validateTaskText(text)).toEqual({ ok: true, text });
        }
    });

    it("counts code points, so emoji count once", () => {
        expect(validateTaskText("😀".repeat(MAX_TASK_LENGTH)).ok).toBe(true);
        expect(validateTaskText("😀".repeat(MAX_TASK_LENGTH + 1))).toEqual({
            ok: false,
            reason: "too-long",
        });
        expect(validateTaskText("a".repeat(MAX_TASK_LENGTH + 1))).toEqual({
            ok: false,
            reason: "too-long",
        });
    });
});

describe("task operations", () => {
    it("creates an active task", () => {
        expect(createTask("Buy milk", ID_A, 100)).toEqual({
            id: ID_A,
            text: "Buy milk",
            completed: false,
            createdAt: 100,
            updatedAt: 100,
            completedAt: null,
            order: 100,
        });
        expect(createTask("Buy milk", ID_A, 100, 7).order).toBe(7);
    });

    it("gives a new task an order after every other task", () => {
        expect(nextOrder([], 100)).toBe(100);
        expect(nextOrder([createTask("x", ID_A, 1, 500)], 100)).toBe(501);
        expect(nextOrder([createTask("x", ID_A, 1, 5)], 100)).toBe(100);
    });

    it("sets and clears completion timestamps", () => {
        const task = createTask("x", ID_A, 100);
        const done = setTaskCompleted(task, true, 200);
        expect(done).toMatchObject({ completed: true, completedAt: 200, updatedAt: 200 });
        const restored = setTaskCompleted(done, false, 300);
        expect(restored).toMatchObject({ completed: false, completedAt: null, updatedAt: 300 });
    });

    it("returns the same task when completion does not change", () => {
        const task = createTask("x", ID_A, 100);
        expect(setTaskCompleted(task, false, 200)).toBe(task);
    });

    it("editing keeps ID, creation time and completion", () => {
        const done = setTaskCompleted(createTask("x", ID_A, 100), true, 200);
        expect(editTask(done, "y", 300)).toEqual({ ...done, text: "y", updatedAt: 300 });
    });
});

describe("sortTasks", () => {
    const task = (
        id: string,
        createdAt: number,
        completedAt: number | null,
        order = createdAt,
    ): Task => ({
        id,
        text: id,
        completed: completedAt !== null,
        createdAt,
        updatedAt: createdAt,
        completedAt,
        order,
    });

    it("puts active tasks in their own order, before the creation time", () => {
        const tasks = [task(ID_A, 1, null, 30), task(ID_B, 2, null, 10), task(ID_C, 3, null, 20)];
        expect(sortTasks(tasks).map((t) => t.id)).toEqual([ID_B, ID_C, ID_A]);
    });

    it("ignores order for completed tasks", () => {
        const tasks = [task(ID_A, 1, 50, 1), task(ID_B, 2, 90, 2)];
        expect(sortTasks(tasks).map((t) => t.id)).toEqual([ID_B, ID_A]);
    });

    it("puts active tasks oldest first, then completed most recent first", () => {
        const tasks = [
            task(ID_A, 3, null),
            task(ID_B, 1, 50),
            task(ID_C, 2, 90),
            task("d", 1, null),
        ];
        expect(sortTasks(tasks).map((t) => t.id)).toEqual(["d", ID_A, ID_C, ID_B]);
    });

    it("breaks ties by ID", () => {
        const tasks = [task(ID_C, 1, null), task(ID_A, 1, null), task(ID_B, 1, null)];
        expect(sortTasks(tasks).map((t) => t.id)).toEqual([ID_A, ID_B, ID_C]);
    });

    it("does not change the input array", () => {
        const tasks = [task(ID_B, 2, null), task(ID_A, 1, null)];
        sortTasks(tasks);
        expect(tasks.map((t) => t.id)).toEqual([ID_B, ID_A]);
    });
});

describe("moveTask", () => {
    const ID_D = "00000000-0000-4000-8000-00000000000d";
    const list = (...orders: number[]) =>
        [ID_A, ID_B, ID_C, ID_D]
            .slice(0, orders.length)
            .map((id, i) => createTask(id, id, i, orders[i]));
    const ids = (tasks: Task[]) => sortTasks(tasks).map((t) => t.id);
    const apply = (tasks: Task[], changed: Task[]) =>
        tasks.map((t) => changed.find((c) => c.id === t.id) ?? t);

    it("moves a task down between its new neighbors and changes only that task", () => {
        const tasks = list(10, 20, 30, 40);
        const changed = moveTask(tasks, ID_A, 2, 99);
        expect(changed).toEqual([{ ...tasks[0], order: 35, updatedAt: 99 }]);
        expect(ids(apply(tasks, changed))).toEqual([ID_B, ID_C, ID_A, ID_D]);
    });

    it("moves a task to the top and to the bottom", () => {
        const tasks = list(10, 20, 30);
        expect(ids(apply(tasks, moveTask(tasks, ID_C, 0, 99)))).toEqual([ID_C, ID_A, ID_B]);
        expect(ids(apply(tasks, moveTask(tasks, ID_A, 2, 99)))).toEqual([ID_B, ID_C, ID_A]);
    });

    it("clamps the index and ignores a move to the same place or an unknown ID", () => {
        const tasks = list(10, 20, 30);
        expect(ids(apply(tasks, moveTask(tasks, ID_A, 99, 1)))).toEqual([ID_B, ID_C, ID_A]);
        expect(ids(apply(tasks, moveTask(tasks, ID_C, -5, 1)))).toEqual([ID_C, ID_A, ID_B]);
        expect(moveTask(tasks, ID_B, 1, 1)).toEqual([]);
        expect(moveTask(tasks, "missing", 0, 1)).toEqual([]);
    });

    it("numbers the list again when the neighbors have equal order", () => {
        const tasks = list(5, 5, 5);
        const changed = moveTask(tasks, ID_C, 1, 99);
        expect(ids(apply(tasks, changed))).toEqual([ID_A, ID_C, ID_B]);
        expect(changed.map((t) => [t.id, t.order])).toEqual([
            [ID_A, 0],
            [ID_C, 1],
            [ID_B, 2],
        ]);
    });

    it("keeps working after many moves into the same gap", () => {
        let tasks = list(0, 1, 2);
        for (let i = 0; i < 200; i++) {
            const order = ids(tasks);
            const last = order[order.length - 1]!;
            tasks = apply(tasks, moveTask(sortTasks(tasks), last, 1, i));
            expect(ids(tasks)[1]).toBe(last);
        }
    });
});

describe("parseTask", () => {
    const valid = createTask("Buy milk", ID_A, 100);

    it("accepts a valid task and drops extra fields", () => {
        expect(parseTask({ ...valid, extra: true })).toEqual(valid);
    });

    it.each([
        ["null", null],
        ["an array", [valid]],
        ["a malformed ID", { ...valid, id: "not-a-uuid" }],
        ["a number as text", { ...valid, text: 5 }],
        ["empty text", { ...valid, text: "   " }],
        ["untrimmed text", { ...valid, text: " x " }],
        ["text over the limit", { ...valid, text: "a".repeat(MAX_TASK_LENGTH + 1) }],
        ["a string as completed", { ...valid, completed: "yes" }],
        ["a negative timestamp", { ...valid, createdAt: -1 }],
        ["a fractional timestamp", { ...valid, updatedAt: 1.5 }],
        ["completed without completedAt", { ...valid, completed: true }],
        ["active with completedAt", { ...valid, completedAt: 5 }],
        ["a string as order", { ...valid, order: "1" }],
        ["an infinite order", { ...valid, order: Infinity }],
    ])("rejects %s", (_name, value) => {
        expect(parseTask(value)).toBeNull();
    });

    it("uses createdAt when order is missing, as in schema 1 data", () => {
        const old: Record<string, unknown> = { ...valid };
        delete old.order;
        expect(parseTask({ ...old, createdAt: 42 })).toEqual({
            ...valid,
            createdAt: 42,
            order: 42,
        });
        expect(parseTask({ ...valid, order: -2.5 })).toEqual({ ...valid, order: -2.5 });
    });

    it("checks ID format", () => {
        expect(isValidTaskId(ID_A)).toBe(true);
        expect(isValidTaskId(ID_A.toUpperCase())).toBe(true);
        expect(isValidTaskId(`${ID_A}x`)).toBe(false);
        expect(isValidTaskId(42)).toBe(false);
    });
});
