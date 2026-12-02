import { defineConfig } from "@playwright/test";

// Loads the production Chrome build from .output/chrome-mv3. Run `pnpm build` first.
export default defineConfig({
    testDir: "tests/e2e",
    timeout: 30_000,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [["github"], ["list"]] : "list",
    use: { trace: "retain-on-failure" },
});
