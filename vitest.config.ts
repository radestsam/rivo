import preact from "@preact/preset-vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
    plugins: [preact()],
    define: { __APP_VERSION__: JSON.stringify("0.0.0-test") },
    test: {
        environment: "jsdom",
        globals: true,
        include: ["tests/unit/**/*.test.ts", "tests/components/**/*.test.tsx"],
        setupFiles: ["tests/setup.ts"],
    },
});
