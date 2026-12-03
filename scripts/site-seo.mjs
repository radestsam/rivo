// Fills build-time values into the built website in _site/:
//
//   - the version from package.json in the structured data;
//   - FAQPage structured data, read from the visible questions on each page,
//     so the schema always matches the text.
//
// scripts/ci/build-site.sh runs it. It uses Node only, with no packages.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const pages = ["_site/index.html", "_site/fa/index.html"];

const text = (html) =>
    html
        .replace(/<[^>]+>/g, "")
        .replace(/\s+/g, " ")
        .trim();

for (const page of pages) {
    const file = join(root, page);
    let html = readFileSync(file, "utf8");
    if (!html.includes("__RIVO_VERSION__")) throw new Error(`${page}: no version placeholder`);
    html = html.replaceAll("__RIVO_VERSION__", version);

    const faq = html.match(/<section class="faq"[\s\S]*?<\/section>/);
    if (!faq) throw new Error(`${page}: no FAQ section`);
    const pairs = [...faq[0].matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)];
    if (pairs.length === 0) throw new Error(`${page}: no questions found`);
    const schema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: pairs.map(([, q, a]) => ({
            "@type": "Question",
            name: text(q),
            acceptedAnswer: { "@type": "Answer", text: text(a) },
        })),
    };
    const tag = `<script type="application/ld+json">${JSON.stringify(schema)}</script>\n    </head>`;
    html = html.replace("</head>", tag);
    writeFileSync(file, html);
    console.log(`${page}: version ${version}, ${pairs.length} questions`);
}
