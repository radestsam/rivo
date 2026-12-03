// Renders assets/icon.svg to the PNG sizes the browsers use:
//   node scripts/render-icons.mjs
// Needs the Playwright Chromium build (pnpm exec playwright install chromium).
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const svg = await readFile(new URL("../assets/icon.svg", import.meta.url), "utf8");
const outDir = new URL("../public/icon/", import.meta.url);
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
try {
    for (const size of [16, 32, 48, 128]) {
        const page = await browser.newPage({ viewport: { width: size, height: size } });
        const sized = svg.replace('width="128" height="128"', `width="${size}" height="${size}"`);
        await page.setContent(`<style>html,body{margin:0;background:transparent}</style>${sized}`);
        await page.screenshot({
            path: new URL(`${size}.png`, outDir).pathname,
            omitBackground: true,
        });
        await page.close();
    }
} finally {
    await browser.close();
}
