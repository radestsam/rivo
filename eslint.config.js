import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
    { ignores: [".output/", ".wxt/", "node_modules/", "playwright-report/", "test-results/"] },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
        languageOptions: { globals: { ...globals.browser, ...globals.node } },
        rules: {
            "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
            // Task text must always render as text. See PRIVACY.md and docs/architecture.md.
            "no-restricted-syntax": [
                "error",
                {
                    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
                    message: "Render user text as text, never as HTML.",
                },
            ],
            "no-restricted-globals": [
                "error",
                { name: "fetch", message: "Rivo makes no network requests." },
                { name: "XMLHttpRequest", message: "Rivo makes no network requests." },
                { name: "WebSocket", message: "Rivo makes no network requests." },
                { name: "EventSource", message: "Rivo makes no network requests." },
            ],
        },
    },
    {
        files: ["src/domain/**"],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    patterns: [
                        {
                            group: ["wxt", "wxt/*"],
                            message: "The domain layer must not use browser APIs.",
                        },
                    ],
                },
            ],
        },
    },
    prettier,
);
