// Renders the social card images (1200x630) for the website, in English and
// Persian, with the bundled fonts. Run it after a change to the card text:
//
//   node scripts/render-og.mjs
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const root = resolve(import.meta.dirname, "..");
const font = (path) => pathToFileURL(join(root, "public/fonts", path)).href;
const icon = pathToFileURL(join(root, "public/icon/128.png")).href;

const cards = {
    en: {
        dir: "ltr",
        name: "Rivo",
        title: "A to-do list on every new tab. Nothing else.",
        crossed: ["Accounts", "Cloud sync", "Analytics", "Ads"],
    },
    fa: {
        dir: "rtl",
        name: "ریوو",
        title: "فهرست کارهایتان در هر زبانهٔ جدید. همین.",
        crossed: ["حساب کاربری", "همگام‌سازی ابری", "آمارگیری", "آگهی"],
    },
};

const page = (lang, card) => `<!doctype html>
<html lang="${lang}" dir="${card.dir}"><head><meta charset="utf-8"><style>
@font-face { font-family: Estedad; src: url("${font("estedad/Estedad-wght.woff2")}"); font-weight: 100 900; }
@font-face { font-family: "Noto Sans"; src: url("${font("noto-sans/NotoSans-wght-latin.woff2")}"); font-weight: 300 700; }
html, body { margin: 0; width: 1200px; height: 630px; background: #f5f5f5; color: #2a2a2a; }
body { box-sizing: border-box; padding: 72px 88px; font-family: Estedad, "Noto Sans", sans-serif;
  display: flex; flex-direction: column; justify-content: space-between;
  border-block-end: 14px solid #00a693; }
.brand { display: flex; align-items: center; gap: 18px; font-size: 40px; font-weight: 700; }
.brand img { width: 56px; height: 56px; }
h1 { margin: 0; max-width: 900px; font-size: 76px; font-weight: 800; line-height: ${lang === "fa" ? 1.35 : 1.05};
  letter-spacing: ${lang === "fa" ? 0 : "-0.025em"}; }
ul { display: flex; gap: 40px; margin: 0; padding: 0; list-style: none; }
li { position: relative; color: #5e5e5e; opacity: .55; font-size: 40px; font-weight: 800; }
li::after { content: ""; position: absolute; inset-inline: -4px; top: ${lang === "fa" ? "58%" : "55%"};
  height: 4px; border-radius: 4px; background: #00a693; }
</style></head><body>
<div class="brand"><img src="${icon}" alt="">${card.name}</div>
<h1>${card.title}</h1>
<ul>${card.crossed.map((w) => `<li>${w}</li>`).join("")}</ul>
</body></html>`;

const dir = mkdtempSync(join(tmpdir(), "rivo-og-"));
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [lang, card] of Object.entries(cards)) {
    const file = join(dir, `${lang}.html`);
    writeFileSync(file, page(lang, card));
    await tab.goto(pathToFileURL(file).href);
    await tab.evaluate(() => document.fonts.ready);
    const out = join(root, "site/assets", `og-${lang}.png`);
    await tab.screenshot({ path: out });
    console.log(out);
}
await browser.close();
