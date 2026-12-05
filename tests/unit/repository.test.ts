import { describe, expect, it, vi } from "vitest";
import { createTask } from "../../src/domain/task";
import { createSettingsRepository } from "../../src/features/settings/settings-repository";
import { createTaskRepository } from "../../src/features/tasks/task-repository";
import { ensureSchema, NewerSchemaError } from "../../src/platform/storage/schema";
import { createMemoryStorageArea } from "../../src/platform/storage/storage-area";

const ID_A = "00000000-0000-4000-8000-00000000000a";
const ID_B = "00000000-0000-4000-8000-00000000000b";
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("task repository", () => {
    it("stores each task under its own key", async () => {
        const area = createMemoryStorageArea();
        const repo = createTaskRepository(area);
        await repo.saveTask(createTask("a", ID_A, 1));
        await repo.saveTask(createTask("b", ID_B, 2));
        expect([...area.data.keys()].sort()).toEqual([`task:${ID_A}`, `task:${ID_B}`]);
        await repo.deleteTask(ID_A);
        expect((await repo.listTasks()).map((t) => t.id)).toEqual([ID_B]);
    });

    it("skips malformed records without deleting them", async () => {
        const area = createMemoryStorageArea({
            [`task:${ID_A}`]: createTask("ok", ID_A, 1),
            [`task:${ID_B}`]: { id: ID_B, text: 42 },
            "task:mismatch": createTask("wrong key", ID_B, 1),
            "settings:v1": { language: "fa", theme: "dark" },
        });
        const repo = createTaskRepository(area);
        expect((await repo.listTasks()).map((t) => t.text)).toEqual(["ok"]);
        expect(area.data.has(`task:${ID_B}`)).toBe(true);
    });

    it("notifies subscribers of task changes only", async () => {
        const area = createMemoryStorageArea();
        const repo = createTaskRepository(area);
        const listener = vi.fn();
        const unsubscribe = repo.subscribe(listener);
        await area.set({ "settings:v1": { language: "en", theme: "light" } });
        await flush();
        expect(listener).not.toHaveBeenCalled();
        await repo.saveTask(createTask("a", ID_A, 1));
        await flush();
        expect(listener).toHaveBeenCalledWith([createTask("a", ID_A, 1)]);
        unsubscribe();
        await repo.deleteTask(ID_A);
        await flush();
        expect(listener).toHaveBeenCalledTimes(1);
    });

    it("replaceAll leaves exactly the given tasks", async () => {
        const area = createMemoryStorageArea({ [`task:${ID_A}`]: createTask("old", ID_A, 1) });
        const repo = createTaskRepository(area);
        await repo.replaceAll([createTask("new", ID_B, 2)]);
        expect(await repo.listTasks()).toEqual([createTask("new", ID_B, 2)]);
    });

    it("replaceAll removes nothing when the write fails", async () => {
        const area = createMemoryStorageArea({ [`task:${ID_A}`]: createTask("old", ID_A, 1) });
        const repo = createTaskRepository(area);
        area.failNextWrite(new Error("QUOTA_BYTES quota exceeded"));
        await expect(repo.replaceAll([createTask("new", ID_B, 2)])).rejects.toThrow("QUOTA");
        expect(await repo.listTasks()).toEqual([createTask("old", ID_A, 1)]);
    });
});

describe("settings repository", () => {
    it("returns defaults when nothing is stored", async () => {
        const repo = createSettingsRepository(createMemoryStorageArea());
        expect(await repo.getSettings()).toEqual({
            language: "en",
            theme: "system",
            showCompleted: true,
        });
    });

    it("repairs broken fields with defaults", async () => {
        const repo = createSettingsRepository(
            createMemoryStorageArea({ "settings:v1": { language: "fa", theme: "neon" } }),
        );
        expect(await repo.getSettings()).toEqual({
            language: "fa",
            theme: "system",
            showCompleted: true,
        });
    });

    it("saves and notifies", async () => {
        const area = createMemoryStorageArea();
        const repo = createSettingsRepository(area);
        const listener = vi.fn();
        repo.subscribe(listener);
        const next = { language: "fa", theme: "dark", showCompleted: false } as const;
        await repo.saveSettings(next);
        await flush();
        expect(listener).toHaveBeenCalledWith(next);
        expect(await repo.getSettings()).toEqual(next);
    });
});

describe("ensureSchema", () => {
    it("records version 2 on first run", async () => {
        const area = createMemoryStorageArea();
        await ensureSchema(area);
        expect(area.data.get("meta:schemaVersion")).toBe(2);
    });

    it("refuses data from a newer schema and leaves it alone", async () => {
        const area = createMemoryStorageArea({ "meta:schemaVersion": 3 });
        await expect(ensureSchema(area)).rejects.toBeInstanceOf(NewerSchemaError);
        expect(area.data.get("meta:schemaVersion")).toBe(3);
    });

    it("migrates schema 1: order becomes createdAt, completed tasks stay shown", async () => {
        const oldA: Record<string, unknown> = { ...createTask("a", ID_A, 7) };
        delete oldA.order;
        const area = createMemoryStorageArea({
            "meta:schemaVersion": 1,
            [`task:${ID_A}`]: oldA,
            [`task:${ID_B}`]: { id: ID_B, text: 42 },
            "settings:v1": { language: "fa", theme: "dark" },
        });
        await ensureSchema(area);
        expect(area.data.get(`task:${ID_A}`)).toEqual({ ...oldA, order: 7 });
        expect(area.data.get(`task:${ID_B}`)).toEqual({ id: ID_B, text: 42 });
        expect(area.data.get("settings:v1")).toEqual({
            language: "fa",
            theme: "dark",
            showCompleted: true,
        });
        expect(area.data.get("meta:schemaVersion")).toBe(2);
    });

    it("keeps version 1 when the migration write fails, so it runs again", async () => {
        const oldA: Record<string, unknown> = { ...createTask("a", ID_A, 7) };
        delete oldA.order;
        const area = createMemoryStorageArea({ "meta:schemaVersion": 1, [`task:${ID_A}`]: oldA });
        area.failNextWrite();
        await expect(ensureSchema(area)).rejects.toThrow();
        expect(area.data.get("meta:schemaVersion")).toBe(1);
        await ensureSchema(area);
        expect(area.data.get(`task:${ID_A}`)).toEqual({ ...oldA, order: 7 });
    });
});
