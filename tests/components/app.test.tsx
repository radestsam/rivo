import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../../src/app/App";
import type { AppServices } from "../../src/app/services";
import { createTask, setTaskCompleted } from "../../src/domain/task";
import { createBackup, serializeBackup } from "../../src/features/backup/backup";
import { createMemoryStorageArea } from "../../src/platform/storage/storage-area";

let idCounter = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++idCounter).padStart(12, "0")}`;

function setup(initial: Record<string, unknown> = {}) {
    const storage = createMemoryStorageArea(initial);
    let clock = 1_000;
    const download = vi.fn();
    const services: AppServices = {
        storage,
        now: () => (clock += 1_000),
        newId: nextId,
        version: "1.2.3",
        download,
    };
    render(<App services={services} />);
    return { storage, download };
}

const input = (name = "New task") => screen.findByRole("textbox", { name });

async function addTask(text: string, inputName?: string) {
    const field = await input(inputName);
    fireEvent.input(field, { target: { value: text } });
    fireEvent.submit(field.closest("form")!);
    await screen.findByRole("checkbox", { name: text.trim() });
}

/** The text of each active task, in display order. */
function activeTexts(): string[] {
    const list = document.querySelector("main > .task-list");
    return Array.from(list?.querySelectorAll(".task-text") ?? [], (el) => el.textContent ?? "");
}

async function storedTasks(storage: { getAll(): Promise<Record<string, unknown>> }) {
    const all = await storage.getAll();
    return Object.entries(all)
        .filter(([key]) => key.startsWith("task:"))
        .map(([, value]) => value as { text: string; order: number });
}

beforeEach(() => {
    idCounter = 0;
});

afterEach(() => {
    vi.useRealTimers();
});

describe("tasks", () => {
    it("shows the empty state", async () => {
        setup();
        expect(await screen.findByText("Nothing here yet. Add a task.")).toBeInTheDocument();
    });

    it("adds a task on Enter, saves it and clears the input", async () => {
        const { storage } = setup();
        await addTask("  Buy milk  ");
        expect(await input()).toHaveValue("");
        expect(storage.data.get(`task:${"00000000-0000-4000-8000-000000000001"}`)).toMatchObject({
            text: "Buy milk",
        });
        expect(screen.getByText("1 task left")).toBeInTheDocument();
    });

    it("ignores whitespace-only input", async () => {
        const { storage } = setup();
        const field = await input();
        fireEvent.input(field, { target: { value: "    " } });
        fireEvent.submit(field.closest("form")!);
        await Promise.resolve();
        expect([...storage.data.keys()].filter((k) => k.startsWith("task:"))).toEqual([]);
    });

    it("keeps the input when the save fails", async () => {
        const { storage } = setup();
        const field = await input();
        await screen.findByText("Nothing here yet. Add a task.");
        storage.failNextWrite();
        fireEvent.input(field, { target: { value: "Keep me" } });
        fireEvent.submit(field.closest("form")!);
        expect(await screen.findByRole("alert")).toHaveTextContent("Could not save.");
        expect(field).toHaveValue("Keep me");
    });

    it("shows a message for text over 500 characters", async () => {
        setup();
        const field = await input();
        fireEvent.input(field, { target: { value: "a".repeat(501) } });
        expect(screen.getByRole("alert")).toHaveTextContent("up to 500 characters");
        expect(field).toHaveValue("a".repeat(501));
    });

    it("completes and restores a task, updating the count", async () => {
        setup();
        await addTask("Write report");
        await addTask("Call bank");
        expect(screen.getByText("2 tasks left")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("checkbox", { name: "Write report" }));
        const box = await screen.findByRole("checkbox", { name: "Write report" });
        await waitFor(() => expect(box).toBeChecked());
        expect(screen.getByText("1 task left")).toBeInTheDocument();
        const completed = screen.getByRole("region", { name: "Completed" });
        expect(within(completed).getByRole("checkbox", { name: "Write report" })).toBeChecked();

        fireEvent.click(box);
        await waitFor(() =>
            expect(screen.getByRole("checkbox", { name: "Write report" })).not.toBeChecked(),
        );
        expect(screen.getByText("2 tasks left")).toBeInTheDocument();
    });

    it("says all done when every task is complete", async () => {
        setup();
        await addTask("Only task");
        fireEvent.click(screen.getByRole("checkbox", { name: "Only task" }));
        expect(await screen.findByText("All done.")).toBeInTheDocument();
    });

    it("edits on Enter and cancels on Escape", async () => {
        setup();
        await addTask("Draft");
        fireEvent.click(screen.getByRole("button", { name: "Edit: Draft" }));
        const editor = screen.getByRole("textbox", { name: "Edit task" });
        expect(editor).toHaveFocus();

        fireEvent.input(editor, { target: { value: "Final" } });
        fireEvent.keyDown(editor, { key: "Enter" });
        expect(await screen.findByRole("button", { name: "Edit: Final" })).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Edit: Final" }));
        const again = screen.getByRole("textbox", { name: "Edit task" });
        fireEvent.input(again, { target: { value: "Discarded" } });
        fireEvent.keyDown(again, { key: "Escape" });
        expect(await screen.findByRole("button", { name: "Edit: Final" })).toBeInTheDocument();
    });

    it("saves on blur, but keeps the original when the edit is empty", async () => {
        setup();
        await addTask("Original");
        fireEvent.click(screen.getByRole("button", { name: "Edit: Original" }));
        const editor = screen.getByRole("textbox", { name: "Edit task" });
        fireEvent.input(editor, { target: { value: "   " } });
        fireEvent.blur(editor);
        expect(await screen.findByRole("button", { name: "Edit: Original" })).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Edit: Original" }));
        const second = screen.getByRole("textbox", { name: "Edit task" });
        fireEvent.input(second, { target: { value: "Changed" } });
        fireEvent.blur(second);
        expect(await screen.findByRole("button", { name: "Edit: Changed" })).toBeInTheDocument();
    });

    it("deletes with Undo that restores the same task", async () => {
        const { storage } = setup();
        await addTask("Temporary");
        const key = "task:00000000-0000-4000-8000-000000000001";
        const before = storage.data.get(key);

        fireEvent.click(screen.getByRole("button", { name: "Delete: Temporary" }));
        const undo = await screen.findByRole("button", { name: "Undo" });
        await waitFor(() => expect(undo).toHaveFocus());
        expect(storage.data.has(key)).toBe(false);

        fireEvent.click(undo);
        expect(await screen.findByRole("checkbox", { name: "Temporary" })).toBeInTheDocument();
        await waitFor(() => expect(storage.data.get(key)).toEqual(before));
    });

    it("removes the Undo offer after 5 seconds", async () => {
        setup();
        await addTask("Gone");
        vi.useFakeTimers();
        fireEvent.click(screen.getByRole("button", { name: "Delete: Gone" }));
        await act(async () => {
            await vi.advanceTimersByTimeAsync(0);
        });
        // Move focus out of the message so its timer runs.
        (await input()).focus();
        // Preact runs effects on the next frame, so let the timer start first.
        await act(async () => {
            await vi.advanceTimersByTimeAsync(100);
        });
        expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
        await act(async () => {
            await vi.advanceTimersByTimeAsync(5_000);
        });
        expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    });

    it("has no move handle for a single task or a completed task", async () => {
        setup();
        await addTask("Alone");
        expect(screen.queryByRole("button", { name: "Move: Alone" })).toBeNull();
        await addTask("Second");
        expect(screen.getByRole("button", { name: "Move: Alone" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("checkbox", { name: "Second" }));
        await waitFor(() => expect(screen.queryByRole("button", { name: /^Move:/ })).toBeNull());
    });

    it("moves a task with the arrow keys, saves the order and keeps focus", async () => {
        const { storage } = setup();
        await addTask("One");
        await addTask("Two");
        await addTask("Three");
        const handle = screen.getByRole("button", { name: "Move: Three" });
        fireEvent.keyDown(handle, { key: "ArrowUp" });
        await waitFor(() => expect(activeTexts()).toEqual(["One", "Three", "Two"]));
        await waitFor(() =>
            expect(screen.getByRole("button", { name: "Move: Three" })).toHaveFocus(),
        );
        fireEvent.keyDown(screen.getByRole("button", { name: "Move: Three" }), { key: "ArrowUp" });
        await waitFor(() => expect(activeTexts()).toEqual(["Three", "One", "Two"]));
        // At the top, ArrowUp does nothing.
        fireEvent.keyDown(screen.getByRole("button", { name: "Move: Three" }), { key: "ArrowUp" });
        expect(activeTexts()).toEqual(["Three", "One", "Two"]);

        const orders = (await storedTasks(storage)).map((t) => [t.text, t.order]);
        const sorted = [...orders].sort((a, b) => Number(a[1]) - Number(b[1]));
        expect(sorted.map((o) => o[0])).toEqual(["Three", "One", "Two"]);
    });

    it("moves a task by dragging its handle", async () => {
        setup();
        await addTask("One");
        await addTask("Two");
        await addTask("Three");
        // jsdom has no layout: give each row a 40 px box, one under the other.
        const rows = screen.getAllByRole("listitem");
        rows.forEach((row, i) => {
            row.getBoundingClientRect = () => new DOMRect(0, i * 40, 300, 40);
        });
        const handle = screen.getByRole("button", { name: "Move: One" });
        fireEvent.pointerDown(handle, { pointerId: 1, button: 0, clientY: 20 });
        fireEvent.pointerMove(handle, { pointerId: 1, clientY: 70 });
        expect(rows[1]).toHaveStyle({ transform: "translateY(-40px)" });
        fireEvent.pointerMove(handle, { pointerId: 1, clientY: 110 });
        fireEvent.pointerUp(handle, { pointerId: 1, clientY: 110 });
        await waitFor(() => expect(activeTexts()).toEqual(["Two", "Three", "One"]));
    });

    it("puts the old order back when the move cannot be saved", async () => {
        const { storage } = setup();
        await addTask("One");
        await addTask("Two");
        storage.failNextWrite();
        fireEvent.keyDown(screen.getByRole("button", { name: "Move: Two" }), { key: "ArrowUp" });
        expect(await screen.findByRole("alert")).toHaveTextContent("Could not save.");
        expect(activeTexts()).toEqual(["One", "Two"]);
    });

    it("keeps a new task at the end after a move", async () => {
        setup();
        await addTask("One");
        await addTask("Two");
        fireEvent.keyDown(screen.getByRole("button", { name: "Move: One" }), { key: "ArrowDown" });
        await waitFor(() => expect(activeTexts()).toEqual(["Two", "One"]));
        await addTask("Three");
        expect(activeTexts()).toEqual(["Two", "One", "Three"]);
    });

    it("renders task text as text, never HTML", async () => {
        setup();
        await addTask("<img src=x onerror=alert(1)>");
        expect(document.querySelector("main img")).toBeNull();
    });

    it("gives task text automatic direction", async () => {
        setup();
        await addTask("ارسال API به سرور");
        expect(screen.getByRole("button", { name: "Edit: ارسال API به سرور" })).toHaveAttribute(
            "dir",
            "auto",
        );
    });

    it("shows changes made by another New Tab page", async () => {
        const { storage } = setup();
        await screen.findByText("Nothing here yet. Add a task.");
        const task = createTask("From another tab", nextId(), 5);
        await act(() => storage.set({ [`task:${task.id}`]: task }));
        expect(
            await screen.findByRole("checkbox", { name: "From another tab" }),
        ).toBeInTheDocument();
    });
});

describe("tab title and shortcuts", () => {
    it("shows the number of open tasks in the tab title", async () => {
        setup();
        await screen.findByText("Nothing here yet. Add a task.");
        await waitFor(() => expect(document.title).toBe("Rivo - No open tasks"));
        await addTask("One");
        await waitFor(() => expect(document.title).toBe("Rivo - 1 task left"));
        await addTask("Two");
        await waitFor(() => expect(document.title).toBe("Rivo - 2 tasks left"));
        fireEvent.click(screen.getByRole("checkbox", { name: "One" }));
        fireEvent.click(screen.getByRole("checkbox", { name: "Two" }));
        await waitFor(() => expect(document.title).toBe("Rivo - No open tasks"));
    });

    it("uses Persian words and digits in the tab title", async () => {
        const task = createTask("کار", nextId(), 1);
        setup({ "settings:v1": { language: "fa", theme: "system" }, [`task:${task.id}`]: task });
        await waitFor(() => expect(document.title).toBe("ریوو - ۱ کار باقی‌مانده"));
    });

    it("focuses the new-task field on /", async () => {
        setup();
        const field = await input();
        fireEvent.keyDown(document.body, { key: "/", code: "Slash" });
        expect(field).toHaveFocus();
    });

    it("restores the last deleted task on Ctrl+Z", async () => {
        setup();
        await addTask("Oops");
        fireEvent.click(screen.getByRole("button", { name: "Delete: Oops" }));
        await screen.findByText("Task deleted.");
        // Preact runs effects on the next frame, so retry until the shortcut is live.
        await waitFor(() => {
            fireEvent.keyDown(document.body, { key: "z", ctrlKey: true });
            expect(screen.getByRole("checkbox", { name: "Oops" })).toBeInTheDocument();
        });
    });
});

describe("settings", () => {
    const openSettings = async () => {
        fireEvent.click(await screen.findByRole("button", { name: "Settings" }));
        return screen.getByRole("dialog");
    };

    it("switches to Persian and right-to-left, and saves the choice", async () => {
        const { storage } = setup();
        const dialog = await openSettings();
        fireEvent.click(within(dialog).getByLabelText("فارسی"));
        await waitFor(() => expect(document.documentElement).toHaveAttribute("dir", "rtl"));
        expect(document.documentElement).toHaveAttribute("lang", "fa");
        expect(screen.getByRole("button", { name: "تنظیمات" })).toBeInTheDocument();
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("ریوو");
        await waitFor(() =>
            expect(storage.data.get("settings:v1")).toEqual({
                language: "fa",
                theme: "system",
                showCompleted: true,
            }),
        );
    });

    it("hides and shows completed tasks, and saves the choice", async () => {
        const { storage } = setup();
        await addTask("Open");
        await addTask("Finished");
        fireEvent.click(screen.getByRole("checkbox", { name: "Finished" }));
        expect(await screen.findByRole("region", { name: "Completed" })).toBeInTheDocument();

        const dialog = await openSettings();
        fireEvent.click(within(dialog).getByLabelText("Hide"));
        await waitFor(() =>
            expect(screen.queryByRole("region", { name: "Completed", hidden: true })).toBeNull(),
        );
        await waitFor(() =>
            expect(storage.data.get("settings:v1")).toMatchObject({ showCompleted: false }),
        );
        expect(screen.getByText("1 task left", { exact: true })).toBeInTheDocument();

        fireEvent.click(within(dialog).getByLabelText("Show"));
        expect(
            await screen.findByRole("region", { name: "Completed", hidden: true }),
        ).toBeInTheDocument();
    });

    it("moves focus to the new-task field when a completed task leaves the list", async () => {
        setup({ "settings:v1": { language: "en", theme: "system", showCompleted: false } });
        await addTask("Done soon");
        fireEvent.click(screen.getByRole("checkbox", { name: "Done soon" }));
        await waitFor(() =>
            expect(screen.queryByRole("checkbox", { name: "Done soon" })).toBeNull(),
        );
        await waitFor(async () => expect(await input()).toHaveFocus());
        expect(screen.getByText("All done.")).toBeInTheDocument();
    });

    it("applies a saved theme", async () => {
        setup({ "settings:v1": { language: "en", theme: "dark" } });
        await waitFor(() => expect(document.documentElement).toHaveAttribute("data-theme", "dark"));
        const dialog = await openSettings();
        fireEvent.click(within(dialog).getByLabelText("System"));
        await waitFor(() => expect(document.documentElement).not.toHaveAttribute("data-theme"));
    });

    it("starts the empty new-task field on the right in Persian", async () => {
        setup({ "settings:v1": { language: "fa", theme: "system" } });
        const field = await input("کار جدید");
        expect(field).toHaveAttribute("dir", "rtl");
        expect(field).toHaveAttribute("placeholder", "چی در ذهن داری؟");
        fireEvent.input(field, { target: { value: "Review" } });
        expect(field).toHaveAttribute("dir", "auto");
    });

    it("shows Persian digits in the count", async () => {
        setup({ "settings:v1": { language: "fa", theme: "system" } });
        await addTask("یک", "کار جدید");
        await addTask("دو", "کار جدید");
        expect(screen.getByText("۲ کار باقی‌مانده")).toBeInTheDocument();
    });

    it("exports a backup file", async () => {
        const { download } = setup();
        await addTask("Backed up");
        const dialog = await openSettings();
        fireEvent.click(within(dialog).getByRole("button", { name: "Export data" }));
        const [filename, contents] = download.mock.calls[0] as [string, string];
        expect(filename).toMatch(/^rivo-backup-\d{4}-\d{2}-\d{2}\.json$/);
        expect(JSON.parse(contents)).toMatchObject({
            format: "rivo-backup",
            schemaVersion: 1,
            settings: { language: "en", theme: "system" },
            tasks: [{ text: "Backed up" }],
        });
    });

    const chooseFile = (dialog: HTMLElement, contents: string) => {
        const file = new File([contents], "backup.json", { type: "application/json" });
        fireEvent.change(within(dialog).getByTestId("import-file"), { target: { files: [file] } });
    };

    it("imports a backup only after confirmation, replacing local data", async () => {
        const { storage } = setup();
        await addTask("Old task");
        const imported = setTaskCompleted(createTask("Imported", nextId(), 1), true, 2);
        const backup = createBackup(
            [imported],
            { language: "en", theme: "light", showCompleted: true },
            new Date(),
        );

        const dialog = await openSettings();
        chooseFile(dialog, serializeBackup(backup));
        expect(
            await within(dialog).findByText("This file has 1 tasks and your settings."),
        ).toBeInTheDocument();
        expect(screen.getByRole("checkbox", { name: "Old task" })).toBeInTheDocument();

        fireEvent.click(within(dialog).getByRole("button", { name: "Replace my data" }));
        expect(await within(dialog).findByText("Imported 1 tasks.")).toBeInTheDocument();
        expect(screen.queryByRole("checkbox", { name: "Old task" })).toBeNull();
        expect(screen.getByRole("checkbox", { name: "Imported" })).toBeChecked();
        expect(storage.data.get("settings:v1")).toEqual({
            language: "en",
            theme: "light",
            showCompleted: true,
        });
    });

    it("rejects a malformed file and changes nothing", async () => {
        const { storage } = setup();
        await addTask("Keep me");
        const before = new Map(storage.data);
        const dialog = await openSettings();
        chooseFile(dialog, '{"format":"rivo-backup","schemaVersion":1,"tasks":"nope"}');
        expect(await within(dialog).findByRole("alert")).toHaveTextContent(
            "This backup is damaged.",
        );
        expect(storage.data).toEqual(before);
    });

    it("closes when the user clicks outside the dialog", async () => {
        setup();
        const dialog = (await openSettings()) as HTMLDialogElement;
        expect(dialog.open).toBe(true);
        // jsdom gives the dialog an empty box at 0,0, so 500,500 is outside it.
        fireEvent.mouseDown(dialog, { clientX: 500, clientY: 500 });
        fireEvent.click(dialog, { clientX: 500, clientY: 500 });
        await waitFor(() => expect(dialog.open).toBe(false));
    });

    it("stays open when a press starts inside and ends outside", async () => {
        setup();
        const dialog = (await openSettings()) as HTMLDialogElement;
        fireEvent.mouseDown(within(dialog).getByText("Version 1.2.3"));
        fireEvent.click(dialog, { clientX: 500, clientY: 500 });
        expect(dialog.open).toBe(true);
    });

    it("shows the version and privacy summary", async () => {
        setup();
        const dialog = await openSettings();
        expect(within(dialog).getByText("Version 1.2.3")).toBeInTheDocument();
        expect(
            within(dialog).getByRole("link", { name: "Read the privacy statement" }),
        ).toHaveAttribute("href", "https://github.com/radestsam/rivo/blob/main/PRIVACY.md");
    });
});

describe("loading", () => {
    it("refuses to touch data from a newer Rivo", async () => {
        const { storage } = setup({ "meta:schemaVersion": 99 });
        expect(await screen.findByRole("alert")).toHaveTextContent("newer version of Rivo");
        expect(storage.data.get("meta:schemaVersion")).toBe(99);
    });
});
