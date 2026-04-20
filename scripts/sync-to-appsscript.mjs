// Sync local lib/*.jsx + tokens.css → appsscript/*_jsx.html / tokens_css.html
//
// Apps Script requires flat .html files. This script does the wrapping.
// Run on every edit to lib/*, or let `clasp push` wrappers invoke it.
//
// Usage:  node scripts/sync-to-appsscript.mjs

import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, copyFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const libDir = join(root, "lib");
const outDir = join(root, "appsscript");
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

// Convert lib/Foo.jsx → appsscript/foo_jsx.html
function toAsName(fileName) {
  const base = fileName.replace(/\.jsx$/, "").replace(/[^a-zA-Z0-9]/g, "_");
  return `${base.toLowerCase()}_jsx.html`;
}

const entries = [];

// Wrap every .jsx in <script type="text/babel">
for (const f of readdirSync(libDir).filter(x => x.endsWith(".jsx"))) {
  const src = readFileSync(join(libDir, f), "utf8");
  const out = `<script type="text/babel" data-source="lib/${f}">\n${src}\n</script>\n`;
  const asName = toAsName(f);
  writeFileSync(join(outDir, asName), out);
  entries.push({ src: `lib/${f}`, out: asName, kind: "jsx" });
}

// Wrap tokens.css
const css = readFileSync(join(libDir, "tokens.css"), "utf8");
writeFileSync(join(outDir, "tokens_css.html"), `<style data-source="lib/tokens.css">\n${css}\n</style>\n`);
entries.push({ src: "lib/tokens.css", out: "tokens_css.html", kind: "css" });

console.log(`synced ${entries.length} files to appsscript/`);
for (const e of entries) console.log(`  ${e.kind.padEnd(4)} ${e.src}  →  appsscript/${e.out}`);

// Write / refresh the includes manifest that Index.html reads.
const manifest = {
  generatedAt: new Date().toISOString(),
  // Order matters for the browser — mirrors Dashboard.html's script order.
  scripts: [
    "icon_jsx",
    "data_jsx",
    "i18n_jsx",
    "state_jsx",
    "audit_jsx",
    "api_jsx",
    "ai_jsx",
    "primitives_jsx",
    "appbar_jsx",
    "studenthome_jsx",
    "submissionform_jsx",
    "needsfixview_jsx",
    "roleviews_jsx",
    "admin_jsx",
    "app_jsx",
  ],
};
writeFileSync(join(outDir, "includes.json"), JSON.stringify(manifest, null, 2));
console.log(`manifest → appsscript/includes.json (${manifest.scripts.length} scripts)`);
