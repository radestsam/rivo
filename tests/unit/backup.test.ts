import { describe, expect, it } from "vitest";
import {
    backupFilename,
    createBackup,
    MAX_BACKUP_BYTES,
    parseBackup,
    serializeBackup,
} from "../../src/features/backup/backup";
import { createTask, setTaskCompleted } from "../../src/domain/task";

const tasks = [
    createTask("بررسی مستندات پروژه", "00000000-0000-4000-8000-000000000001", 1000),
    setTaskCompleted(
        createTask("Ship v1", "00000000-0000-4000-8000-000000000002", 1000),
        true,
        2000,
    ),
];
const settings = { language: "fa", theme: "dark", showCompleted: false } as const;
const now = new Date("2026-12-03T08:00:00.000Z");

const validJson = () => serializeBackup(createBackup(tasks, settings, now));
const withChange = (change: (data: Record<string, unknown>) => void) => {
    const data = JSON.parse(validJson()) as Record<string, unknown>;
    change(data);
    return JSON.stringify(data);
};

describe("backup", () => {
    it("round-trips tasks and settings", () => {
        const result = parseBackup(validJson());
        expect(result).toEqual({ ok: true, backup: createBackup(tasks, settings, now) });
    });

    it("names the file after the local date", () => {
        expect(backupFilename(new Date(2026, 11, 3, 23, 59))).toBe("rivo-backup-2026-12-03.json");
    });

    it("includes the format identifier and schema version", () => {
        expect(JSON.parse(validJson())).toMatchObject({ format: "rivo-backup", schemaVersion: 1 });
    });

    it("rejects text that is not JSON", () => {
        expect(parseBackup("{oops")).toEqual({ ok: false, error: "invalid-json" });
    });

    it("rejects other JSON files", () => {
        expect(parseBackup("[]")).toEqual({ ok: false, error: "wrong-format" });
        expect(parseBackup('{"format":"other"}')).toEqual({ ok: false, error: "wrong-format" });
    });

    it("rejects other schema versions", () => {
        expect(parseBackup(withChange((d) => (d.schemaVersion = 2)))).toEqual({
            ok: false,
            error: "unsupported-version",
        });
        expect(parseBackup(withChange((d) => (d.schemaVersion = "1")))).toEqual({
            ok: false,
            error: "unsupported-version",
        });
    });

    it.each([
        [
            "bad settings",
            (d: Record<string, unknown>) => (d.settings = { language: "de", theme: "dark" }),
        ],
        ["missing tasks", (d: Record<string, unknown>) => delete d.tasks],
        ["a bad date", (d: Record<string, unknown>) => (d.exportedAt = "yesterday")],
        [
            "a malformed ID",
            (d: Record<string, unknown>) => ((d.tasks as { id: string }[])[0]!.id = "x"),
        ],
        [
            "a wrong field type",
            (d: Record<string, unknown>) =>
                ((d.tasks as { completed: unknown }[])[0]!.completed = 1),
        ],
        [
            "duplicate IDs",
            (d: Record<string, unknown>) => {
                const list = d.tasks as unknown[];
                list.push(list[0]);
            },
        ],
    ])("rejects %s", (_name, change) => {
        expect(parseBackup(withChange(change))).toEqual({ ok: false, error: "invalid-data" });
    });

    it("rejects files over the size limit", () => {
        expect(parseBackup(" ".repeat(MAX_BACKUP_BYTES + 1))).toEqual({
            ok: false,
            error: "too-large",
        });
    });

    it("accepts settings without showCompleted, from older backups", () => {
        const json = withChange((d) => (d.settings = { language: "fa", theme: "dark" }));
        const result = parseBackup(json);
        expect(result.ok && result.backup.settings).toEqual({
            language: "fa",
            theme: "dark",
            showCompleted: true,
        });
    });

    it("rejects a showCompleted that is not a boolean", () => {
        const json = withChange(
            (d) => (d.settings = { language: "fa", theme: "dark", showCompleted: "no" }),
        );
        expect(parseBackup(json)).toEqual({ ok: false, error: "invalid-data" });
    });

    it("accepts a large valid backup", () => {
        const many = Array.from({ length: 2000 }, (_, i) =>
            createTask(`Task ${i}`, `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`, i),
        );
        const result = parseBackup(serializeBackup(createBackup(many, settings, now)));
        expect(result.ok && result.backup.tasks.length).toBe(2000);
    });
});
