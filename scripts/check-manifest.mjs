// Checks each built manifest against Rivo's privacy promise:
//   node scripts/check-manifest.mjs .output/chrome-mv3 .output/firefox-mv3
// Any extra permission, host access or background code fails the build.
import { readFile } from "node:fs/promises";
import path from "node:path";

const FORBIDDEN_KEYS = [
    "host_permissions",
    "optional_permissions",
    "optional_host_permissions",
    "content_scripts",
    "background",
    "externally_connectable",
    "web_accessible_resources",
    "content_security_policy",
    "action",
    "browser_action",
];

const dirs = process.argv.slice(2);
if (dirs.length === 0) {
    console.error("Usage: node scripts/check-manifest.mjs <build dir>...");
    process.exit(2);
}

let failed = false;
for (const dir of dirs) {
    const file = path.join(dir, "manifest.json");
    const manifest = JSON.parse(await readFile(file, "utf8"));
    const problems = [];

    if (manifest.manifest_version !== 3)
        problems.push(`manifest_version is ${manifest.manifest_version}, not 3`);
    if (JSON.stringify(manifest.permissions) !== JSON.stringify(["storage"])) {
        problems.push(
            `permissions are ${JSON.stringify(manifest.permissions)}, expected ["storage"]`,
        );
    }
    for (const key of FORBIDDEN_KEYS) {
        if (key in manifest) problems.push(`unexpected key "${key}"`);
    }
    if (manifest.chrome_url_overrides?.newtab !== "newtab.html")
        problems.push("no newtab override");

    const gecko = manifest.browser_specific_settings?.gecko;
    if (dir.includes("firefox")) {
        if (!gecko?.id) problems.push("Firefox build has no gecko id");
        if (JSON.stringify(gecko?.data_collection_permissions?.required) !== '["none"]') {
            problems.push(
                'Firefox build must declare data_collection_permissions.required = ["none"]',
            );
        }
    } else if (manifest.browser_specific_settings) {
        problems.push("browser_specific_settings belongs only in the Firefox build");
    }

    if (problems.length > 0) {
        failed = true;
        console.error(`✗ ${file}`);
        for (const problem of problems) console.error(`  - ${problem}`);
    } else {
        console.log(`✓ ${file}: permissions ["storage"], newtab override only`);
    }
}

process.exit(failed ? 1 : 0);
