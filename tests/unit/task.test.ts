import { describe, expect, it } from "vitest";
import {
    createTask,
    editTask,
    isValidTaskId,
    MAX_TASK_LENGTH,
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
        });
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
    const task = (id: string, createdAt: number, completedAt: number | null): Task => ({
        id,
        text: id,
        completed: completedAt !== null,
        createdAt,
        updatedAt: createdAt,
        completedAt,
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
    ])("rejects %s", (_name, value) => {
        expect(parseTask(value)).toBeNull();
    });

    it("checks ID format", () => {
        expect(isValidTaskId(ID_A)).toBe(true);
        expect(isValidTaskId(ID_A.toUpperCase())).toBe(true);
        expect(isValidTaskId(`${ID_A}x`)).toBe(false);
        expect(isValidTaskId(42)).toBe(false);
    });
});
