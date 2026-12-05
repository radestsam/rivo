import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium, expect, test, type BrowserContext } from "@playwright/test";

const extensionPath = path.resolve(".output/chrome-mv3");

/** Starts Chromium with Rivo loaded and records every request that leaves the browser. */
async function launch(userDataDir: string, remoteRequests: string[]): Promise<BrowserContext> {
    const context = await chromium.launchPersistentContext(userDataDir, {
        channel: "chromium",
        args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`],
    });
    context.on("request", (request) => {
        if (!/^(chrome-extension|chrome|data|blob):/.test(request.url()))
            remoteRequests.push(request.url());
    });
    return context;
}

test("New Tab shows Rivo, keeps tasks across restarts and makes no remote requests", async () => {
    const userDataDir = await mkdtemp(path.join(tmpdir(), "rivo-e2e-"));
    const remoteRequests: string[] = [];
    try {
        let context = await launch(userDataDir, remoteRequests);

        let page = await context.newPage();
        await page.goto("chrome://newtab/");
        await expect(page.getByRole("heading", { name: "Rivo" })).toBeVisible();

        const input = page.getByRole("textbox", { name: "New task" });
        await input.fill("Buy milk");
        await input.press("Enter");
        await input.fill("ارسال API به سرور");
        await input.press("Enter");
        await expect(page.getByRole("checkbox", { name: "Buy milk" })).toBeVisible();
        await expect(page.getByText("2 tasks left")).toBeVisible();

        await page.getByRole("checkbox", { name: "Buy milk" }).check();
        await expect(page.getByText("1 task left")).toBeVisible();

        // A second New Tab page sees changes from the first.
        const second = await context.newPage();
        await second.goto("chrome://newtab/");
        await expect(second.getByRole("checkbox", { name: "Buy milk" })).toBeChecked();
        await page.getByRole("textbox", { name: "New task" }).fill("From page one");
        await page.getByRole("textbox", { name: "New task" }).press("Enter");
        await expect(second.getByRole("checkbox", { name: "From page one" })).toBeVisible();

        // Drag "From page one" above the Persian task with the mouse.
        const activeTexts = (p: typeof page) => p.locator("main > .task-list .task-text");
        await expect(activeTexts(page)).toHaveText(["ارسال API به سرور", "From page one"]);
        const handle = page.getByRole("button", { name: "Move: From page one" });
        const target = page.getByRole("checkbox", { name: "ارسال API به سرور" });
        await handle.hover();
        await page.mouse.down();
        const box = await target.boundingBox();
        if (!box) throw new Error("No box for the target row");
        await page.mouse.move(box.x + box.width / 2, box.y - 10, { steps: 8 });
        await page.mouse.up();
        await expect(activeTexts(page)).toHaveText(["From page one", "ارسال API به سرور"]);
        await expect(activeTexts(second)).toHaveText(["From page one", "ارسال API به سرور"]);

        // Restart the browser with the same profile.
        await context.close();
        context = await launch(userDataDir, remoteRequests);
        page = await context.newPage();
        await page.goto("chrome://newtab/");
        await expect(page.getByRole("checkbox", { name: "Buy milk" })).toBeChecked();
        await expect(page.getByRole("checkbox", { name: "ارسال API به سرور" })).not.toBeChecked();
        await expect(page.locator("main > .task-list .task-text")).toHaveText([
            "From page one",
            "ارسال API به سرور",
        ]);
        await context.close();

        expect(remoteRequests).toEqual([]);
    } finally {
        await rm(userDataDir, { recursive: true, force: true });
    }
});
