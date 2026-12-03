import { readFileSync } from "node:fs";
import preact from "@preact/preset-vite";
import { defineConfig } from "wxt";

const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as {
    version: string;
};

// See docs/architecture.md. Rivo needs only `storage` and the New Tab override,
// which WXT adds from the `newtab` entrypoint. CI checks the permission list.
export default defineConfig({
    manifestVersion: 3,
    manifest: ({ browser }) => ({
        name: "__MSG_extName__",
        description: "__MSG_extDescription__",
        default_locale: "en",
        permissions: ["storage"],
        ...(browser === "firefox" && {
            browser_specific_settings: {
                gecko: {
                    id: "rivo@radestsam.github.io",
                    strict_min_version: "140.0",
                    // Rivo collects no data. Firefox shows this on install.
                    data_collection_permissions: { required: ["none"] },
                },
            },
        }),
    }),
    zip: {
        artifactTemplate: "rivo-{{version}}-{{browser}}.zip",
        sourcesTemplate: "rivo-{{version}}-sources.zip",
    },
    vite: () => ({
        plugins: [preact()],
        define: { __APP_VERSION__: JSON.stringify(pkg.version) },
    }),
});
