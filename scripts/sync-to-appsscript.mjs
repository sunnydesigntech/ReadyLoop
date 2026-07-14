// Sync local lib/*.jsx + tokens.css + student assets → appsscript/*_jsx.html / tokens_css.html
//
// Apps Script requires flat .html files. This script does the wrapping.
// Run on every edit to lib/*, or let `clasp push` wrappers invoke it.
//
// Usage:  node scripts/sync-to-appsscript.mjs

import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname, extname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const libDir = join(root, "lib");
const studentAssetsDir = join(root, "assets", "student");
const dashboardAssetsDir = join(root, "assets", "images", "readyloop-dashboard");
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

function addImageAssetsFromDir(studentAssets, dir, pattern = /\.(png|jpg|jpeg|webp|svg)$/i) {
  if (!existsSync(dir)) return 0;
  let count = 0;
  for (const f of readdirSync(dir).filter((x) => pattern.test(x)).sort()) {
    const assetKey = basename(f, extname(f))
      .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
      .replace(/^[A-Z]/, (chr) => chr.toLowerCase());
    const ext = extname(f).toLowerCase();
    const mime = ext === ".png"
      ? "image/png"
      : ext === ".jpg" || ext === ".jpeg"
        ? "image/jpeg"
        : ext === ".webp"
          ? "image/webp"
          : "image/svg+xml";
    const base64 = readFileSync(join(dir, f)).toString("base64");
    studentAssets[assetKey] = `data:${mime};base64,${base64}`;
    count += 1;
  }
  return count;
}

function addLocalImageAssetPaths(studentAssets, dir, publicPrefix, pattern = /\.(png|jpg|jpeg|webp|svg)$/i) {
  if (!existsSync(dir)) return 0;
  let count = 0;
  for (const f of readdirSync(dir).filter((x) => pattern.test(x)).sort()) {
    const assetKey = basename(f, extname(f))
      .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
      .replace(/^[A-Z]/, (chr) => chr.toLowerCase());
    studentAssets[assetKey] = `${publicPrefix}/${f}`;
    count += 1;
  }
  return count;
}

// Embed student-facing visual assets as data URLs for Apps Script delivery.
// SVGs remain the stable fallback. Optimized dashboard image overrides are
// loaded afterwards so they can replace a key without removing the fallback.
if (existsSync(studentAssetsDir) || existsSync(dashboardAssetsDir)) {
  const studentAssets = {};
  const fallbackCount = addImageAssetsFromDir(studentAssets, studentAssetsDir, /\.svg$/i);
  const dashboardCount = addImageAssetsFromDir(studentAssets, dashboardAssetsDir);
  const localAssetPaths = {};
  addLocalImageAssetPaths(localAssetPaths, studentAssetsDir, "assets/student", /\.svg$/i);
  addLocalImageAssetPaths(localAssetPaths, dashboardAssetsDir, "assets/images/readyloop-dashboard");
  writeFileSync(
    join(outDir, "student_assets_jsx.html"),
    `<script data-source="assets/student/* + assets/images/readyloop-dashboard/*">\nwindow.STUDENT_IMAGE_ASSETS = ${JSON.stringify(studentAssets, null, 2)};\n</script>\n`,
  );
  writeFileSync(
    join(dashboardAssetsDir, "readyloop-local-student-assets.js"),
    `window.STUDENT_IMAGE_ASSETS = Object.assign(window.STUDENT_IMAGE_ASSETS || {}, ${JSON.stringify(localAssetPaths, null, 2)});\n`,
  );
  entries.push({ src: `assets/student/* + assets/images/readyloop-dashboard/* (${fallbackCount}+${dashboardCount})`, out: "student_assets_jsx.html", kind: "asset" });
  entries.push({ src: "assets/student/* + assets/images/readyloop-dashboard/*", out: "assets/images/readyloop-dashboard/readyloop-local-student-assets.js", kind: "asset" });
}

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
    "fileanalysis_jsx",
    "api_jsx",
    "ai_jsx",
    "primitives_jsx",
    "appbar_jsx",
    "student_assets_jsx",
    "studenthome_jsx",
    "studentstudio_jsx",
    "submissionform_jsx",
    "needsfixview_jsx",
    "roleviews_jsx",
    "admin_jsx",
    "app_jsx",
  ],
};
writeFileSync(join(outDir, "includes.json"), JSON.stringify(manifest, null, 2));
console.log(`manifest → appsscript/includes.json (${manifest.scripts.length} scripts)`);
